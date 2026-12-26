
import { Types } from "mongoose";

import { Conversation } from "./conversation.model.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import AppError from "../../utils/AppError.js";
import { IConversationQuery } from "./conversation.interface.js";

// Create or get existing conversation
const createConversation = async (
  user: IAuthUser,
  participantId: string,
) => {
  if (!Types.ObjectId.isValid(participantId)) {
    throw new AppError(400, "Invalid participant ID");
  }

  if (user.userId === participantId) {
    throw new AppError(
      400,
      "You cannot create a conversation with yourself",
    );
  }

  const participantIds = [
    user.userId,
    participantId,
  ].sort();

  const participantKey = participantIds.join(":");

  const participants = participantIds.map(
    (id) => new Types.ObjectId(id),
  ) as [Types.ObjectId, Types.ObjectId];

  const conversation = await Conversation.findOneAndUpdate(
    { participantKey },
    {
      $setOnInsert: {
        participants,
        participantKey,
        status: "ACTIVE",
        blockedBy: null,
        lastMessage: null,
        lastMessageAt: null,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).populate("participants", "name email");

  return conversation;
};

// Get logged-in user's conversations
const getMyConversations = async (
  user: IAuthUser,
  query: IConversationQuery,
) => {
  const page = Math.max(1, query.page ?? 1);

  const limit = Math.min(
    50,
    Math.max(1, query.limit ?? 20),
  );

  const skip = (page - 1) * limit;

  const filter = {
    participants: new Types.ObjectId(user.userId),
  };

  const [conversations, total] = await Promise.all([
    Conversation.find(filter)
      .populate("participants", "name email")
      .populate("lastMessage")
      .sort({
        lastMessageAt: -1,
        updatedAt: -1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    Conversation.countDocuments(filter),
  ]);

  return {
    conversations,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get conversation by ID
const getConversationById = async (
  user: IAuthUser,
  conversationId: string,
) => {
  if (!Types.ObjectId.isValid(conversationId)) {
    throw new AppError(400, "Invalid conversation ID");
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: new Types.ObjectId(user.userId),
  })
    .populate("participants", "name email")
    .populate("lastMessage");

  if (!conversation) {
    throw new AppError(404, "Conversation not found");
  }

  return conversation;
};

// Block conversation
const blockConversation = async (
  user: IAuthUser,
  conversationId: string,
) => {
  if (!Types.ObjectId.isValid(conversationId)) {
    throw new AppError(400, "Invalid conversation ID");
  }

  const conversation = await Conversation.findOneAndUpdate(
    {
      _id: conversationId,
      participants: new Types.ObjectId(user.userId),
    },
    {
      $set: {
        status: "BLOCKED",
        blockedBy: new Types.ObjectId(user.userId),
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!conversation) {
    throw new AppError(404, "Conversation not found");
  }

  return conversation;
};

// Unblock conversation
const unblockConversation = async (
  user: IAuthUser,
  conversationId: string,
) => {
  if (!Types.ObjectId.isValid(conversationId)) {
    throw new AppError(400, "Invalid conversation ID");
  }

  const conversation = await Conversation.findOneAndUpdate(
    {
      _id: conversationId,
      participants: new Types.ObjectId(user.userId),
      blockedBy: new Types.ObjectId(user.userId),
      status: "BLOCKED",
    },
    {
      $set: {
        status: "ACTIVE",
        blockedBy: null,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!conversation) {
    throw new AppError(
      404,
      "Conversation not found or you cannot unblock it",
    );
  }

  return conversation;
};

export const ConversationService = {
  createConversation,
  getMyConversations,
  getConversationById,
  blockConversation,
  unblockConversation,
};


import { Types } from "mongoose";

import { Message } from "./message.model.js";
import { Conversation } from "../conversation/conversation.model.js";

import type { IAuthUser } from "../auth/auth.interface.js";
import type { MessageType } from "./message.constant.js";

import { NotificationService } from "../notification/notification.service.js";

import {
  emitNewMessage,
  emitMessageRead,
  emitUnreadCount,
} from "./message.socket.js";
import AppError from "../../utils/AppError.js";


// ==========================================
// Types
// ==========================================

interface ISendMessage {
  conversationId: string;
  type: MessageType;
  content?: string;
  fileUrl?: string;
  filePublicId?: string;
}

interface IMessageQuery {
  page?: number;
  limit?: number;
}

// ==========================================
// Helper: Get participant conversation
// ==========================================

const getParticipantConversation = async (
  user: IAuthUser,
  conversationId: string,
) => {
  if (!Types.ObjectId.isValid(conversationId)) {
    throw new AppError(400, "Invalid conversation ID");
  }

  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: new Types.ObjectId(user.userId),
  });

  if (!conversation) {
    throw new AppError(404, "Conversation not found");
  }

  return conversation;
};

// ==========================================
// Helper: Get recipient
// ==========================================

const getRecipientId = (
  participants: Types.ObjectId[],
  senderId: string,
): string | undefined => {
  return participants.find(
    (participant) => participant.toString() !== senderId,
  )?.toString();
};

// ==========================================
// 1. Send Message
// ==========================================

const sendMessage = async (
  user: IAuthUser,
  payload: ISendMessage,
) => {
  const conversation = await getParticipantConversation(
    user,
    payload.conversationId,
  );

  if (conversation.status === "BLOCKED") {
    throw new AppError(
      403,
      "You cannot send messages in this conversation",
    );
  }

  if (payload.type === "TEXT" && !payload.content?.trim()) {
    throw new AppError(400, "Message content is required");
  }

  if (
    (payload.type === "IMAGE" || payload.type === "FILE") &&
    !payload.fileUrl
  ) {
    throw new AppError(400, "File URL is required");
  }

  const senderId = new Types.ObjectId(user.userId);

  // Save message
  const message = await Message.create({
    conversation: conversation._id,
    sender: senderId,
    type: payload.type,
    content: payload.content?.trim(),
    fileUrl: payload.fileUrl,
    filePublicId: payload.filePublicId,
    readBy: [senderId],
    deletedFor: [],
  });

  // Update conversation latest message
  await Conversation.updateOne(
    {
      _id: conversation._id,
      participants: senderId,
    },
    {
      $set: {
        lastMessage: message._id,
        lastMessageAt: message.createdAt,
      },
    },
  );

  const recipientId = getRecipientId(
    conversation.participants,
    user.userId,
  );

  if (recipientId) {
    // Emit real-time message
    try {
      emitNewMessage(recipientId, {
        _id: message._id.toString(),
        conversation: conversation._id.toString(),
        sender: user.userId,
        type: message.type,
        ...(message.content
          ? { content: message.content }
          : {}),
        ...(message.fileUrl
          ? { fileUrl: message.fileUrl }
          : {}),
        createdAt: message.createdAt.toISOString(),
      });
    } catch (error) {
      console.error("Message socket emission failed:", error);
    }

    // Create notification
    try {
      await NotificationService.createNotification({
        recipient: recipientId,
        sender: user.userId,
        type: "NEW_MESSAGE",
        title: "New message",
        message:
          payload.type === "TEXT"
            ? payload.content?.trim() ?? "You received a new message"
            : payload.type === "IMAGE"
              ? "You received an image"
              : "You received a file",
        relatedId: conversation._id.toString(),
        relatedModel: "Conversation",
      });
    } catch (error) {
      console.error("Message notification failed:", error);
    }

    // Update recipient unread count in real time
    try {
      const unreadCount = await Message.countDocuments({
        conversation: conversation._id,
        sender: { $ne: new Types.ObjectId(recipientId) },
        readBy: { $ne: new Types.ObjectId(recipientId) },
        deletedFor: { $ne: new Types.ObjectId(recipientId) },
      });

      emitUnreadCount(recipientId, {
        conversationId: conversation._id.toString(),
        unreadCount,
      });
    } catch (error) {
      console.error("Unread count emission failed:", error);
    }
  }

  return message;
};

// ==========================================
// 2. Get Messages
// ==========================================

const getMessages = async (
  user: IAuthUser,
  conversationId: string,
  query: IMessageQuery,
) => {
  await getParticipantConversation(user, conversationId);

  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(50, Math.max(1, query.limit ?? 20));
  const skip = (page - 1) * limit;

  const filter = {
    conversation: new Types.ObjectId(conversationId),
    deletedFor: {
      $ne: new Types.ObjectId(user.userId),
    },
  };

  const [messages, total] = await Promise.all([
    Message.find(filter)
      .populate("sender", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Message.countDocuments(filter),
  ]);

  return {
    messages,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ==========================================
// 3. Mark Messages As Read
// ==========================================

const markMessagesAsRead = async (
  user: IAuthUser,
  conversationId: string,
) => {
  const conversation = await getParticipantConversation(
    user,
    conversationId,
  );

  const userId = new Types.ObjectId(user.userId);
  const conversationIdObject = new Types.ObjectId(conversationId);

  const unreadFilter = {
    conversation: conversationIdObject,
    sender: { $ne: userId },
    readBy: { $ne: userId },
    deletedFor: { $ne: userId },
  };

  // Find unread messages before updating
  const unreadMessages = await Message.find(unreadFilter)
    .select("_id")
    .lean();

  if (unreadMessages.length === 0) {
    return {
      conversationId,
      modifiedCount: 0,
      messageIds: [],
    };
  }

  const messageIds = unreadMessages.map((message) =>
    message._id.toString(),
  );

  // Update readBy
  const result = await Message.updateMany(
    unreadFilter,
    {
      $addToSet: {
        readBy: userId,
      },
    },
  );

  const readAt = new Date().toISOString();

  const recipientId = getRecipientId(
    conversation.participants,
    user.userId,
  );

  if (recipientId && result.modifiedCount > 0) {
    try {
      emitMessageRead(recipientId, {
        conversationId,
        readerId: user.userId,
        messageIds,
        readAt,
      });
    } catch (error) {
      console.error("Message read emission failed:", error);
    }
  }

  // Update reader's unread count
  try {
    const unreadCount = await Message.countDocuments({
      conversation: conversationIdObject,
      sender: { $ne: userId },
      readBy: { $ne: userId },
      deletedFor: { $ne: userId },
    });

    emitUnreadCount(user.userId, {
      conversationId,
      unreadCount,
    });
  } catch (error) {
    console.error("Unread count emission failed:", error);
  }

  return {
    conversationId,
    modifiedCount: result.modifiedCount,
    messageIds,
    readAt,
  };
};

// ==========================================
// 4. Get Conversation Unread Count
// ==========================================

const getConversationUnreadCount = async (
  user: IAuthUser,
  conversationId: string,
) => {
  await getParticipantConversation(user, conversationId);

  const userId = new Types.ObjectId(user.userId);

  const unreadCount = await Message.countDocuments({
    conversation: new Types.ObjectId(conversationId),
    sender: { $ne: userId },
    readBy: { $ne: userId },
    deletedFor: { $ne: userId },
  });

  return {
    conversationId,
    unreadCount,
  };
};

// ==========================================
// 5. Get All Unread Counts
// ==========================================

const getMyUnreadCounts = async (user: IAuthUser) => {
  const userId = new Types.ObjectId(user.userId);

  const conversations = await Conversation.find({
    participants: userId,
  }).select("_id");

  const conversationIds = conversations.map(
    (conversation) => conversation._id,
  );

  const results = await Message.aggregate<{
    _id: Types.ObjectId;
    unreadCount: number;
  }>([
    {
      $match: {
        conversation: { $in: conversationIds },
        sender: { $ne: userId },
        readBy: { $ne: userId },
        deletedFor: { $ne: userId },
      },
    },
    {
      $group: {
        _id: "$conversation",
        unreadCount: { $sum: 1 },
      },
    },
    {
      $sort: {
        unreadCount: -1,
      },
    },
  ]);

  const totalUnread = results.reduce(
    (total, item) => total + item.unreadCount,
    0,
  );

  return {
    totalUnread,
    conversations: results.map((item) => ({
      conversationId: item._id.toString(),
      unreadCount: item.unreadCount,
    })),
  };
};

// ==========================================
// 6. Delete Message For Me
// ==========================================

const deleteMessage = async (
  user: IAuthUser,
  messageId: string,
) => {
  if (!Types.ObjectId.isValid(messageId)) {
    throw new AppError(400, "Invalid message ID");
  }

  const userId = new Types.ObjectId(user.userId);

  const message = await Message.findOne({
    _id: messageId,
    sender: userId,
    deletedFor: { $ne: userId },
  });

  if (!message) {
    throw new AppError(
      404,
      "Message not found or you cannot delete this message",
    );
  }

  await Message.updateOne(
    {
      _id: message._id,
      sender: userId,
    },
    {
      $addToSet: {
        deletedFor: userId,
      },
    },
  );

  return {
    messageId: message._id.toString(),
    deleted: true,
    message: "Message deleted for you",
  };
};

// ==========================================
// Export Service
// ==========================================

export const MessageService = {
  sendMessage,
  getMessages,
  markMessagesAsRead,
  getConversationUnreadCount,
  getMyUnreadCounts,
  deleteMessage,
};

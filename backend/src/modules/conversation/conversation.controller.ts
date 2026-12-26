
import type { RequestHandler } from "express";

import { ConversationService } from "./conversation.service.js";

// Create conversation
const createConversation: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { participantId } = res.locals.validated.body as {
      participantId: string;
    };

    const result = await ConversationService.createConversation(
      req.user!,
      participantId,
    );

    res.status(200).json({
      success: true,
      message: "Conversation retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get my conversations
const getMyConversations: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await ConversationService.getMyConversations(
      req.user!,
      res.locals.validated.query,
    );

    res.status(200).json({
      success: true,
      message: "Conversations retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get conversation details
const getConversationById: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { conversationId } = res.locals.validated.params as {
      conversationId: string;
    };

    const result = await ConversationService.getConversationById(
      req.user!,
      conversationId,
    );

    res.status(200).json({
      success: true,
      message: "Conversation retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Block conversation
const blockConversation: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { conversationId } = res.locals.validated.params as {
      conversationId: string;
    };

    const result = await ConversationService.blockConversation(
      req.user!,
      conversationId,
    );

    res.status(200).json({
      success: true,
      message: "Conversation blocked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Unblock conversation
const unblockConversation: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { conversationId } = res.locals.validated.params as {
      conversationId: string;
    };

    const result = await ConversationService.unblockConversation(
      req.user!,
      conversationId,
    );

    res.status(200).json({
      success: true,
      message: "Conversation unblocked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const ConversationController = {
  createConversation,
  getMyConversations,
  getConversationById,
  blockConversation,
  unblockConversation,
};

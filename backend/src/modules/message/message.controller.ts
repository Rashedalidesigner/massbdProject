import type { RequestHandler } from "express";

import { MessageService } from "./message.service.js";

// ==========================================
// 1. Send Message
// ==========================================

const sendMessage: RequestHandler = async (req, res, next) => {
  try {
    const user = req.user!;

    const {
      conversationId,
      type,
      content,
      fileUrl,
      filePublicId,
    } = res.locals.validated.body;

    const result = await MessageService.sendMessage(user, {
      conversationId,
      type,
      content,
      fileUrl,
      filePublicId,
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 2. Get Messages
// ==========================================

const getMessages: RequestHandler = async (req, res, next) => {
  try {
    const user = req.user!;

    const { conversationId } = res.locals.validated.params;
    const { page, limit } = res.locals.validated.query;

    const result = await MessageService.getMessages(
      user,
      conversationId,
      { page, limit },
    );

    res.status(200).json({
      success: true,
      message: "Messages retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. Mark Messages As Read
// ==========================================

const markMessagesAsRead: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const user = req.user!;
    const { conversationId } = res.locals.validated.params;

    const result = await MessageService.markMessagesAsRead(
      user,
      conversationId,
    );

    res.status(200).json({
      success: true,
      message: "Messages marked as read",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. Get Conversation Unread Count
// ==========================================

const getConversationUnreadCount: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const user = req.user!;
    const { conversationId } = res.locals.validated.params;

    const result = await MessageService.getConversationUnreadCount(
      user,
      conversationId,
    );

    res.status(200).json({
      success: true,
      message: "Conversation unread count retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. Get All Unread Counts
// ==========================================

const getMyUnreadCounts: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await MessageService.getMyUnreadCounts(req.user!);

    res.status(200).json({
      success: true,
      message: "Unread counts retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 6. Delete Message For Me
// ==========================================

const deleteMessage: RequestHandler = async (req, res, next) => {
  try {
    const user = req.user!;
    const { messageId } = res.locals.validated.params;

    const result = await MessageService.deleteMessage(
      user,
      messageId,
    );

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Export Controller
// ==========================================

export const MessageController = {
  sendMessage,
  getMessages,
  markMessagesAsRead,
  getConversationUnreadCount,
  getMyUnreadCounts,
  deleteMessage,
};
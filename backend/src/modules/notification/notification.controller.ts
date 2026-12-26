
import type { RequestHandler } from "express";

import { NotificationService } from "./notification.service.js";

const getMyNotifications: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await NotificationService.getMyNotifications(
      req.user!,
      res.locals.validated.query,
    );

    res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getUnreadCount: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await NotificationService.getUnreadCount(
      req.user!,
    );

    res.status(200).json({
      success: true,
      message: "Unread notification count retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const markAsRead: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { notificationId } = res.locals.validated.params as {
      notificationId: string;
    };

    const result = await NotificationService.markAsRead(
      req.user!,
      notificationId,
    );

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const markAllAsRead: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await NotificationService.markAllAsRead(
      req.user!,
    );

    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteNotification: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { notificationId } = res.locals.validated.params as {
      notificationId: string;
    };

    await NotificationService.deleteNotification(
      req.user!,
      notificationId,
    );

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

const deleteAllNotifications: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await NotificationService.deleteAllNotifications(
      req.user!,
    );

    res.status(200).json({
      success: true,
      message: "All notifications deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const NotificationController = {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
};

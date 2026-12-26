import type { Request, Response } from "express";

import { VisitRequestService } from "./visit-request.service.js";

import type { IAuthUser } from "../auth/auth.interface.js";

const createVisitRequest = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result = await VisitRequestService.createVisitRequest(
    user,
    res.locals.validated.body,
  );

  res.status(201).json({
    success: true,
    message: "Visit request sent successfully",
    data: result,
  });
};

const getMyVisitRequests = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result =
    await VisitRequestService.getMyVisitRequests(user);

  res.status(200).json({
    success: true,
    message: "Your visit requests retrieved successfully",
    data: result,
  });
};

const getReceivedVisitRequests = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result =
    await VisitRequestService.getReceivedVisitRequests(user);

  res.status(200).json({
    success: true,
    message: "Received visit requests retrieved successfully",
    data: result,
  });
};

const acceptVisitRequest = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result = await VisitRequestService.acceptVisitRequest(
    user,
    req.params.requestId as string,
    res.locals.validated.body.ownerResponse,
  );

  res.status(200).json({
    success: true,
    message: "Visit request accepted successfully",
    data: result,
  });
};

const rejectVisitRequest = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result = await VisitRequestService.rejectVisitRequest(
    user,
    req.params.requestId as string,
    res.locals.validated.body.ownerResponse,
  );

  res.status(200).json({
    success: true,
    message: "Visit request rejected successfully",
    data: result,
  });
};

const cancelVisitRequest = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result = await VisitRequestService.cancelVisitRequest(
    user,
    req.params.requestId as string,
  );

  res.status(200).json({
    success: true,
    message: "Visit request cancelled successfully",
    data: result,
  });
};

const completeVisitRequest = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result =
    await VisitRequestService.completeVisitRequest(
      user,
      req.params.requestId as string,
    );

  res.status(200).json({
    success: true,
    message: "Visit marked as completed",
    data: result,
  });
};

export const VisitRequestController = {
  createVisitRequest,
  getMyVisitRequests,
  getReceivedVisitRequests,
  acceptVisitRequest,
  rejectVisitRequest,
  cancelVisitRequest,
  completeVisitRequest,
};
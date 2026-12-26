
import type { RequestHandler } from "express";

import { RoommateService } from "./roommate.service.js";

const createRoommateProfile: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await RoommateService.createRoommateProfile(
      req.user!,
      res.locals.validated.body,
    );

    res.status(201).json({
      success: true,
      message: "Roommate profile created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getMyRoommateProfile: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await RoommateService.getMyRoommateProfile(
      req.user!,
    );

    res.status(200).json({
      success: true,
      message: "Roommate profile retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const updateRoommateProfile: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await RoommateService.updateRoommateProfile(
      req.user!,
      res.locals.validated.body,
    );

    res.status(200).json({
      success: true,
      message: "Roommate profile updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteRoommateProfile: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await RoommateService.deleteRoommateProfile(
      req.user!,
    );

    res.status(200).json({
      success: true,
      message: "Roommate profile deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const toggleRoommateProfile: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await RoommateService.toggleRoommateProfile(
      req.user!,
    );

    res.status(200).json({
      success: true,
      message: "Roommate profile status updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getRoommateMatches: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const result = await RoommateService.getRoommateMatches(
      req.user!,
      res.locals.validated.query,
    );

    res.status(200).json({
      success: true,
      message: "Roommate matches retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const RoommateController = {
  createRoommateProfile,
  getMyRoommateProfile,
  updateRoommateProfile,
  deleteRoommateProfile,
  toggleRoommateProfile,
  getRoommateMatches,
};

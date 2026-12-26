import type { RequestHandler } from "express";
import { SavedAreaService } from "./saved-area.service.js";

const createSavedArea: RequestHandler = async (req, res) => {
  const result = await SavedAreaService.createSavedArea(
    req.user!,
    res.locals.validated.body,
  );

  res.status(201).json({
    success: true,
    message: "Area saved successfully",
    data: result,
  });
};

const getMySavedAreas: RequestHandler = async (req, res) => {
  const result = await SavedAreaService.getMySavedAreas(req.user!);

  res.status(200).json({
    success: true,
    message: "Saved areas retrieved successfully",
    data: result,
  });
};

const updateSavedArea: RequestHandler = async (req, res) => {
  const savedAreaId = res.locals.validated.params.savedAreaId as string;

  const result = await SavedAreaService.updateSavedArea(
    req.user!,
    savedAreaId,
    res.locals.validated.body,
  );

  res.status(200).json({
    success: true,
    message: "Saved area updated successfully",
    data: result,
  });
};

const deleteSavedArea: RequestHandler = async (req, res) => {
  const savedAreaId = res.locals.validated.params.savedAreaId as string;

  await SavedAreaService.deleteSavedArea(
    req.user!,
    savedAreaId,
  );

  res.status(200).json({
    success: true,
    message: "Saved area deleted successfully",
    data: null,
  });
};

export const SavedAreaController = {
  createSavedArea,
  getMySavedAreas,
  updateSavedArea,
  deleteSavedArea,
};
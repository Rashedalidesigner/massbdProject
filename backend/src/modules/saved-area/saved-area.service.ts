import mongoose from "mongoose";
import AppError from "../../utils/AppError.js";
import type { IAuthUser } from "../auth/auth.interface.js";
import { SavedArea } from "./savedArea.model.js";

interface ISavedAreaPayload {
  district: string;
  area: string;
  thana?: string;
  listingTypes?: (
    | "BACHELOR_FLAT"
    | "MESS_SEAT"
    | "SUBLET"
    | "HOSTEL"
  )[];
  minRent?: number;
  maxRent?: number;
  genderPreference?: "MALE" | "FEMALE" | "ANY";
}

const createSavedArea = async (
  user: IAuthUser,
  payload: ISavedAreaPayload,
) => {
  const districtKey = payload.district.trim().toLowerCase();
  const areaKey = payload.area.trim().toLowerCase();

  const existingArea = await SavedArea.findOne({
    user: user.userId,
    districtKey,
    areaKey,
  });

  if (existingArea) {
    throw new AppError(409, "This area is already saved");
  }

  try {
    return await SavedArea.create({
      ...payload,
      user: user.userId,
      district: payload.district.trim(),
      area: payload.area.trim(),
      districtKey,
      areaKey,
    });
  } catch (error) {
    // Handles concurrent duplicate requests
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      throw new AppError(409, "This area is already saved");
    }

    throw error;
  }
};

const getMySavedAreas = async (user: IAuthUser) => {
  return SavedArea.find({
    user: user.userId,
  }).sort({ createdAt: -1 });
};

const updateSavedArea = async (
  user: IAuthUser,
  savedAreaId: string,
  payload: Partial<ISavedAreaPayload> & { isActive?: boolean },
) => {
  const savedArea = await SavedArea.findOne({
    _id: savedAreaId,
    user: user.userId,
  });

  if (!savedArea) {
    throw new AppError(404, "Saved area not found");
  }

  const updatedPayload: Record<string, unknown> = { ...payload };

  if (payload.district !== undefined) {
    updatedPayload.district = payload.district.trim();
    updatedPayload.districtKey = payload.district.trim().toLowerCase();
  }

  if (payload.area !== undefined) {
    updatedPayload.area = payload.area.trim();
    updatedPayload.areaKey = payload.area.trim().toLowerCase();
  }

  if (
    payload.district !== undefined ||
    payload.area !== undefined
  ) {
    const districtKey =
      (updatedPayload.districtKey as string | undefined) ??
      savedArea.districtKey;

    const areaKey =
      (updatedPayload.areaKey as string | undefined) ??
      savedArea.areaKey;

    const duplicate = await SavedArea.findOne({
      user: user.userId,
      districtKey,
      areaKey,
      _id: { $ne: savedAreaId },
    });

    if (duplicate) {
      throw new AppError(409, "This area is already saved");
    }
  }

  const updatedArea = await SavedArea.findOneAndUpdate(
    { _id: savedAreaId, user: user.userId },
    { $set: updatedPayload },
    { new: true, runValidators: true },
  );

  if (!updatedArea) {
    throw new AppError(404, "Saved area not found");
  }

  return updatedArea;
};

const deleteSavedArea = async (
  user: IAuthUser,
  savedAreaId: string,
) => {
  const deletedArea = await SavedArea.findOneAndDelete({
    _id: savedAreaId,
    user: user.userId,
  });

  if (!deletedArea) {
    throw new AppError(404, "Saved area not found");
  }

  return deletedArea;
};

export const SavedAreaService = {
  createSavedArea,
  getMySavedAreas,
  updateSavedArea,
  deleteSavedArea,
};

import type { Request, Response } from "express";

import { ListingService } from "./listing.service.js";
import type { IAuthUser } from "../auth/auth.interface.js";

const getUser = (req: Request): IAuthUser => {
  if (!req.user) {
    throw new Error("Authenticated user not found");
  }

  return req.user as IAuthUser;
};

const createListing = async (req: Request, res: Response) => {
  const result = await ListingService.createListing(
    getUser(req),
    res.locals.validated.body,
  );

  res.status(201).json({
    success: true,
    message: "Listing created successfully",
    data: result,
  });
};

const getAllListings = async (req: Request, res: Response) => {
  const result = await ListingService.getAllListings(
    res.locals.validated.query,
  );

  res.status(200).json({
    success: true,
    message: "Listings retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
};

const getSingleListing = async (req: Request, res: Response) => {
  const result = await ListingService.getSingleListing(
    req.params.id as string,
  );

  res.status(200).json({
    success: true,
    message: "Listing retrieved successfully",
    data: result,
  });
};

const getMyListings = async (req: Request, res: Response) => {
  const result = await ListingService.getMyListings(getUser(req));

  res.status(200).json({
    success: true,
    message: "Your listings retrieved successfully",
    data: result,
  });
};

const updateListing = async (req: Request, res: Response) => {
  const result = await ListingService.updateListing(
    getUser(req),
    req.params.id as string,
    res.locals.validated.body,
  );

  res.status(200).json({
    success: true,
    message: "Listing updated successfully. It may require re-approval.",
    data: result,
  });
};

const deleteListing = async (req: Request, res: Response) => {
  await ListingService.deleteListing(
    getUser(req),
    req.params.id as string,
  );

  res.status(200).json({
    success: true,
    message: "Listing deleted successfully",
  });
};

const updateAvailability = async (
  req: Request,
  res: Response,
) => {
  const result = await ListingService.updateAvailability(
    getUser(req),
    req.params.id as string,
    res.locals.validated.body.availableSeats,
  );

  res.status(200).json({
    success: true,
    message: "Availability updated successfully",
    data: result,
  });
};

const approveListing = async (req: Request, res: Response) => {
  const result = await ListingService.approveListing(
    getUser(req),
    req.params.id as string,
  );

  res.status(200).json({
    success: true,
    message: "Listing approved successfully",
    data: result,
  });
};

export const ListingController = {
  createListing,
  getAllListings,
  getSingleListing,
  getMyListings,
  updateListing,
  deleteListing,
  updateAvailability,
  approveListing,
};

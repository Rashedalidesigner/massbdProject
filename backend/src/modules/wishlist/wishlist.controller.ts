import type { Request, Response } from "express";

import { WishlistService } from "./wishlist.service.js";

import type { IAuthUser } from "../auth/auth.interface.js";

const addToWishlist = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result = await WishlistService.addToWishlist(
    user,
    req.params.listingId as string,
  );

  res.status(201).json({
    success: true,
    message: "Listing added to wishlist",
    data: result,
  });
};

const getMyWishlist = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result = await WishlistService.getMyWishlist(user);

  res.status(200).json({
    success: true,
    message: "Wishlist retrieved successfully",
    data: result,
  });
};

const removeFromWishlist = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  await WishlistService.removeFromWishlist(
    user,
    req.params.listingId as string,
  );

  res.status(200).json({
    success: true,
    message: "Listing removed from wishlist",
  });
};

const checkWishlist = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result = await WishlistService.checkWishlist(
    user,
    req.params.listingId as string,
  );

  res.status(200).json({
    success: true,
    message: "Wishlist status retrieved",
    data: result,
  });
};

const clearWishlist = async (
  req: Request,
  res: Response,
) => {
  const user = req.user as IAuthUser;

  const result = await WishlistService.clearWishlist(user);

  res.status(200).json({
    success: true,
    message: "Wishlist cleared successfully",
    data: result,
  });
};

export const WishlistController = {
  addToWishlist,
  getMyWishlist,
  removeFromWishlist,
  checkWishlist,
  clearWishlist,
};

import type { Types } from "mongoose";

export interface IReview {
  reviewer: Types.ObjectId;
  owner: Types.ObjectId;
  listing: Types.ObjectId;
  rating: number;
  comment: string;
  isVerifiedVisit: boolean;
  isHidden: boolean;
  hiddenAt?: Date;
  hiddenBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICreateReview {
  listingId: string;
  rating: number;
  comment: string;
}

export interface IUpdateReview {
  rating?: number;
  comment?: string;
}

export type ReviewSortBy =
  | "newest"
  | "oldest"
  | "highest_rating"
  | "lowest_rating";

export interface IReviewQuery {
  page?: number;
  limit?: number;
  rating?: number;
  isVerifiedVisit?: boolean;
  search?: string;
  sortBy?: ReviewSortBy;
  startDate?: string;
  endDate?: string;
}

export interface IReviewPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface IReviewListResponse<T> {
  data: T[];
  meta: IReviewPagination;
}

export interface IReviewStats {
  totalReviews: number;
  averageRating: number;
  verifiedReviews: number;
  ratingDistribution: {
    rating: number;
    count: number;
    percentage: number;
  }[];
}

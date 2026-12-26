import type { Types } from "mongoose";

import type { VisitRequestStatus } from "./visit-request.constant.js";

export interface IVisitRequest {
  seeker: Types.ObjectId;
  listing: Types.ObjectId;

  visitDate: Date;

  message?: string;

  status: VisitRequestStatus;

  ownerResponse?: string;

  respondedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}
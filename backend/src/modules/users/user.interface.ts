import type { Types } from "mongoose";

export type UserProfession =
  | "STUDENT"
  | "JOB_HOLDER"
  | "BUSINESS"
  | "OTHER";

export type UserGender = "MALE" | "FEMALE" | "OTHER";

export type MealPreference = "YES" | "NO" | "OPTIONAL";

export interface IPreferredArea {
  district: string;
  area: string;
}

export interface IUserBudget {
  min: number;
  max: number;
}

export interface IUserPreferences {
  smoking: boolean;
  mealPreference: MealPreference;
}

export interface IUpdateUserProfile {
  name?: string;
  profession?: UserProfession;
  institution?: string;
  gender?: UserGender;
  preferredAreas?: IPreferredArea[];
  budget?: IUserBudget;
  preferences?: IUserPreferences;
}

export interface IUserProfileImage {
  url: string;
  publicId: string;
}

export interface IUserDocument {
  _id: Types.ObjectId;
  name: string;
  email: string;
  phone: string;
  profileImage?: IUserProfileImage;
  role: string;
  profession?: UserProfession;
  institution?: string;
  gender?: UserGender;
  preferredAreas?: IPreferredArea[];
  budget?: IUserBudget;
  preferences?: IUserPreferences;
  isVerified: boolean;
  isBlocked: boolean;
  isDeleted: boolean;
  isActive: boolean;
}
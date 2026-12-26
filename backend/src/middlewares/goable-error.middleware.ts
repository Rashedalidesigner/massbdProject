
import type {
  ErrorRequestHandler,
} from "express";
import mongoose from "mongoose";
import multer from "multer";
import { ZodError } from "zod";
import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

const globalErrorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next
) => {
  let statusCode = 500;
  let message = "Something went wrong!";
  let errorSources: {
    path: string;
    message: string;
  }[] = [];

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;

    const sources = (
      error as AppError & {
        errorSources?: typeof errorSources;
      }
    ).errorSources;

    if (sources) {
      errorSources = sources;
    }
  } else if (error instanceof ZodError) {
    statusCode = 400;
    message = "Validation failed";

    errorSources = error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
  } else if (
    error instanceof mongoose.Error.ValidationError
  ) {
    statusCode = 400;
    message = "Database validation failed";

    errorSources = Object.values(error.errors).map(
      (item) => ({
        path: item.path,
        message: item.message,
      })
    );
  } else if (
    error instanceof mongoose.Error.CastError
  ) {
    statusCode = 400;
    message = "Invalid resource ID";
  } else if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    statusCode = 409;
    message = "Duplicate resource already exists";
  } else if (
    error instanceof jwt.TokenExpiredError ||
    error instanceof jwt.JsonWebTokenError
  ) {
    statusCode = 401;
    message = "Invalid or expired token";
  } else if (error instanceof multer.MulterError) {
    statusCode = 400;
    message = error.message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  if (statusCode >= 500) {
    console.error("Internal server error:", error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errorSources.length > 0 && { errorSources }),
    ...(process.env.NODE_ENV === "development" &&
      error instanceof Error && {
        stack: error.stack,
      }),
  });
};

export default globalErrorHandler;

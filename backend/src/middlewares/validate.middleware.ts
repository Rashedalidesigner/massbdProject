
import type { RequestHandler } from "express";
import type { ZodType } from "zod";

import AppError from "../utils/AppError.js";

const validateRequest = (schema: ZodType): RequestHandler => {
  return (req, _res, next) => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const errorSources = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));

      const error = new AppError(400, "Validation failed");

      Object.assign(error, { errorSources });

      return next(error);
    }

    next();
  };
};

export default validateRequest;

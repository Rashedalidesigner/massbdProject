
import type {
  RequestHandler,
} from "express";
import type { ZodType } from "zod";
import AppError from "../utils/AppError.js";


const validateRequest = (
  schema: ZodType
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const errorSources = result.error.issues.map(
        (issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })
      );

      const error = new AppError(
        400,
        "Request validation failed"
      );

      Object.assign(error, { errorSources });

      return next(error);
    }

    // Store parsed and validated data.
    res.locals.validated = result.data;

    next();
  };
};

export default validateRequest;

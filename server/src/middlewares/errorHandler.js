import { ZodError } from "zod";
import { AppError } from "../utils/errors.js";
import { sendFail } from "../utils/response.js";

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof ZodError) {
    return sendFail(res, 400, "Validation failed", err.flatten());
  }

  if (err instanceof AppError) {
    return sendFail(res, err.statusCode, err.message, err.details);
  }

  console.error("[error]", err);
  return sendFail(res, 500, "Internal server error", null);
}

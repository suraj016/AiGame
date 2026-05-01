import { sendFail } from "../utils/response.js";

export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return sendFail(res, 400, "Validation failed", result.error.flatten());
    }
    req.body = result.data;
    next();
  };
}

export function validateParams(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      return sendFail(res, 400, "Invalid route parameters", result.error.flatten());
    }
    req.params = result.data;
    next();
  };
}

export function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      return sendFail(res, 400, "Invalid query", result.error.flatten());
    }
    req.query = result.data;
    next();
  };
}

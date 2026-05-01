import { supabaseAuth } from "../config/supabase.js";
import { sendFail } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * Requires `Authorization: Bearer <access_token>` from Supabase Auth.
 */
export const authMiddleware = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  const token =
    typeof header === "string" && header.startsWith("Bearer ")
      ? header.slice(7).trim()
      : null;

  if (!token) {
    return sendFail(res, 401, "Missing or invalid Authorization header", null);
  }

  if (!supabaseAuth) {
    return sendFail(res, 503, "Authentication is not configured", null);
  }

  const {
    data: { user },
    error,
  } = await supabaseAuth.auth.getUser(token);

  if (error || !user) {
    return sendFail(res, 401, "Invalid or expired token", error?.message ?? null);
  }

  req.user = user;
  req.accessToken = token;
  next();
});

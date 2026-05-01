import { supabaseAdmin } from "../config/supabase.js";
import { sendFail } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * Optional: require `profiles.role` to equal one of `allowedRoles`.
 * Use after `authMiddleware`.
 */
export function roleMiddleware(allowedRoles = ["admin"]) {
  return asyncHandler(async (req, res, next) => {
    if (!supabaseAdmin) {
      return sendFail(res, 503, "Server misconfigured", null);
    }

    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", req.user.id)
      .maybeSingle();

    if (error) {
      return sendFail(res, 500, "Could not load profile", error.message);
    }

    const role = profile?.role ?? "user";
    if (!allowedRoles.includes(role)) {
      return sendFail(res, 403, "Insufficient permissions", null);
    }

    req.profileRole = role;
    next();
  });
}

import { supabaseAdmin } from "../config/supabase.js";
import { sendSuccess, sendFail } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const signup = asyncHandler(async (req, res) => {
  const { email, password, displayName } = req.body;

  const { data, error } = await supabaseAdmin.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName ?? "" },
    },
  });

  if (error) {
    return sendFail(res, 400, error.message, error.message);
  }

  const session = data.session;
  const user = data.user;

  return sendSuccess(
    res,
    {
      user,
      session: session
        ? {
            access_token: session.access_token,
            refresh_token: session.refresh_token,
            expires_at: session.expires_at,
            expires_in: session.expires_in,
            token_type: session.token_type,
          }
        : null,
    },
    session
      ? "Signed up successfully"
      : "Check your email to confirm your account",
    session ? 201 : 201
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabaseAdmin.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.session) {
    return sendFail(
      res,
      401,
      error?.message ?? "Invalid credentials",
      error?.message ?? null
    );
  }

  const { session, user } = data;

  return sendSuccess(res, {
    user,
    session: {
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_at: session.expires_at,
      expires_in: session.expires_in,
      token_type: session.token_type,
    },
  });
});

/** Stateless JWT: client discards tokens; optional server-side revoke can be added later. */
export const logout = asyncHandler(async (req, res) => {
  return sendSuccess(res, null, "Logged out");
});

export const me = asyncHandler(async (req, res) => {
  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("id", req.user.id)
    .maybeSingle();

  if (error) {
    return sendFail(res, 500, "Could not load profile", error.message);
  }

  return sendSuccess(res, {
    user: req.user,
    profile,
  });
});

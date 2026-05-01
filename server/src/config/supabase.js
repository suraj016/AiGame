import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.SUPABASE_ANON_KEY;

if (!url || !serviceKey) {
  console.warn(
    "[config] SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set for the API to work."
  );
}

/** Server-side admin client (bypasses RLS). Always enforce ownership in application code. */
export const supabaseAdmin =
  url && serviceKey
    ? createClient(url, serviceKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

/**
 * Used to verify end-user JWTs. Prefer the anon key; service role also works for getUser().
 */
export const supabaseAuth = url
  ? createClient(url, anonKey || serviceKey || "", {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;

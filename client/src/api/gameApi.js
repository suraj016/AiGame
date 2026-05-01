import { getMockGameReply } from "./gameApiMock.js";

/** Set in client/.env, e.g. VITE_API_BASE=http://localhost:3001 — omit to use demo replies in the browser. */
const API_ROOT = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");

export async function sendGameMessage({ message, history, sessionSummary, mode }) {
  if (!API_ROOT) {
    await new Promise((r) => setTimeout(r, 400));
    return getMockGameReply({ message, history, sessionSummary, mode });
  }

  let res;
  try {
    res = await fetch(`${API_ROOT}/api/game/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, sessionSummary, mode }),
    });
  } catch {
    throw new Error(
      `Cannot reach the API at ${API_ROOT}. Start the server (folder server: npm run dev) or from the repo root run: npm run dev:all`
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      data.error || data.message || `Request failed (${res.status})`
    );
  }
  const reply =
    typeof data.reply === "string"
      ? data.reply
      : typeof data.data?.reply === "string"
        ? data.data.reply
        : null;
  if (reply == null) {
    throw new Error(data.error || data.message || "Invalid response from server");
  }
  return { reply };
}

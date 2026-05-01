import { sendSuccess } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateNarratorReply } from "../services/replicateService.js";

/**
 * `POST /api/game/message` — uses Replicate (default: `google/gemini-2.5-flash`) when `REPLICATE_API_TOKEN` is set.
 */
export const postGameMessage = asyncHandler(async (req, res) => {
  const { message, history, sessionSummary, mode } = req.body || {};

  if (!process.env.REPLICATE_API_TOKEN?.trim()) {
    const preview =
      typeof message === "string" && message.trim()
        ? message.trim().slice(0, 200)
        : "(empty)";
    const reply = `The narrator is not connected to Replicate yet. Set REPLICATE_API_TOKEN in server/.env. Your last input started with: “${preview}…”

1. Add your token from https://replicate.com/account/api-tokens
2. Restart the API server

(Placeholder response)`;
    return sendSuccess(res, { reply });
  }

  const reply = await generateNarratorReply({
    message,
    history,
    sessionSummary,
    mode,
  });

  return sendSuccess(res, { reply });
});

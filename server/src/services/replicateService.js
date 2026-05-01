import Replicate from "replicate";
import { AppError } from "../utils/errors.js";

/** Replicate slug; Gemini 1.5 Flash is not on Replicate — 2.5 Flash is the current fast Gemini. Override via env. */
const DEFAULT_MODEL = "google/gemini-2.5-flash";

function getModel() {
  return (process.env.REPLICATE_MODEL || DEFAULT_MODEL).trim();
}

function formatHistory(history) {
  if (!history?.length) return "";
  return history
    .map((m) => {
      const label = m.role === "assistant" ? "Narrator" : "Player";
      return `${label}: ${m.content}`;
    })
    .join("\n\n");
}

function normalizeOutput(output) {
  if (output == null) return "";
  if (typeof output === "string") return output;
  if (Array.isArray(output)) return output.join("");
  return String(output);
}

const SYSTEM_INSTRUCTION = `You are the narrator of an interactive text adventure. Write vivid, immersive second-person or neutral narration. Keep each reply under about 220 words unless the scene needs more. Always end with exactly three numbered choices (1. 2. 3.) for what the player can do next.`;

/**
 * @param {{ message: string, history?: Array<{role: string, content: string}>, sessionSummary?: string, mode?: string }} params
 */
export async function generateNarratorReply({
  message,
  history,
  sessionSummary,
  mode,
}) {
  const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN?.trim(),
  });
  const model = getModel();

  const blocks = [];
  if (sessionSummary?.trim()) {
    blocks.push(`Session summary:\n${sessionSummary.trim()}`);
  }
  const hist = formatHistory(history);
  if (hist) {
    blocks.push(`Earlier in the story:\n${hist}`);
  }
  blocks.push(
    `Current input (mode: ${mode || "do"}):\n${typeof message === "string" ? message : ""}`
  );
  const prompt = blocks.join("\n\n---\n\n");

  let output;
  try {
    output = await replicate.run(model, {
      input: {
        prompt,
        system_instruction: SYSTEM_INSTRUCTION,
        temperature: 0.85,
        max_output_tokens: 2048,
      },
    });
  } catch (err) {
    const msg =
      err?.message ||
      err?.toString?.() ||
      "Replicate request failed";
    throw new AppError(502, `Narrator error: ${msg}`);
  }

  const text = normalizeOutput(output).trim();
  if (!text) {
    throw new AppError(502, "Narrator returned an empty response");
  }
  return text;
}

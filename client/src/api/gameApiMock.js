/**
 * Offline/demo replies when no backend is configured (see gameApi.js).
 * Produces short scenes with three numbered choices to match the real API shape { reply }.
 */

function extractGenre(message) {
  const m = message.match(/narrator for a ([^.]+?) adventure/i);
  return m ? m[1].trim() : "Fantasy";
}

function extractNameAge(message) {
  const nameMatch = message.match(/Player is ([^,]+),\s*age\s*(\d+)/i);
  return {
    name: nameMatch ? nameMatch[1].trim() : "Traveler",
    age: nameMatch ? nameMatch[2] : "?",
  };
}

function openingReply(message) {
  const genre = extractGenre(message);
  const { name } = extractNameAge(message);
  return `The ${genre} world leans close around ${name}. Dust motes hang in a thin beam of light; somewhere, a door you have not opened yet waits.

You take a breath. The path splits three ways—each feels like a different story.

1. Step toward the sound of distant bells and follow the warm glow ahead.
2. Slip into the shadows and search for another way in.
3. Call out, steady and clear, and see who answers.

(This is demo text. Set VITE_API_BASE in client/.env to your game API URL for real AI narration.)`;
}

function continuationReply(message) {
  const preview = message.replace(/^\[(Do|Say|Story)\]\s*/i, "").trim();
  const clip =
    preview.length > 120 ? `${preview.slice(0, 117).trimEnd()}…` : preview;

  return `You chose: “${clip}.” The scene shifts—footsteps, wind, the weight of what comes next.

The narrator weaves the moment forward. New tension hums under the surface; three paths open again.

1. Press the advantage—act before doubt creeps in.
2. Hold back and watch for a tell in the world around you.
3. Reach for something unexpected and change the rhythm.

(Demo mode: add VITE_API_BASE to use your hosted /api/game endpoint.)`;
}

export function getMockGameReply({ message, history }) {
  const trimmed = typeof message === "string" ? message.trim() : "";
  if (!trimmed) {
    return { reply: "…" };
  }

  const isOpening =
    trimmed.includes("You are the narrator for") &&
    trimmed.includes("Begin with a vivid immersive opening");

  if (isOpening || !history?.length) {
    return { reply: openingReply(trimmed) };
  }

  return { reply: continuationReply(trimmed) };
}

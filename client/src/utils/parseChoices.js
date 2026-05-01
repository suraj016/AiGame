export function parseNumberedChoices(text) {
  if (!text || typeof text !== "string") return [];
  const re = /^\s*([123])\.\s+(.+)$/gm;
  const map = new Map();
  for (const m of text.matchAll(re)) {
    map.set(Number(m[1]), m[2].trim());
  }
  return [1, 2, 3].map((i) => map.get(i)).filter(Boolean);
}

export function stripNumberedChoices(text) {
  if (!text || typeof text !== "string") return "";
  return text.replace(/^\s*[123]\.\s+.+$/gm, "").trim();
}

const STORAGE_KEY = "aiGame_freeTrialsUsed";
export const FREE_TRIAL_LIMIT = 5;

export function getTrialsUsed() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw == null) return 0;
    const n = Number.parseInt(raw, 10);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(n, FREE_TRIAL_LIMIT);
  } catch {
    return 0;
  }
}

export function setTrialsUsed(count) {
  const clamped = Math.max(0, Math.min(FREE_TRIAL_LIMIT, count));
  try {
    localStorage.setItem(STORAGE_KEY, String(clamped));
  } catch {
    /* ignore quota / private mode */
  }
}

export function incrementTrialsUsed() {
  const u = getTrialsUsed();
  if (u >= FREE_TRIAL_LIMIT) return;
  setTrialsUsed(u + 1);
}

export function decrementTrialsUsed() {
  const u = getTrialsUsed();
  if (u <= 0) return;
  setTrialsUsed(u - 1);
}

/** Payment redirect: env override, else in-app `/payment` placeholder. */
export function getPaymentRedirectUrl() {
  const env = import.meta.env?.VITE_PAYMENT_URL?.trim();
  if (env) return env;
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/payment`;
  }
  return "https://your-payment-url.com";
}

// Remembers which sign-up page someone came through (investor or tenant) so the
// "What brings you here?" onboarding step can be answered for them. Kept in the
// browser rather than the URL because Google sign-in leaves the site and comes
// back through /auth/callback, which would drop a query parameter. If the note
// is missing (another device, private mode, older than an hour) onboarding
// simply asks the question as before.
export type SignupIntent = "investor" | "tenant";

const KEY = "rhs_signup_intent";
const MAX_AGE_MS = 60 * 60 * 1000;

export function markSignupIntent(intent: SignupIntent) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ intent, at: Date.now() }));
  } catch {
    // Storage unavailable: onboarding will ask instead.
  }
}

// Reads the note and clears it, so it can only answer the question once.
export function takeSignupIntent(): SignupIntent | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    window.localStorage.removeItem(KEY);
    const { intent, at } = JSON.parse(raw) as { intent?: string; at?: number };
    if (typeof at !== "number" || Date.now() - at > MAX_AGE_MS) return null;
    return intent === "investor" || intent === "tenant" ? intent : null;
  } catch {
    return null;
  }
}

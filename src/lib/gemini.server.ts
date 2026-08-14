/**
 * Resolves the Gemini API key across hosting providers.
 *
 * Different platforms expose server env differently:
 *  - Node/Vercel: process.env
 *  - Cloudflare Workers: bindings copied onto globalThis
 * We also accept common alias names so a mis-named variable still works.
 */
const KEY_NAMES = [
  "GEMINI_API_KEY",
  "GOOGLE_GENAI_API_KEY",
  "GOOGLE_GENERATIVE_AI_API_KEY",
  "GOOGLE_AI_API_KEY",
  "GOOGLE_API_KEY",
  "VITE_GEMINI_API_KEY",
] as const;

function readFromRecord(source: unknown, key: string): string | undefined {
  if (!source || typeof source !== "object") return undefined;
  const value = (source as Record<string, unknown>)[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function getGeminiApiKey(): string {
  const globalEnv = (globalThis as { process?: { env?: Record<string, unknown> } }).process?.env;

  for (const name of KEY_NAMES) {
    const value =
      readFromRecord(typeof process !== "undefined" ? process.env : undefined, name) ??
      readFromRecord(globalEnv, name) ??
      readFromRecord(globalThis as unknown, name);
    if (value) return value;
  }

  throw new Error(
    "GEMINI_API_KEY is not configured on the server. Add it in your hosting provider's environment variables (Vercel: Settings → Environment Variables, enabled for Production/Preview/Development) and redeploy.",
  );
}

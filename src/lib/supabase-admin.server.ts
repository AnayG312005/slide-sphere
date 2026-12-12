import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function readEnv(name: string, aliases: string[] = []): string | undefined {
  for (const key of [name, ...aliases]) {
    const value = process.env[key];
    if (value) return value;
  }
  return undefined;
}

function normalizeBackendUrl(value: string): string | null {
  try {
    return new URL(value).toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

function createAdminClient() {
  const serverUrl = readEnv("SUPABASE_URL");
  const browserUrl = readEnv("VITE_SUPABASE_URL");
  const url = serverUrl ?? browserUrl;
  const serviceRoleKey = readEnv("SUPABASE_SERVICE_ROLE_KEY");

  if (
    serverUrl &&
    browserUrl &&
    (!normalizeBackendUrl(serverUrl) ||
      !normalizeBackendUrl(browserUrl) ||
      normalizeBackendUrl(serverUrl) !== normalizeBackendUrl(browserUrl))
  ) {
    throw new Error("Backend configuration mismatch: server and browser database URLs must match.");
  }

  if (!url || !serviceRoleKey) {
    const missing = [
      ...(!url ? ["SUPABASE_URL or VITE_SUPABASE_URL"] : []),
      ...(!serviceRoleKey ? ["SUPABASE_SERVICE_ROLE_KEY"] : []),
    ];
    throw new Error(`Missing backend environment variable(s): ${missing.join(", ")}`);
  }

  return createClient<Database>(url, serviceRoleKey, {
    auth: {
      storage: undefined,
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

let adminClient: ReturnType<typeof createAdminClient> | undefined;

export function getSupabaseAdmin() {
  if (!adminClient) adminClient = createAdminClient();
  return adminClient;
}
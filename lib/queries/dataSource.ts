import type { PostgrestError } from "@supabase/supabase-js";

export function isDemoDataEnabled() {
  const enabled = process.env.USE_DEMO_DATA === "true";
  if (enabled && process.env.NODE_ENV === "production") {
    throw new Error("USE_DEMO_DATA cannot be enabled in production.");
  }
  return enabled;
}

export function selectDataSource<T>(
  demo: () => T | Promise<T>,
  database: () => Promise<T>,
): Promise<T> {
  return isDemoDataEnabled() ? Promise.resolve(demo()) : database();
}

export function throwQueryError(
  error: PostgrestError | null,
  operation: string,
): void {
  if (!error) return;
  console.error("Supabase query failed.", {
    operation,
    code: error.code,
  });
  throw new Error(`Supabase query failed while ${operation}.`);
}

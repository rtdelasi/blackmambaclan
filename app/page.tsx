import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function checkSupabaseConnection(): Promise<{
  ok: boolean;
  message: string;
}> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return {
      ok: false,
      message:
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("site_settings").select("key").limit(1);

    if (error) {
      return {
        ok: false,
        message: `DB error: ${error.message}`,
      };
    }

    return {
      ok: true,
      message: "DB connected",
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      ok: false,
      message: `DB connection failed: ${message}`,
    };
  }
}

async function DatabaseStatus() {
  const status = await checkSupabaseConnection();

  return (
    <p role="status" data-db-connected={status.ok}>
      {status.message}
    </p>
  );
}

export default function HomePage() {
  return (
    <main className="p-8 font-sans">
      <h1 className="text-2xl font-bold">BLACK MAMBA CLAN</h1>
      <div className="mt-4 text-sm">
        <Suspense fallback={<p>Checking database connection...</p>}>
          <DatabaseStatus />
        </Suspense>
      </div>
    </main>
  );
}

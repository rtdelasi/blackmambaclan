import { getMemberBySlug } from "@/lib/queries/members";
import { updateSession } from "@/lib/supabase/middleware";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const playerSlug = pathname.match(/^\/players\/([^/]+)\/?$/)?.[1];

  if (
    request.method === "GET" &&
    request.headers.get("rsc") !== "1" &&
    playerSlug &&
    !(await getMemberBySlug(playerSlug))
  ) {
    return new Response(
      `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <meta name="color-scheme" content="dark" />
    <title>Player not found | Black Mamba Clan</title>
    <style>
      :root { color-scheme: dark; font-family: system-ui, sans-serif; }
      body { display: grid; min-height: 100vh; margin: 0; place-items: center; background: Canvas; color: CanvasText; }
      main { box-sizing: border-box; width: min(100% - 2rem, 42rem); padding: 2rem; border: 1px solid GrayText; border-radius: 0.75rem; }
      p { line-height: 1.6; color: GrayText; }
      a { display: inline-flex; min-height: 2.75rem; align-items: center; margin-top: 1rem; padding: 0 1rem; border: 1px solid CanvasText; border-radius: 0.375rem; color: CanvasText; text-decoration: none; }
      a:focus-visible { outline: 2px solid CanvasText; outline-offset: 3px; }
    </style>
  </head>
  <body>
    <main>
      <p>PLAYER DOSSIER</p>
      <h1>Player not found</h1>
      <p>This player profile is not available. Return to the roster to explore the squad.</p>
      <a href="/players">Back to roster</a>
    </main>
  </body>
</html>`,
      {
        status: 404,
        headers: { "content-type": "text/html; charset=utf-8" },
      },
    );
  }

  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

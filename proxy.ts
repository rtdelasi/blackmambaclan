import { getLeaderBySlug } from "@/lib/queries/leaders";
import { getMemberBySlug } from "@/lib/queries/members";
import {
  getAchievementBySlug,
  getTournamentBySlug,
} from "@/lib/queries/achievements";
import { updateSession } from "@/lib/supabase/middleware";
import type { NextRequest } from "next/server";

type NotFoundContent = {
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  linkText: string;
};

function notFoundResponse({
  eyebrow,
  title,
  description,
  href,
  linkText,
}: NotFoundContent) {
  return new Response(
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <meta name="color-scheme" content="dark" />
    <title>${title} | Black Mamba Clan</title>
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
      <p>${eyebrow}</p>
      <h1>${title}</h1>
      <p>${description}</p>
      <a href="${href}">${linkText}</a>
    </main>
  </body>
</html>`,
    {
      status: 404,
      headers: { "content-type": "text/html; charset=utf-8" },
    },
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const playerSlug = pathname.match(/^\/players\/([^/]+)\/?$/)?.[1];
  const leaderSlug = pathname.match(/^\/leadership\/([^/]+)\/?$/)?.[1];
  const hallOfFameSlug = pathname.match(/^\/hall-of-fame\/([^/]+)\/?$/)?.[1];

  if (request.method === "GET" && request.headers.get("rsc") !== "1") {
    if (playerSlug && !(await getMemberBySlug(playerSlug))) {
      return notFoundResponse({
        eyebrow: "PLAYER DOSSIER",
        title: "Player not found",
        description:
          "This player profile is not available. Return to the roster to explore the squad.",
        href: "/players",
        linkText: "Back to roster",
      });
    }

    if (leaderSlug && !(await getLeaderBySlug(leaderSlug))) {
      return notFoundResponse({
        eyebrow: "LEADERSHIP DOSSIER",
        title: "Leader not found",
        description:
          "This leadership profile is not available. Return to the leadership roster.",
        href: "/leadership",
        linkText: "Back to leadership",
      });
    }

    if (hallOfFameSlug) {
      const [achievement, tournament] = await Promise.all([
        getAchievementBySlug(hallOfFameSlug),
        getTournamentBySlug(hallOfFameSlug),
      ]);
      if (!achievement && !tournament) {
        return notFoundResponse({
          eyebrow: "HALL OF FAME",
          title: "Entry not found",
          description:
            "This achievement or tournament is not available. Return to the Hall of Fame to explore the clan record.",
          href: "/hall-of-fame",
          linkText: "Back to Hall of Fame",
        });
      }
    }
  }

  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};

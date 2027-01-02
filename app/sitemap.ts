import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://blackmambaclan.vercel.app";

  const staticRoutes = [
    "",
    "/about",
    "/players",
    "/leadership",
    "/hall-of-fame",
    "/media",
    "/news",
    "/leaderboard",
    "/recruit",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.7,
  }));
}

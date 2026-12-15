import { describe, expect, it } from "vitest";
import { getFeaturedMedia, getMedia } from "./media";

process.env.USE_DEMO_DATA = "true";

describe("media queries", () => {
  it("filters published media by kind, tournament, member, and tag", async () => {
    const images = await getMedia({ kind: "image" });
    const tournament = await getMedia({ tournamentId: "demo-tourn-04" });
    const member = await getMedia({ memberId: "demo-member-01" });
    const tagged = await getMedia({ tag: "TROPHY" });

    expect(images.total).toBe(4);
    expect(images.items.every((item) => item.kind === "image")).toBe(true);
    expect(tournament.items.map((item) => item.id)).toEqual([
      "demo-media-04",
      "demo-media-05",
    ]);
    expect(member.items.map((item) => item.id)).toEqual([
      "demo-media-01",
      "demo-media-02",
    ]);
    expect(tagged.items.map((item) => item.id)).toEqual(["demo-media-01"]);
  });

  it("paginates newest-first and adds only public related details", async () => {
    const firstPage = await getMedia({ page: 1, pageSize: 2 });
    const secondPage = await getMedia({ page: 2, pageSize: 2 });

    expect(firstPage.total).toBe(6);
    expect(firstPage.items.map((item) => item.id)).toEqual([
      "demo-media-01",
      "demo-media-06",
    ]);
    expect(secondPage.items.map((item) => item.id)).toEqual([
      "demo-media-02",
      "demo-media-03",
    ]);
    expect(firstPage.items[0].relatedTournament).toEqual({
      id: "demo-tourn-01",
      slug: "obsidian-mobile-invitational-2026",
      name: "Obsidian Mobile Invitational",
    });
    expect(firstPage.items[0].relatedMember).toEqual({
      slug: "viper-kane",
      username: "ViperKane",
    });
    expect(secondPage.items[0].embedUrl).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=0",
    );
  });

  it("returns the newest published highlights up to the requested limit", async () => {
    const featured = await getFeaturedMedia(2);

    expect(featured.map((item) => item.id)).toEqual([
      "demo-media-01",
      "demo-media-06",
    ]);
    expect((await getFeaturedMedia(0))).toEqual([]);
  });
});

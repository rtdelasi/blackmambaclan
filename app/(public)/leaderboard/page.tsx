import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Clan Leaderboard",
  description: "Internal match standings and player rankings.",
};

export default function LeaderboardPage() {
  return (
    <PlaceholderPage
      eyebrow="RANKINGS"
      title="Clan Leaderboard"
      description="Live standings based on official clan matches, goals, and win rate."
    />
  );
}

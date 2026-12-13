import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Roster",
  description: "Active eFootball Mobile players representing Black Mamba Clan.",
};

export default function PlayersPage() {
  return (
    <PlaceholderPage
      eyebrow="FIRST TEAM & ACADEMY"
      title="Clan Roster"
      description="Search and filter active competitors by role, playstyle, and status."
    />
  );
}

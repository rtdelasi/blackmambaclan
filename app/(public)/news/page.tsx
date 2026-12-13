import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "News & Announcements",
  description: "Official dispatches, trial windows, and clan announcements.",
};

export default function NewsPage() {
  return (
    <PlaceholderPage
      eyebrow="DISPATCHES"
      title="Clan Announcements"
      description="Official trial openings, tournament results, and roster updates."
    />
  );
}

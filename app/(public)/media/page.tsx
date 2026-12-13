import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Media & Highlights",
  description: "Match clips, screenshots, and tournament highlights.",
};

export default function MediaPage() {
  return (
    <PlaceholderPage
      eyebrow="GALLERY"
      title="Media & Highlights"
      description="Curated match moments, tactical clips, and tournament photography."
    />
  );
}

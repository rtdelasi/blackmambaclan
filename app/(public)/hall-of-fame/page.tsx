import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Hall of Fame",
  description: "Championships, awards, and milestones of Black Mamba Clan.",
};

export default function HallOfFamePage() {
  return (
    <PlaceholderPage
      eyebrow="SILVERWARE & HONORS"
      title="Hall of Fame"
      description="Tournament trophies, individual awards, and clan milestones."
    />
  );
}

import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Leadership",
  description: "Command structure and leadership team of Black Mamba Clan.",
};

export default function LeadershipPage() {
  return (
    <PlaceholderPage
      eyebrow="COMMAND STRUCTURE"
      title="Clan Leadership"
      description="Meet the founder, captains, analysts, and recruitment leads."
    />
  );
}

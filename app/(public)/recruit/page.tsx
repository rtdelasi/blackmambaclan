import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Join the Clan",
  description: "Requirements, expectations, and clan recruitment application.",
};

export default function RecruitPage() {
  return (
    <PlaceholderPage
      eyebrow="RECRUITMENT"
      title="Join Black Mamba Clan"
      description="Review eligibility requirements and submit your application for trial evaluation."
    />
  );
}

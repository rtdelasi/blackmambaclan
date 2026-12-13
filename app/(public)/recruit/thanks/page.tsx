import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Application Received",
  robots: { index: false, follow: false },
};

export default function RecruitThanksPage() {
  return (
    <PlaceholderPage
      eyebrow="APPLICATION"
      title="Application Received"
      description="Thank you for applying to Black Mamba Clan."
    />
  );
}

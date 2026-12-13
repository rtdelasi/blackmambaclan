import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "About the Clan",
  description: "Origin, philosophy, and structure of Black Mamba Clan.",
};

export default function AboutPage() {
  return (
    <PlaceholderPage
      eyebrow="IDENTITY · EST. 2023"
      title="About Black Mamba Clan"
      description="Our origins, competitive philosophy, values, and organizational structure."
    />
  );
}

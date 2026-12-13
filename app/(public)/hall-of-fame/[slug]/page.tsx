import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Achievement Detail",
};

export default async function HallOfFameDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <PlaceholderPage
      eyebrow="TOURNAMENT & HONOR"
      title={`Honor: ${slug}`}
      description="Tournament breakdown, participating players, and related highlights."
      emptyTitle="Hall of Fame Entry"
    />
  );
}

import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Player Profile",
};

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <PlaceholderPage
      eyebrow="PLAYER DOSSIER"
      title={`Player: ${slug}`}
      description="Individual stats, preferred formation, achievements, and match history."
      emptyTitle="Player Profile"
    />
  );
}

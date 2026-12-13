import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Leader Profile",
};

export default async function LeaderProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <PlaceholderPage
      eyebrow="LEADERSHIP DOSSIER"
      title={`Leader: ${slug}`}
      description="Role responsibilities, competitive background, and statement."
      emptyTitle="Leader Profile"
    />
  );
}

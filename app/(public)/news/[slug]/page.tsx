import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/site/PlaceholderPage";

export const metadata: Metadata = {
  title: "Announcement Detail",
};

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <PlaceholderPage
      eyebrow="CLAN DISPATCH"
      title={`Dispatch: ${slug}`}
      description="Full announcement details."
      emptyTitle="Announcement"
    />
  );
}

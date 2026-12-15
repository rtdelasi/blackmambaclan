import { Suspense } from "react";
import type { Metadata } from "next";
import { MediaGallery } from "@/components/site/MediaGallery";
import { PageHeader } from "@/components/site/PageHeader";
import { Container, Section, Skeleton } from "@/components/ui";
import { getTournaments } from "@/lib/queries/achievements";
import { getMedia } from "@/lib/queries/media";
import { buildMediaQueryString, parseMediaSearchParams } from "@/lib/utils/mediaFilters";

export const metadata: Metadata = {
  title: "Media & Highlights",
  description:
    "Browse Black Mamba Clan match photos, video highlights, and tournament moments.",
  openGraph: {
    title: "Media & Highlights | Black Mamba Clan",
    description:
      "Browse Black Mamba Clan match photos, video highlights, and tournament moments.",
  },
};

type MediaPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function MediaPage({ searchParams }: MediaPageProps) {
  return (
    <>
      <PageHeader
        eyebrow="MATCH MOMENTS"
        title="Media & Highlights"
        description="A gallery of tournament nights, tactical work, and moments worth replaying."
      />
      <Suspense fallback={<MediaGallerySkeleton />}>
        <MediaContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}

function MediaGallerySkeleton() {
  return (
    <Section compact surface="raised">
      <Container>
        <div role="status" aria-label="Loading media gallery" className="space-y-5">
          <Skeleton className="h-28 w-full" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="aspect-[4/3] w-full" />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}

async function MediaContent({ searchParams }: MediaPageProps) {
  const params = await searchParams;
  const filters = parseMediaSearchParams(params);
  const initialItemId = firstParam(params.item);
  const [{ items, total }, tournaments] = await Promise.all([
    getMedia({ ...filters, pageSize: 12 }),
    getTournaments(),
  ]);
  const galleryKey = `${buildMediaQueryString(filters)}:${initialItemId ?? ""}`;

  return (
    <Section compact surface="raised">
      <Container>
        <MediaGallery
          key={galleryKey}
          items={items}
          total={total}
          filters={filters}
          tournaments={tournaments.map(({ id, name }) => ({ id, name }))}
          initialItemId={initialItemId}
        />
      </Container>
    </Section>
  );
}

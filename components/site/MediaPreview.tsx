import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Container,
  Reveal,
  Section,
  SectionHeader,
} from "@/components/ui";
import type { MediaRecord } from "@/lib/queries/types";

export function MediaPreview({ items }: { items: MediaRecord[] }) {
  if (items.length === 0) return null;

  return (
    <Section surface="raised">
      <Container>
        <SectionHeader
          index="06"
          eyebrow="HIGHLIGHTS"
          title="Media & Match Moments"
          description="Captured trophy moments, tactical drills, and standout match clips."
          action={
            <Button href="/media" variant="secondary" size="sm">
              Open Gallery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.slice(0, 4).map((item, idx) => {
            const thumb = item.thumbnailUrl ?? item.url;
            return (
              <Reveal key={item.id} delay={idx * 0.05}>
                <Link
                  href="/media"
                  className="group block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Card interactive className="flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-bg">
                      <Image
                        src={thumb}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-2.5 left-2.5">
                        <Badge variant={item.kind === "video" ? "accent" : "default"}>
                          {item.kind === "video" && (
                            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                          )}
                          {item.kind}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <h3 className="font-display text-lg font-bold tracking-wide text-white uppercase">
                        {item.title}
                      </h3>
                      {item.caption && (
                        <p className="mt-1 line-clamp-2 text-xs text-silver">
                          {item.caption}
                        </p>
                      )}
                    </div>
                  </Card>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}

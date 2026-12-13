import Link from "next/link";
import { ArrowRight, Pin } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Container,
  Reveal,
  Section,
  SectionHeader,
} from "@/components/ui";
import type { AnnouncementRecord } from "@/lib/queries/types";
import { formatShortDate } from "@/lib/utils/format";

export function NewsPreview({
  announcements,
}: {
  announcements: AnnouncementRecord[];
}) {
  if (announcements.length === 0) return null;

  return (
    <Section>
      <Container>
        <SectionHeader
          index="05"
          eyebrow="DISPATCH"
          title="Latest Announcements"
          description="Trial windows, tournament recaps, and official clan notices."
          action={
            <Button href="/news" variant="secondary" size="sm">
              All News
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {announcements.slice(0, 3).map((post, idx) => (
            <Reveal key={post.id} delay={idx * 0.06}>
              <Link
                href={`/news/${post.slug}`}
                className="block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Card interactive className="flex h-full flex-col justify-between">
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-muted">
                        {formatShortDate(post.publishAt ?? post.createdAt)}
                      </span>
                      {post.isPinned && (
                        <Badge variant="accent">
                          <Pin className="h-3 w-3" aria-hidden="true" />
                          Pinned
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="mt-3">{post.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {post.excerpt && (
                      <p className="line-clamp-3 text-sm text-silver">
                        {post.excerpt}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}

import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { Avatar, Badge, Card } from "@/components/ui";
import type { MemberRecord } from "@/lib/queries/types";
import { formatDivision, formatPlaystyle } from "@/lib/utils/format";

export function PlayerCard({ member }: { member: MemberRecord }) {
  const division = formatDivision(member.division);

  return (
    <Link
      href={`/players/${member.slug}`}
      className="group block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Card
        interactive
        variant={member.isFeatured ? "featured" : "default"}
        className="flex h-full flex-col overflow-hidden p-4"
      >
        <div className="relative">
          <Avatar
            src={member.avatarUrl}
            alt={`${member.username} portrait`}
            name={member.username}
            shape="portrait"
            size="full"
            featured={member.isFeatured}
          />

          {member.favoriteFormation && (
            <div className="absolute inset-x-1 bottom-1 flex translate-y-2 items-center justify-between border-t border-border bg-bg/90 px-3 py-2 text-xs text-silver opacity-0 transition-[opacity,transform,color] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-hover:text-white group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:text-white motion-reduce:transition-none">
              <span className="font-mono uppercase tracking-wider text-muted">
                Favorite formation
              </span>
              <span className="font-mono font-semibold">
                {member.favoriteFormation}
              </span>
            </div>
          )}

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
            {member.isVerified && (
              <span
                title="Verified clan member"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-border-strong bg-bg/85 text-white"
              >
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Verified</span>
              </span>
            )}
            {member.isFeatured && (
              <span
                title="Featured player"
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white bg-white text-on-accent"
              >
                <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span className="sr-only">Featured</span>
              </span>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-bold tracking-wide text-white uppercase transition-colors group-hover:text-silver group-focus-visible:text-silver">
              {member.username}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={member.isFeatured ? "accent" : "default"}>
                {member.clanRole ?? "First Team"}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{formatPlaystyle(member.playstyle)}</Badge>
            {division && <Badge variant="outline">{division}</Badge>}
          </div>
        </div>
      </Card>
    </Link>
  );
}

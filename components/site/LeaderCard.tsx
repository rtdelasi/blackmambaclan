import Link from "next/link";
import { Avatar, Badge, Card } from "@/components/ui";
import type { LeaderRecord } from "@/lib/queries/types";

export function LeaderCard({
  leader,
  spotlight = false,
}: {
  leader: LeaderRecord;
  spotlight?: boolean;
}) {
  const statement = leader.statement?.trim();

  return (
    <Link
      href={`/leadership/${leader.slug}`}
      className="group block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <Card
        interactive
        variant={spotlight ? "featured" : "default"}
        className="flex h-full flex-col overflow-hidden p-4"
      >
        <Avatar
          src={leader.avatarUrl}
          alt={`${leader.alias} portrait`}
          name={leader.alias}
          shape="portrait"
          size="full"
          featured={spotlight}
        />

        <div className="mt-3 flex flex-1 flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <h3 className="truncate font-display text-xl font-bold tracking-wide text-white uppercase transition-colors group-hover:text-silver group-focus-visible:text-silver">
              {leader.alias}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={spotlight ? "accent" : "default"}>
                {leader.position}
              </Badge>
            </div>
          </div>

          {statement && (
            <p
              className="line-clamp-2 text-sm leading-relaxed text-silver"
              title={statement}
            >
              “{statement}”
            </p>
          )}
        </div>
      </Card>
    </Link>
  );
}

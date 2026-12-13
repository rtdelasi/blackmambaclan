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
        className="flex h-full flex-col p-5 sm:p-6"
      >
        <div className="flex items-center gap-4">
          <Avatar
            src={leader.avatarUrl}
            alt={`${leader.alias} portrait`}
            name={leader.alias}
            size={spotlight ? "lg" : "md"}
            featured={spotlight}
          />
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl font-bold tracking-wide text-white uppercase">
              {leader.alias}
            </h3>
            <Badge variant={spotlight ? "accent" : "default"} className="mt-1">
              {leader.position}
            </Badge>
          </div>
        </div>
        {statement && (
          <p
            className="mt-4 truncate text-sm leading-relaxed text-silver"
            title={statement}
          >
            “{statement}”
          </p>
        )}
      </Card>
    </Link>
  );
}

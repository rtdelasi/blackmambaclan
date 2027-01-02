import { Container, StatTile } from "@/components/ui";
import type { ClanStats } from "@/lib/queries/types";

interface StatItem {
  label: string;
  value: string;
  hint: string;
  featured?: boolean;
}

export function StatsStrip({ stats }: { stats: ClanStats }) {
  const items: StatItem[] = [
    {
      label: "Active Roster",
      value: `${stats.activeMembers}`,
      hint: "Verified clan competitors",
    },
    {
      label: "Official Wins",
      value: `${stats.wins}`,
      hint: `${stats.matchesPlayed} clan matches played`,
      featured: true,
    },
    {
      label: "Tournaments",
      value: `${stats.tournamentsEntered}`,
      hint: `${stats.totalAchievements} major honors`,
    },
    {
      label: "Win Rate",
      value: `${stats.winRate}%`,
      hint: "Across competitive series",
    },
  ];

  return (
    <div className="border-b border-border bg-surface-1/80 py-10 sm:py-12">
      <Container>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((item) => (
            <StatTile
              key={item.label}
              label={item.label}
              value={item.value}
              hint={item.hint}
              featured={item.featured}
            />
          ))}
        </div>
      </Container>
    </div>
  );
}

"use client";

import * as React from "react";
import { Container, StatTile } from "@/components/ui";
import type { ClanStats } from "@/lib/queries/types";
import { useReducedMotion } from "@/lib/utils/useReducedMotion";

interface StatItem {
  label: string;
  target: number;
  suffix?: string;
  hint: string;
  featured?: boolean;
}

export function StatsStrip({ stats }: { stats: ClanStats }) {
  const prefersReduced = useReducedMotion();
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const hasAnimatedRef = React.useRef(false);
  const [progress, setProgress] = React.useState(0);

  const items: StatItem[] = [
    {
      label: "Active Roster",
      target: stats.activeMembers,
      hint: "Verified clan competitors",
    },
    {
      label: "Official Wins",
      target: stats.wins,
      hint: `${stats.matchesPlayed} clan matches played`,
      featured: true,
    },
    {
      label: "Tournaments",
      target: stats.tournamentsEntered,
      hint: `${stats.totalAchievements} major honors`,
    },
    {
      label: "Win Rate",
      target: stats.winRate,
      suffix: "%",
      hint: "Across competitive series",
    },
  ];

  React.useEffect(() => {
    if (prefersReduced || hasAnimatedRef.current) return;

    const node = sectionRef.current;
    if (!node) return;

    let rafId = 0;

    const startAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      const startTime = performance.now();
      const duration = 900;

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const ratio = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - ratio, 3);
        setProgress(eased);
        if (ratio < 1) {
          rafId = requestAnimationFrame(tick);
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  const effectiveProgress = prefersReduced ? 1 : progress;

  return (
    <div
      ref={sectionRef}
      className="border-b border-border bg-surface-1/80 py-10 sm:py-12"
    >
      <Container>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {items.map((item) => {
            const current = Math.round(item.target * effectiveProgress);
            return (
              <StatTile
                key={item.label}
                label={item.label}
                value={`${current}${item.suffix ?? ""}`}
                hint={item.hint}
                featured={item.featured}
              />
            );
          })}
        </div>
      </Container>
    </div>
  );
}

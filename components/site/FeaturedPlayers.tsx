"use client";

import * as React from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Container, Section, SectionHeader } from "@/components/ui";
import { PlayerCard } from "@/components/site/PlayerCard";
import type { MemberRecord } from "@/lib/queries/types";
import { useReducedMotion } from "@/lib/utils/useReducedMotion";

export function FeaturedPlayers({ members }: { members: MemberRecord[] }) {
  const prefersReduced = useReducedMotion();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const touchStartX = React.useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const scrollToIndex = React.useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(members.length - 1, nextIndex));
      setActiveIndex(clamped);
      const track = trackRef.current;
      if (!track) return;
      const card = track.children.item(clamped) as HTMLElement | null;
      if (card) {
        card.scrollIntoView({
          behavior: prefersReduced ? "auto" : "smooth",
          inline: "start",
          block: "nearest",
        });
      }
    },
    [members.length, prefersReduced],
  );

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollToIndex(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollToIndex(activeIndex - 1);
    }
  }

  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(delta) < 36) return;
    if (delta > 0) {
      scrollToIndex(activeIndex + 1);
    } else {
      scrollToIndex(activeIndex - 1);
    }
  }

  if (members.length === 0) return null;

  return (
    <Section surface="raised">
      <Container>
        <SectionHeader
          index="02"
          eyebrow="SQUAD"
          title="Featured Players"
          description="Key Division 1 and tournament starters leading the Black Mamba Clan frontline."
          action={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous featured player"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface-2 text-white transition-colors hover:border-silver disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex + 1)}
                disabled={activeIndex >= members.length - 1}
                aria-label="Next featured player"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface-2 text-white transition-colors hover:border-silver disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Button href="/players" variant="secondary" size="sm">
                Full Roster
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          }
        />

        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label="Featured players carousel"
          onKeyDown={handleKeyDown}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          {members.map((member) => (
            <div
              key={member.id}
              className="w-[78%] shrink-0 snap-start sm:w-[46%] md:w-[31%] lg:w-[23.5%]"
            >
              <PlayerCard member={member} />
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}

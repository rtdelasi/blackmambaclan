"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { Button, Input, Select } from "@/components/ui";
import type { MemberFilters } from "@/lib/queries/members";
import type { Playstyle } from "@/lib/queries/types";
import {
  buildMemberQueryString,
  parseMemberSearchParams,
} from "@/lib/utils/playerFilters";

const PLAYSTYLES: { value: Playstyle; label: string }[] = [
  { value: "possession", label: "Possession" },
  { value: "quick_counter", label: "Quick Counter" },
  { value: "long_ball_counter", label: "Long Ball Counter" },
  { value: "out_wide", label: "Out Wide" },
  { value: "long_ball", label: "Long Ball" },
];

export function PlayerFilters({ roles }: { roles: string[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const filters = React.useMemo(
    () =>
      parseMemberSearchParams(
        Object.fromEntries(new URLSearchParams(queryString).entries()),
      ),
    [queryString],
  );
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const debounceTimer = React.useRef<number | null>(null);
  const lastUrlSearch = React.useRef(filters.search);
  const [expanded, setExpanded] = React.useState(false);

  const activeFilterCount =
    (filters.role ? 1 : 0) +
    (filters.playstyle ? 1 : 0) +
    (filters.status !== "active" ? 1 : 0) +
    (filters.sort !== "featured" ? 1 : 0) +
    (filters.featuredOnly ? 1 : 0);

  React.useEffect(() => {
    if (filters.search !== lastUrlSearch.current) {
      if (searchInputRef.current) {
        searchInputRef.current.value = filters.search;
      }
      lastUrlSearch.current = filters.search;
    }
  }, [filters.search, queryString]);

  const updateFilters = React.useCallback(
    (updates: Partial<MemberFilters>) => {
      const current = parseMemberSearchParams(
        Object.fromEntries(
          new URLSearchParams(window.location.search).entries(),
        ),
      );
      const next = { ...current, ...updates, page: 1 };
      router.push(`${pathname}${buildMemberQueryString(next)}`, {
        scroll: false,
      });
    },
    [pathname, router],
  );

  React.useEffect(() => {
    return () => {
      if (debounceTimer.current !== null) {
        window.clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return (
    <div className="sticky top-16 z-30 border-y border-border bg-bg/95 py-2.5 shadow-[0_8px_24px_-20px_var(--accent)] backdrop-blur-md">
      <div className="mx-auto w-full max-w-[1200px] space-y-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-end gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <Input
              label="Search username"
              type="search"
              autoComplete="off"
              ref={searchInputRef}
              defaultValue={filters.search}
              onChange={(event) => {
                const value = event.currentTarget.value;
                if (debounceTimer.current !== null) {
                  window.clearTimeout(debounceTimer.current);
                }
                debounceTimer.current = window.setTimeout(() => {
                  updateFilters({ search: value });
                }, 350);
              }}
              placeholder="Search players"
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            size="md"
            aria-expanded={expanded}
            aria-controls="player-filter-options"
            onClick={() => setExpanded((open) => !open)}
            className="shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] text-white">
                {activeFilterCount}
              </span>
            )}
            {expanded ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>
        </div>

        <div
          id="player-filter-options"
          className={
            expanded
              ? "grid grid-cols-1 gap-3 border-t border-border pt-3 sm:grid-cols-2 lg:grid-cols-4"
              : "hidden"
          }
        >
          <Select
            label="Clan role"
            value={filters.role}
            onChange={(event) => updateFilters({ role: event.currentTarget.value })}
            options={[
              { value: "", label: "All roles" },
              ...roles.map((role) => ({ value: role, label: role })),
            ]}
          />
          <Select
            label="Playstyle"
            value={filters.playstyle ?? ""}
            onChange={(event) => {
              const value = event.currentTarget.value;
              updateFilters({
                playstyle: parseMemberSearchParams({ playstyle: value })
                  .playstyle,
              });
            }}
            options={[
              { value: "", label: "All playstyles" },
              ...PLAYSTYLES,
            ]}
          />
          <Select
            label="Player status"
            value={filters.status}
            onChange={(event) => {
              const status = parseMemberSearchParams({
                status: event.currentTarget.value,
              }).status;
              updateFilters({ status });
            }}
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
              { value: "alumni", label: "Alumni" },
              { value: "all", label: "All statuses" },
            ]}
          />
          <Select
            label="Sort players"
            value={filters.sort}
            onChange={(event) => {
              const sort = parseMemberSearchParams({
                sort: event.currentTarget.value,
              }).sort;
              updateFilters({ sort });
            }}
            options={[
              { value: "featured", label: "Featured first" },
              { value: "name", label: "Name" },
              { value: "joined", label: "Join date" },
            ]}
          />
          <label className="flex min-h-10 items-center gap-2 text-sm text-silver sm:col-span-2 lg:col-span-4">
            <input
              type="checkbox"
              checked={filters.featuredOnly}
              onChange={(event) =>
                updateFilters({ featuredOnly: event.currentTarget.checked })
              }
              className="h-4 w-4 accent-accent"
            />
            Featured players only
          </label>
        </div>
      </div>
    </div>
  );
}

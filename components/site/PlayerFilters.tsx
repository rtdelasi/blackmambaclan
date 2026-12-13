"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input, Select } from "@/components/ui";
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
    <div className="sticky top-16 z-30 border-y border-border bg-bg/95 py-4 shadow-[0_8px_24px_-20px_var(--accent)] backdrop-blur-md">
      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 gap-3 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:px-8">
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
        <label className="flex min-h-11 items-center gap-2 text-sm text-silver sm:col-span-2 lg:col-span-5">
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
  );
}

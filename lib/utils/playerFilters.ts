import type { MemberFilters } from "@/lib/queries/members";
import type { MemberStatus, Playstyle } from "@/lib/queries/types";

const VALID_PLAYSTYLES: ReadonlySet<Playstyle> = new Set([
  "possession",
  "quick_counter",
  "long_ball_counter",
  "out_wide",
  "long_ball",
]);

const VALID_STATUSES: ReadonlySet<MemberStatus | "all"> = new Set([
  "active",
  "inactive",
  "alumni",
  "all",
]);

const VALID_SORTS: ReadonlySet<NonNullable<MemberFilters["sort"]>> = new Set([
  "featured",
  "name",
  "joined",
]);

export const DEFAULT_MEMBER_FILTERS: Required<
  Pick<MemberFilters, "search" | "role" | "status" | "sort" | "page">
> & { playstyle?: Playstyle; featuredOnly: boolean } = {
  search: "",
  role: "",
  playstyle: undefined,
  status: "active",
  sort: "featured",
  page: 1,
  featuredOnly: false,
};

function firstParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function parseMemberSearchParams(
  params: Record<string, string | string[] | undefined>,
): Required<Pick<MemberFilters, "search" | "role" | "status" | "sort" | "page">> & {
  playstyle?: Playstyle;
  featuredOnly: boolean;
} {
  const search = (firstParam(params.search) ?? "").trim();
  const role = (firstParam(params.role) ?? "").trim();
  const rawPlaystyle = firstParam(params.playstyle);
  const playstyle =
    rawPlaystyle && VALID_PLAYSTYLES.has(rawPlaystyle as Playstyle)
      ? (rawPlaystyle as Playstyle)
      : undefined;

  const rawStatus = firstParam(params.status);
  const status =
    rawStatus && VALID_STATUSES.has(rawStatus as MemberStatus | "all")
      ? (rawStatus as MemberStatus | "all")
      : "active";

  const rawSort = firstParam(params.sort);
  const sort =
    rawSort && VALID_SORTS.has(rawSort as NonNullable<MemberFilters["sort"]>)
      ? (rawSort as NonNullable<MemberFilters["sort"]>)
      : "featured";

  const rawPage = Number(firstParam(params.page) ?? "1");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const featuredOnly = firstParam(params.featured) === "true";

  return { search, role, playstyle, status, sort, page, featuredOnly };
}

export function buildMemberQueryString(
  filters: Partial<MemberFilters>,
): string {
  const qs = new URLSearchParams();
  if (filters.search?.trim()) qs.set("search", filters.search.trim());
  if (filters.role?.trim()) qs.set("role", filters.role.trim());
  if (filters.playstyle) qs.set("playstyle", filters.playstyle);
  if (filters.status && filters.status !== "active") {
    qs.set("status", filters.status);
  }
  if (filters.featuredOnly) qs.set("featured", "true");
  if (filters.sort && filters.sort !== "featured") qs.set("sort", filters.sort);
  if (filters.page && filters.page > 1) qs.set("page", String(filters.page));

  const str = qs.toString();
  return str ? `?${str}` : "";
}

export function hasActiveMemberFilters(filters: MemberFilters): boolean {
  return Boolean(
    filters.search?.trim() ||
      filters.role?.trim() ||
      filters.playstyle ||
      filters.featuredOnly ||
      (filters.status && filters.status !== "active") ||
      (filters.sort && filters.sort !== "featured"),
  );
}

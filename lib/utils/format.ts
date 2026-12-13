import type { Playstyle } from "@/lib/queries/types";

const PLAYSTYLE_LABELS: Record<Playstyle, string> = {
  possession: "Possession",
  quick_counter: "Quick Counter",
  long_ball_counter: "Long Ball Counter",
  out_wide: "Out Wide",
  long_ball: "Long Ball",
};

export function formatPlaystyle(playstyle: Playstyle | null): string {
  if (!playstyle) return "Flexible";
  return PLAYSTYLE_LABELS[playstyle];
}

export function formatShortDate(isoDate: string | null): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

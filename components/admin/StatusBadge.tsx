import { Badge } from "@/components/ui";

const POSITIVE_STATUSES = new Set([
  "active",
  "published",
  "accepted",
  "verified",
]);
const WARNING_STATUSES = new Set([
  "new",
  "reviewing",
  "draft",
  "waitlisted",
  "inactive",
]);
const NEGATIVE_STATUSES = new Set(["rejected", "archived", "error"]);

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const variant = POSITIVE_STATUSES.has(normalized)
    ? "success"
    : NEGATIVE_STATUSES.has(normalized)
      ? "danger"
      : WARNING_STATUSES.has(normalized)
        ? "outline"
        : "default";

  return (
    <Badge variant={variant}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}

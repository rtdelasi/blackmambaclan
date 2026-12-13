import type { LeaderRecord } from "@/lib/queries/types";

const NODE_WIDTH = 112;
const NODE_HEIGHT = 58;
const CENTER_X = 180;

function getColumnX(index: number, columns: number): number {
  if (columns === 1) return CENTER_X;
  if (columns === 2) return index === 0 ? 105 : 255;
  return 60 + index * 120;
}

function getPositionLength(position: string): number {
  return Math.min(96, Math.max(36, position.length * 4.5));
}

export function LeadershipHierarchy({ leaders }: { leaders: LeaderRecord[] }) {
  const [head, ...reports] = leaders;
  if (!head) return null;

  const columns = Math.min(3, reports.length || 1);
  const rowCount = Math.ceil(reports.length / 3);
  const viewHeight = reports.length ? 204 + (rowCount - 1) * 86 : 100;
  const reportNodes = reports.map((leader, index) => ({
    leader,
    x: getColumnX(index % columns, columns),
    y: 145 + Math.floor(index / 3) * 86,
  }));
  const description = leaders
    .map((leader) => `${leader.alias}, ${leader.position}`)
    .join("; ");

  return (
    <figure className="mx-auto w-full max-w-3xl">
      <svg
        viewBox={`0 0 360 ${viewHeight}`}
        role="img"
        aria-label={`Leadership hierarchy: ${description}`}
        className="h-auto w-full"
      >
        {reportNodes.map(({ leader, x, y }) => (
          <path
            key={`line-${leader.id}`}
            d={`M${CENTER_X} 80V112H${x}V${y}`}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
          />
        ))}
        <g>
          <rect
            x={CENTER_X - 80}
            y="22"
            width="160"
            height={NODE_HEIGHT}
            rx="8"
            fill="var(--surface-2)"
            stroke="var(--silver)"
            strokeWidth="1.5"
          />
          <text
            x={CENTER_X}
            y="46"
            textAnchor="middle"
            fill="var(--white)"
            fontSize="13"
            fontWeight="700"
          >
            {head.alias}
          </text>
          <text
            x={CENTER_X}
            y="64"
            textAnchor="middle"
            fill="var(--muted)"
            fontSize="9"
            textLength={getPositionLength(head.position)}
            lengthAdjust="spacingAndGlyphs"
          >
            {head.position}
          </text>
        </g>
        {reportNodes.map(({ leader, x, y }) => (
          <g key={leader.id}>
            <rect
              x={x - NODE_WIDTH / 2}
              y={y}
              width={NODE_WIDTH}
              height={NODE_HEIGHT}
              rx="8"
              fill="var(--surface-2)"
              stroke="var(--border-strong)"
              strokeWidth="1"
            />
            <text
              x={x}
              y={y + 23}
              textAnchor="middle"
              fill="var(--white)"
              fontSize="11"
              fontWeight="700"
            >
              {leader.alias}
            </text>
            <text
              x={x}
              y={y + 42}
              textAnchor="middle"
              fill="var(--muted)"
              fontSize="8"
              textLength={getPositionLength(leader.position)}
              lengthAdjust="spacingAndGlyphs"
            >
              {leader.position}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="sr-only">
        The leader with the lowest sort order heads the clan; the remaining
        active leaders report through this role.
      </figcaption>
    </figure>
  );
}

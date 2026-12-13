const FORMATION_ROWS: Readonly<Record<string, readonly number[]>> = {
  "4-3-3": [3, 3, 4],
  "4-2-1-3": [3, 1, 2, 4],
  "4-2-3-1": [1, 3, 2, 4],
  "4-1-2-3": [3, 2, 1, 4],
  "4-2-2-2": [2, 2, 2, 4],
  "4-3-1-2": [2, 1, 3, 4],
  "4-1-4-1": [1, 4, 1, 4],
  "4-4-2": [2, 4, 4],
  "3-4-3": [3, 4, 3],
  "3-5-2": [2, 5, 3],
  "5-3-2": [2, 3, 5],
};

function rowPositions(count: number, y: number) {
  return Array.from({ length: count }, (_, index) => ({
    x: ((index + 1) * 100) / (count + 1),
    y,
  }));
}

export function FormationPitch({ formation }: { formation: string | null }) {
  const rows = formation ? FORMATION_ROWS[formation] : undefined;
  if (!formation || !rows) return null;

  const outfield = rows.flatMap((count, index) =>
    rowPositions(count, 20 + index * (76 / Math.max(1, rows.length - 1))),
  );
  const players = [...outfield, { x: 50, y: 126 }];

  return (
    <figure className="w-full max-w-36" aria-label={`${formation} formation`}>
      <svg
        viewBox="0 0 100 140"
        role="img"
        aria-label={`${formation} formation pitch diagram`}
        className="h-auto w-full"
      >
        <rect
          x="4"
          y="4"
          width="92"
          height="132"
          rx="4"
          fill="var(--surface-1)"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
        />
        <path
          d="M4 70h92M34 4v16h32V4M34 136v-16h32v16M50 4v132"
          fill="none"
          stroke="var(--border)"
          strokeWidth="1"
        />
        <circle
          cx="50"
          cy="70"
          r="10"
          fill="none"
          stroke="var(--border)"
          strokeWidth="1"
        />
        {players.map((player, index) => (
          <circle
            key={`${player.x}-${player.y}-${index}`}
            cx={player.x}
            cy={player.y}
            r="3.2"
            fill="var(--silver)"
            stroke="var(--bg)"
            strokeWidth="1.2"
          />
        ))}
      </svg>
      <figcaption className="sr-only">{formation}</figcaption>
    </figure>
  );
}

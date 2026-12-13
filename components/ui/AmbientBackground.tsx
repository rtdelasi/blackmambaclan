export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="ambient-grid absolute inset-0 opacity-70" />
      <div className="ambient-radial-glow absolute inset-x-0 top-0 h-[520px]" />
    </div>
  );
}

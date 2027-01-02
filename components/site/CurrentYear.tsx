"use client";

import * as React from "react";

export function CurrentYear({ fallback = 2026 }: { fallback?: number }) {
  const [year, setYear] = React.useState(fallback);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return <span suppressHydrationWarning>{year}</span>;
}

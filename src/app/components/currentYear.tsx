"use client";

import * as React from "react";

export default function CurrentYear() {
  const [year, setYear] = React.useState<number | null>(null);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  if (year === null) return null;

  return <>{year}</>;
}

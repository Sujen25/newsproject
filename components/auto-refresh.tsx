"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// Re-renders the server components periodically so the horoscope stays current
// (e.g. across a date rollover) without a manual reload. Does not fetch data itself.
export function AutoRefresh({ intervalMs }: { intervalMs: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}

"use client";

import { useEffect, useState } from "react";

export interface LocalTimeInfo {
  now: Date;
  timezone: string;
}

/**
 * Tracks the visitor's local wall-clock time and browser IANA timezone.
 */
export function useLocalTime(intervalMs = 15_000): LocalTimeInfo {
  const [now, setNow] = useState<Date>(() => new Date());
  const [timezone] = useState<string>(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "Local";
    } catch {
      return "Local";
    }
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [intervalMs]);

  return { now, timezone };
}

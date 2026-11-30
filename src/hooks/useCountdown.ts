"use client";

import { useEffect, useState } from "react";
import { EVENT_SCHEDULE_UTC } from "@/lib/constants/eventSchedule";

export interface CountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isCelebrationOrLater: boolean;
  isSyncedWithServer: boolean;
}

function splitDuration(remainingMs: number): Omit<
  CountdownBreakdown,
  "isCelebrationOrLater" | "isSyncedWithServer"
> {
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const days = Math.floor(totalSec / 86_400);
  const hours = Math.floor((totalSec % 86_400) / 3_600);
  const minutes = Math.floor((totalSec % 3_600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

/**
 * Calibrates countdown against server-provided UTC time so every visitor
 * worldwide sees the exact same remaining time regardless of device clock drift.
 */
export function useCountdown(
  serverTimeMs: number | null,
  targetTimestampMs: number = EVENT_SCHEDULE_UTC.CELEBRATION_START
): CountdownBreakdown {
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [isSyncedWithServer, setIsSyncedWithServer] = useState(false);
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, targetTimestampMs - Date.now())
  );

  useEffect(() => {
    if (serverTimeMs !== null) {
      setClockOffsetMs(serverTimeMs - Date.now());
      setIsSyncedWithServer(true);
    }
  }, [serverTimeMs]);

  useEffect(() => {
    const update = () => {
      const calibratedNow = Date.now() + clockOffsetMs;
      setRemainingMs(Math.max(0, targetTimestampMs - calibratedNow));
    };

    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [clockOffsetMs, targetTimestampMs]);

  const parts = splitDuration(remainingMs);
  return {
    ...parts,
    isCelebrationOrLater: remainingMs <= 0,
    isSyncedWithServer,
  };
}

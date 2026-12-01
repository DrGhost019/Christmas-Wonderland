"use client";

import { useEffect, useState } from "react";
import {
  EVENT_SCHEDULE_UTC,
  resolveEventState,
  type EventState,
} from "@/lib/constants/eventSchedule";

export interface CountdownBreakdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  liveEventState: EventState;
  isCelebrationOrLater: boolean;
  isSyncedWithServer: boolean;
}

function splitDuration(remainingMs: number): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
} {
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const days = Math.floor(totalSec / 86_400);
  const hours = Math.floor((totalSec % 86_400) / 3_600);
  const minutes = Math.floor((totalSec % 3_600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds };
}

/**
 * Calibrates countdown and live global EventState against server-provided UTC time
 * so Dec 25 celebration (24 hours) and Dec 26 gift opening trigger at the exact
 * global UTC second without requiring a page reload.
 */
export function useCountdown(
  serverTimeMs: number | null,
  targetTimestampMs: number = EVENT_SCHEDULE_UTC.CELEBRATION_START
): CountdownBreakdown {
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [isSyncedWithServer, setIsSyncedWithServer] = useState(false);
  const [calibratedNowMs, setCalibratedNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (serverTimeMs !== null) {
      const nextOffset = serverTimeMs - Date.now();
      setClockOffsetMs(nextOffset);
      setCalibratedNowMs(Date.now() + nextOffset);
      setIsSyncedWithServer(true);
    }
  }, [serverTimeMs]);

  useEffect(() => {
    const update = () => {
      setCalibratedNowMs(Date.now() + clockOffsetMs);
    };

    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [clockOffsetMs]);

  const remainingMs = Math.max(0, targetTimestampMs - calibratedNowMs);
  const parts = splitDuration(remainingMs);
  const liveEventState = resolveEventState(calibratedNowMs);

  return {
    ...parts,
    liveEventState,
    isCelebrationOrLater: remainingMs <= 0,
    isSyncedWithServer,
  };
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  evaluateDayNight,
  interpolatePalette,
  type DayNightEvaluation,
  type DayNightPalette,
} from "@/lib/utils/solarTimes";
import type { LocalEnvironmentalState } from "@/types/world";
import { useLocalTime } from "./useLocalTime";

export type GeolocationStatus = "idle" | "requesting" | "granted" | "fallback";

export interface UseDayNightResult {
  evaluation: DayNightEvaluation;
  animatedPalette: DayNightPalette;
  timezone: string;
  geoStatus: GeolocationStatus;
  forcedState: LocalEnvironmentalState | null;
  setForcedState: (state: LocalEnvironmentalState | null) => void;
  requestGeolocation: () => void;
}

/**
 * Coordinates local timezone detection, optional geolocation sunrise/sunset math,
 * and smooth animated interpolation across environmental state changes.
 */
export function useDayNight(): UseDayNightResult {
  const { now, timezone } = useLocalTime(15_000);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(
    null
  );
  const [geoStatus, setGeoStatus] = useState<GeolocationStatus>("idle");
  const [forcedState, setForcedState] = useState<LocalEnvironmentalState | null>(null);

  const requestGeolocation = useCallback(() => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setGeoStatus("fallback");
      return;
    }

    setGeoStatus("requesting");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setGeoStatus("granted");
      },
      () => {
        setGeoStatus("fallback");
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 3_600_000 }
    );
  }, []);

  const evaluation = useMemo(
    () => evaluateDayNight(now, coords, forcedState),
    [now, coords, forcedState]
  );

  const [animatedPalette, setAnimatedPalette] = useState<DayNightPalette>(
    () => evaluation.palette
  );
  const currentPaletteRef = useRef<DayNightPalette>(evaluation.palette);

  useEffect(() => {
    const startPalette = currentPaletteRef.current;
    const targetPalette = evaluation.palette;
    const durationMs = 1100;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (nowTs: number) => {
      const rawT = Math.min(1, (nowTs - startTime) / durationMs);
      // Smooth ease-in-out
      const eased = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
      const next = interpolatePalette(startPalette, targetPalette, eased);
      currentPaletteRef.current = next;
      setAnimatedPalette(next);
      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [evaluation.palette]);

  return {
    evaluation,
    animatedPalette,
    timezone,
    geoStatus,
    forcedState,
    setForcedState,
    requestGeolocation,
  };
}

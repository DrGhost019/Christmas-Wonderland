"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  evaluateDayNight,
  formatMinutesAsClock,
  interpolatePalette,
  lerpNumber,
  type DayNightEvaluation,
  type DayNightPalette,
} from "@/lib/utils/solarTimes";
import type { LocalEnvironmentalState } from "@/types/world";
import { useLocalTime } from "./useLocalTime";

export type GeolocationStatus = "idle" | "requesting" | "granted" | "fallback";

export interface UseDayNightResult {
  evaluation: DayNightEvaluation;
  animatedPalette: DayNightPalette;
  animatedSunProgress: number;
  animatedMoonProgress: number;
  localClockLabel: string;
  sunriseLabel: string;
  sunsetLabel: string;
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
      setForcedState(null);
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
        // Ensure syncing location returns view to real Auto local time
        setForcedState(null);
      },
      () => {
        setGeoStatus("fallback");
        setForcedState(null);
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
  const [animatedSunProgress, setAnimatedSunProgress] = useState<number>(
    () => evaluation.sunProgress
  );
  const [animatedMoonProgress, setAnimatedMoonProgress] = useState<number>(
    () => evaluation.moonProgress
  );

  const currentRef = useRef({
    palette: evaluation.palette,
    sun: evaluation.sunProgress,
    moon: evaluation.moonProgress,
  });

  useEffect(() => {
    const start = { ...currentRef.current };
    const targetPalette = evaluation.palette;
    const targetSun = evaluation.sunProgress;
    const targetMoon = evaluation.moonProgress;
    const durationMs = 1100;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (nowTs: number) => {
      const rawT = Math.min(1, (nowTs - startTime) / durationMs);
      const eased = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

      const nextPalette = interpolatePalette(start.palette, targetPalette, eased);
      const nextSun = lerpNumber(start.sun, targetSun, eased);
      const nextMoon = lerpNumber(start.moon, targetMoon, eased);

      currentRef.current = { palette: nextPalette, sun: nextSun, moon: nextMoon };
      setAnimatedPalette(nextPalette);
      setAnimatedSunProgress(nextSun);
      setAnimatedMoonProgress(nextMoon);

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [evaluation.palette, evaluation.sunProgress, evaluation.moonProgress]);

  const localClockLabel = useMemo(() => {
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }, [now]);

  const sunriseLabel = useMemo(
    () => formatMinutesAsClock(evaluation.solar.sunriseMinute),
    [evaluation.solar.sunriseMinute]
  );
  const sunsetLabel = useMemo(
    () => formatMinutesAsClock(evaluation.solar.sunsetMinute),
    [evaluation.solar.sunsetMinute]
  );

  return {
    evaluation,
    animatedPalette,
    animatedSunProgress,
    animatedMoonProgress,
    localClockLabel,
    sunriseLabel,
    sunsetLabel,
    timezone,
    geoStatus,
    forcedState,
    setForcedState,
    requestGeolocation,
  };
}

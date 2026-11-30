"use client";

import en from "@/locales/en.json";
import type { CountdownBreakdown } from "@/hooks/useCountdown";
import type { LocalEnvironmentalState } from "@/types/world";

export interface StarCountdownProps {
  environmentalState: LocalEnvironmentalState;
  countdown: CountdownBreakdown;
  isCelebration?: boolean;
}

function SkyStateIcon({
  state,
  isCelebration,
}: {
  state: LocalEnvironmentalState;
  isCelebration: boolean;
}) {
  if (isCelebration) {
    return (
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.5l2.1 4.4 4.9.7-3.5 3.4.8 4.9L12 13.6l-4.3 2.3.8-4.9L5 7.6l4.9-.7L12 2.5z"
          fill="currentColor"
          opacity="0.95"
        />
      </svg>
    );
  }

  switch (state) {
    case "DAYTIME":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M7.5 18h9.2a3.8 3.8 0 0 0 .5-7.56A5.2 5.2 0 0 0 7.1 9.1 4.2 4.2 0 0 0 7.5 18z"
            fill="currentColor"
            opacity="0.9"
          />
        </svg>
      );
    case "SUNSET":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 4v2.5M5.6 7.6l1.8 1.8M18.4 7.6l-1.8 1.8M3 15h18M7 15a5 5 0 0 1 10 0"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M5 18.5h14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case "TWILIGHT":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15.8 15.6A6.8 6.8 0 0 1 8.4 8.2a6.9 6.9 0 0 1 .7-3 7.5 7.5 0 1 0 9.7 9.7c-.95.46-1.97.7-3 .7z"
            fill="currentColor"
            opacity="0.95"
          />
        </svg>
      );
    case "NIGHTTIME":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3l1.4 4.2L17.6 8.6l-4.2 1.4L12 14.2l-1.4-4.2L6.4 8.6l4.2-1.4L12 3z"
            fill="currentColor"
          />
          <path
            d="M18.5 14l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z"
            fill="currentColor"
            opacity="0.8"
          />
        </svg>
      );
  }
}

const STATE_STYLES: Record<
  LocalEnvironmentalState,
  {
    wrapper: string;
    caption: string;
    captionColor: string;
    digitBox: string;
    digitText: string;
    unitText: string;
  }
> = {
  DAYTIME: {
    wrapper:
      "border-white/85 bg-white/85 text-slate-800 shadow-[0_12px_36px_rgba(125,175,220,0.35)]",
    caption: en.countdown.daytime,
    captionColor: "text-sky-700",
    digitBox: "bg-sky-50/90 border-sky-200/80",
    digitText: "text-slate-900",
    unitText: "text-sky-600",
  },
  SUNSET: {
    wrapper:
      "border-amber-200/75 bg-gradient-to-br from-amber-50/90 via-orange-100/90 to-rose-100/90 text-amber-950 shadow-[0_12px_40px_rgba(249,115,22,0.35)]",
    caption: en.countdown.sunset,
    captionColor: "text-orange-800",
    digitBox: "bg-white/70 border-amber-300/75",
    digitText: "text-amber-950",
    unitText: "text-orange-700",
  },
  TWILIGHT: {
    wrapper:
      "border-indigo-300/45 bg-indigo-950/75 text-indigo-50 shadow-[0_12px_40px_rgba(99,102,241,0.35)]",
    caption: en.countdown.twilight,
    captionColor: "text-indigo-200",
    digitBox: "bg-indigo-900/65 border-indigo-300/25",
    digitText: "text-amber-100",
    unitText: "text-indigo-300",
  },
  NIGHTTIME: {
    wrapper:
      "border-amber-200/30 bg-slate-950/75 text-slate-50 shadow-[0_12px_44px_rgba(15,23,42,0.6)]",
    caption: en.countdown.nighttime,
    captionColor: "text-amber-200",
    digitBox: "bg-slate-900/85 border-amber-200/25",
    digitText: "text-amber-100",
    unitText: "text-slate-300",
  },
};

function padTwo(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Global UTC countdown with a fixed, uniform container footprint across
 * every local environmental state and crisp vector SVG state icons.
 */
export function StarCountdown({
  environmentalState,
  countdown,
  isCelebration = false,
}: StarCountdownProps) {
  const theme = STATE_STYLES[environmentalState];
  const celebrationActive = isCelebration || countdown.isCelebrationOrLater;

  const units = [
    { label: "Days", value: padTwo(countdown.days) },
    { label: "Hours", value: padTwo(countdown.hours) },
    { label: "Mins", value: padTwo(countdown.minutes) },
    { label: "Secs", value: padTwo(countdown.seconds) },
  ];

  return (
    <div
      className={`pointer-events-auto flex h-[86px] w-[300px] flex-col items-center justify-center rounded-3xl border px-4 py-2.5 backdrop-blur-md transition-colors duration-700 sm:h-[94px] sm:w-[348px] sm:px-5 sm:py-3 ${theme.wrapper}`}
    >
      <p
        className={`mb-1.5 flex w-full items-center justify-center gap-1.5 truncate text-[11px] font-semibold sm:text-xs ${theme.captionColor}`}
      >
        <SkyStateIcon state={environmentalState} isCelebration={celebrationActive} />
        <span className="truncate">
          {celebrationActive ? en.countdown.celebration : theme.caption}
        </span>
      </p>

      {celebrationActive ? (
        <p className="text-sm font-bold tracking-wide sm:text-base">
          {en.countdown.celebration}
        </p>
      ) : (
        <div
          className="grid w-full grid-cols-4 gap-1.5 sm:gap-2"
          aria-label="Christmas Countdown"
        >
          {units.map((u) => (
            <div
              key={u.label}
              className={`flex flex-col items-center rounded-xl border px-1.5 py-1 ${theme.digitBox}`}
            >
              <span
                className={`font-mono text-sm font-bold tabular-nums sm:text-base ${theme.digitText}`}
              >
                {u.value}
              </span>
              <span
                className={`text-[9px] font-medium uppercase tracking-wider ${theme.unitText}`}
              >
                {u.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

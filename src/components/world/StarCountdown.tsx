"use client";

import en from "@/locales/en.json";
import type { CountdownBreakdown } from "@/hooks/useCountdown";
import type { LocalEnvironmentalState } from "@/types/world";

export interface StarCountdownProps {
  environmentalState: LocalEnvironmentalState;
  countdown: CountdownBreakdown;
  isCelebration?: boolean;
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
    icon: string;
  }
> = {
  DAYTIME: {
    wrapper:
      "border-white/80 bg-white/85 text-slate-800 shadow-[0_12px_36px_rgba(125,175,220,0.35)]",
    caption: en.countdown.daytime,
    captionColor: "text-sky-700",
    digitBox: "bg-sky-50/90 border-sky-200/80",
    digitText: "text-slate-900",
    unitText: "text-sky-600",
    icon: "☁️",
  },
  SUNSET: {
    wrapper:
      "border-amber-200/70 bg-gradient-to-br from-amber-50/90 via-orange-100/90 to-rose-100/90 text-amber-950 shadow-[0_12px_40px_rgba(249,115,22,0.35)]",
    caption: en.countdown.sunset,
    captionColor: "text-orange-800",
    digitBox: "bg-white/65 border-amber-300/70",
    digitText: "text-amber-950",
    unitText: "text-orange-700",
    icon: "🌇",
  },
  TWILIGHT: {
    wrapper:
      "border-indigo-300/40 bg-indigo-950/75 text-indigo-50 shadow-[0_12px_40px_rgba(99,102,241,0.35)]",
    caption: en.countdown.twilight,
    captionColor: "text-indigo-200",
    digitBox: "bg-indigo-900/60 border-indigo-300/25",
    digitText: "text-amber-100",
    unitText: "text-indigo-300",
    icon: "🌙",
  },
  NIGHTTIME: {
    wrapper:
      "border-amber-200/30 bg-slate-950/75 text-slate-50 shadow-[0_12px_44px_rgba(15,23,42,0.6)]",
    caption: en.countdown.nighttime,
    captionColor: "text-amber-200",
    digitBox: "bg-slate-900/80 border-amber-200/25",
    digitText: "text-amber-100",
    unitText: "text-slate-300",
    icon: "✨",
  },
};

function padTwo(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Global UTC countdown whose container presentation adapts smoothly
 * to the visitor's local environmental sky state.
 */
export function StarCountdown({
  environmentalState,
  countdown,
  isCelebration = false,
}: StarCountdownProps) {
  const theme = STATE_STYLES[environmentalState];

  if (isCelebration || countdown.isCelebrationOrLater) {
    return (
      <div
        className={`pointer-events-auto inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 backdrop-blur-md transition-all duration-700 ${theme.wrapper}`}
      >
        <span aria-hidden="true">🎄</span>
        <span className="text-sm font-bold tracking-wide sm:text-base">
          {en.countdown.celebration}
        </span>
        <span aria-hidden="true">✨</span>
      </div>
    );
  }

  const units = [
    { label: "Days", value: padTwo(countdown.days) },
    { label: "Hours", value: padTwo(countdown.hours) },
    { label: "Mins", value: padTwo(countdown.minutes) },
    { label: "Secs", value: padTwo(countdown.seconds) },
  ];

  return (
    <div
      className={`pointer-events-auto flex flex-col items-center rounded-3xl border px-4 py-2.5 backdrop-blur-md transition-all duration-700 sm:px-5 sm:py-3 ${theme.wrapper}`}
    >
      <p className={`mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold sm:text-xs ${theme.captionColor}`}>
        <span aria-hidden="true">{theme.icon}</span>
        <span>{theme.caption}</span>
      </p>

      <div className="flex items-center gap-1.5 sm:gap-2" aria-label="Christmas Countdown">
        {units.map((u) => (
          <div
            key={u.label}
            className={`flex min-w-[44px] flex-col items-center rounded-xl border px-2 py-1 sm:min-w-[52px] ${theme.digitBox}`}
          >
            <span
              className={`font-mono text-sm font-bold tabular-nums sm:text-base ${theme.digitText}`}
            >
              {u.value}
            </span>
            <span className={`text-[9px] font-medium uppercase tracking-wider ${theme.unitText}`}>
              {u.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

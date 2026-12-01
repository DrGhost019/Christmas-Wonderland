"use client";

import type { UseMusicResult } from "@/hooks/useMusic";
import type { LocalEnvironmentalState } from "@/types/world";

export interface MusicControlsProps {
  music: UseMusicResult;
  environmentalState: LocalEnvironmentalState;
}

const PLAYER_THEMES: Record<
  LocalEnvironmentalState,
  {
    shell: string;
    playBtn: string;
    iconBtn: string;
    liveBadge: string;
    liveDot: string;
    titleText: string;
    sliderAccent: string;
  }
> = {
  DAYTIME: {
    shell:
      "border-white/90 bg-white/85 text-slate-800 shadow-[0_10px_32px_rgba(125,175,220,0.32)]",
    playBtn: "bg-sky-500 text-white hover:bg-sky-600 shadow-sm",
    iconBtn: "text-slate-600 hover:bg-sky-100/80 hover:text-slate-900",
    liveBadge: "bg-sky-100 text-sky-700 border-sky-200/80",
    liveDot: "bg-rose-500",
    titleText: "text-slate-800",
    sliderAccent: "accent-sky-500",
  },
  SUNSET: {
    shell:
      "border-amber-200/80 bg-gradient-to-r from-amber-50/90 via-orange-100/90 to-rose-100/90 text-amber-950 shadow-[0_10px_34px_rgba(249,115,22,0.3)]",
    playBtn: "bg-orange-500 text-white hover:bg-orange-600 shadow-sm",
    iconBtn: "text-amber-900/80 hover:bg-orange-200/60 hover:text-amber-950",
    liveBadge: "bg-white/75 text-orange-800 border-amber-300/75",
    liveDot: "bg-orange-500",
    titleText: "text-amber-950",
    sliderAccent: "accent-orange-500",
  },
  TWILIGHT: {
    shell:
      "border-indigo-300/45 bg-indigo-950/75 text-indigo-50 shadow-[0_10px_36px_rgba(99,102,241,0.35)]",
    playBtn: "bg-indigo-400 text-slate-950 hover:bg-indigo-300 shadow-sm",
    iconBtn: "text-indigo-200 hover:bg-white/10 hover:text-white",
    liveBadge: "bg-indigo-900/80 text-indigo-200 border-indigo-300/30",
    liveDot: "bg-emerald-400",
    titleText: "text-indigo-50",
    sliderAccent: "accent-indigo-300",
  },
  NIGHTTIME: {
    shell:
      "border-amber-200/30 bg-slate-950/75 text-slate-50 shadow-[0_12px_38px_rgba(15,23,42,0.6)]",
    playBtn: "bg-amber-400 text-slate-950 hover:bg-amber-300 shadow-sm",
    iconBtn: "text-slate-300 hover:bg-white/10 hover:text-white",
    liveBadge: "bg-slate-900/90 text-amber-200 border-amber-200/25",
    liveDot: "bg-emerald-400",
    titleText: "text-amber-50",
    sliderAccent: "accent-amber-400",
  },
};

/**
 * Floating live-stream music player whose visual glass theme adapts to the
 * visitor's local day/night environment. Contains only Play/Pause, Mute/Unmute,
 * Volume slider, and the synchronized LIVE track readout.
 */
export function MusicControls({ music, environmentalState }: MusicControlsProps) {
  const theme = PLAYER_THEMES[environmentalState];

  return (
    <div
      className={`pointer-events-auto flex items-center gap-2 rounded-full border px-3 py-1.5 backdrop-blur-md transition-all duration-700 ${theme.shell}`}
      role="region"
      aria-label="Live Christmas Radio Controls"
    >
      <button
        type="button"
        onClick={music.togglePlay}
        aria-label={music.isPlaying ? "Pause live radio" : "Listen to live radio"}
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition focus-visible:outline-2 focus-visible:outline-amber-300 ${theme.playBtn}`}
      >
        {music.isPlaying ? (
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
          </svg>
        ) : (
          <svg className="h-3.5 w-3.5 translate-x-[1px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>

      {/* Live Radio Status Pill */}
      <span
        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${theme.liveBadge}`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${theme.liveDot} ${
            music.isPlaying ? "animate-pulse" : "opacity-60"
          }`}
          aria-hidden="true"
        />
        <span>Live</span>
      </span>

      <span
        className={`max-w-[130px] truncate text-xs font-semibold sm:max-w-[185px] ${theme.titleText}`}
        title={music.currentTrack.title}
      >
        {music.currentTrack.title}
      </span>

      <button
        type="button"
        onClick={music.toggleMute}
        aria-label={music.isMuted ? "Unmute music" : "Mute music"}
        className={`rounded-full p-1 transition focus-visible:outline-2 focus-visible:outline-amber-300 ${theme.iconBtn}`}
      >
        {music.isMuted || music.volume === 0 ? (
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M23 9l-6 6M17 9l6 6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" strokeLinecap="round" />
          </svg>
        )}
      </button>

      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={music.isMuted ? 0 : music.volume}
        onChange={(e) => music.setVolume(parseFloat(e.target.value))}
        aria-label="Music volume"
        className={`hidden h-1 w-16 cursor-pointer sm:block ${theme.sliderAccent}`}
      />
    </div>
  );
}

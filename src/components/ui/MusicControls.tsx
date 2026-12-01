"use client";

import { useState } from "react";
import type { UseMusicResult } from "@/hooks/useMusic";

export interface MusicControlsProps {
  music: UseMusicResult;
}

/**
 * Floating accessible audio controller: Play/Pause, Mute/Unmute,
 * Volume slider, Next/Previous track, and expandable track selector.
 */
export function MusicControls({ music }: MusicControlsProps) {
  const [playlistOpen, setPlaylistOpen] = useState(false);

  return (
    <div className="pointer-events-auto relative flex flex-col items-end gap-2">
      {playlistOpen ? (
        <div
          className="max-h-60 w-72 overflow-y-auto rounded-2xl border border-white/15 bg-slate-950/90 p-2 text-start text-xs text-slate-100 shadow-2xl backdrop-blur-md"
          role="listbox"
          aria-label="Select Christmas music track"
        >
          <div className="mb-1.5 flex items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
            <span>Tracks ({music.tracks.length})</span>
            <button
              type="button"
              onClick={() => setPlaylistOpen(false)}
              className="rounded px-1.5 py-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              Close
            </button>
          </div>
          {music.tracks.map((track, idx) => {
            const active = idx === music.trackIndex;
            return (
              <button
                key={track.id}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  music.selectTrack(idx);
                  setPlaylistOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-start transition ${
                  active
                    ? "bg-amber-400/20 font-semibold text-amber-200"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                <span className="truncate pe-2">{track.title}</span>
                {active ? <span className="text-[10px] text-amber-300">Playing</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-3 py-1.5 text-white shadow-lg backdrop-blur-md">
        <button
          type="button"
          onClick={music.prevTrack}
          aria-label="Previous track"
          className="rounded-full p-1 text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 6h2v12H6zm3.5 6 8.5 6V6z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={music.togglePlay}
          aria-label={music.isPlaying ? "Pause music" : "Play music"}
          className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-slate-950 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-amber-300"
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

        <button
          type="button"
          onClick={music.nextTrack}
          aria-label="Next track"
          className="rounded-full p-1 text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6z" />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => setPlaylistOpen((prev) => !prev)}
          aria-expanded={playlistOpen}
          className="max-w-[125px] truncate px-1.5 text-start text-[11px] font-medium text-amber-100 transition hover:text-amber-300 sm:max-w-[165px]"
          title={music.currentTrack.title}
        >
          {music.currentTrack.title}
        </button>

        <button
          type="button"
          onClick={music.toggleMute}
          aria-label={music.isMuted ? "Unmute music" : "Mute music"}
          className="rounded-full p-1 text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-300"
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
          className="hidden h-1 w-16 cursor-pointer accent-amber-400 sm:block"
        />
      </div>
    </div>
  );
}

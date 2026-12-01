"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AMBIENT_TRACKS,
  CELEBRATION_TRACKS,
  getLiveStreamPosition,
  type AudioTrackItem,
} from "@/lib/constants/audioTracks";

export interface UseMusicResult {
  currentTrack: AudioTrackItem;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  unlockAndPlay: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (value: number) => void;
}

/**
 * Global synchronized live-stream Christmas music hook.
 * Every visitor hears the exact same track & timestamp based on server-calibrated UTC.
 * Pausing or muting never pauses the underlying global stream: resuming always
 * snaps right back to the live broadcast position.
 */
export function useMusic(
  isCelebration = false,
  serverTimeMs: number | null = null
): UseMusicResult {
  const tracks = useMemo(
    () => (isCelebration ? CELEBRATION_TRACKS : AMBIENT_TRACKS),
    [isCelebration]
  );

  const clockOffsetRef = useRef(0);
  useEffect(() => {
    if (serverTimeMs !== null) {
      clockOffsetRef.current = serverTimeMs - Date.now();
    }
  }, [serverTimeMs]);

  const getCalibratedNow = useCallback(
    () => Date.now() + clockOffsetRef.current,
    []
  );

  const [currentTrack, setCurrentTrack] = useState<AudioTrackItem>(() =>
    getLiveStreamPosition(tracks, Date.now()).track
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.55);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const unlockedRef = useRef(false);
  const pendingSeekSecRef = useRef<number | null>(null);

  const getOrCreateAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "metadata";
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  /**
   * Aligns the HTMLAudioElement with the global UTC live stream position.
   * When `shouldPlay` is true, invokes `audio.play()` synchronously for iOS Safari.
   */
  const syncToLiveStream = useCallback(
    (shouldPlay: boolean) => {
      const live = getLiveStreamPosition(tracks, getCalibratedNow());
      setCurrentTrack(live.track);

      const audio = getOrCreateAudio();
      const targetHref = new URL(live.track.src, window.location.origin).href;
      const trackChanged = audio.src !== targetHref;

      audio.volume = volume;
      audio.muted = isMuted;

      if (trackChanged) {
        pendingSeekSecRef.current = live.offsetSec;
        audio.src = live.track.src;
      } else if (audio.readyState >= 1) {
        if (Math.abs(audio.currentTime - live.offsetSec) > 1.2) {
          audio.currentTime = live.offsetSec;
        }
        pendingSeekSecRef.current = null;
      } else {
        pendingSeekSecRef.current = live.offsetSec;
      }

      if (shouldPlay) {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise.then(
            () => {
              // Ensure seek lands cleanly once playback starts on mobile Safari
              const fresh = getLiveStreamPosition(tracks, getCalibratedNow());
              if (
                audio.readyState >= 1 &&
                Math.abs(audio.currentTime - fresh.offsetSec) > 1.8
              ) {
                audio.currentTime = fresh.offsetSec;
              }
              setIsPlaying(true);
            },
            () => setIsPlaying(false)
          );
        } else {
          setIsPlaying(true);
        }
      }
    },
    [getCalibratedNow, getOrCreateAudio, isMuted, tracks, volume]
  );

  // Preload current live track metadata immediately & keep HUD track title live even when paused/muted
  useEffect(() => {
    syncToLiveStream(false);
    const id = window.setInterval(() => {
      const live = getLiveStreamPosition(tracks, getCalibratedNow());
      setCurrentTrack((prev) => (prev.id === live.track.id ? prev : live.track));

      // Keep active listener aligned if tab sleep or buffer drift moved them off the live stream
      const audio = audioRef.current;
      if (
        audio &&
        unlockedRef.current &&
        !userPausedRef.current &&
        !audio.paused &&
        audio.readyState >= 1
      ) {
        const targetHref = new URL(live.track.src, window.location.origin).href;
        if (audio.src !== targetHref || Math.abs(audio.currentTime - live.offsetSec) > 4) {
          syncToLiveStream(true);
        }
      }
    }, 2000);

    return () => window.clearInterval(id);
  }, [getCalibratedNow, syncToLiveStream, tracks]);

  // Apply volume & mute changes smoothly without disturbing stream position
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  // Handle metadata load seeking, track ending -> live next track, and tab re-sync
  useEffect(() => {
    const audio = getOrCreateAudio();

    const handleLoadedMetadata = () => {
      const live = getLiveStreamPosition(tracks, getCalibratedNow());
      const seekTo = pendingSeekSecRef.current ?? live.offsetSec;
      pendingSeekSecRef.current = null;
      if (Number.isFinite(seekTo) && seekTo > 0 && seekTo < audio.duration) {
        audio.currentTime = seekTo;
      }
    };

    const handleEnded = () => {
      if (!userPausedRef.current) {
        syncToLiveStream(true);
      } else {
        setIsPlaying(false);
      }
    };

    const handlePause = () => {
      if (!audio.ended) {
        setIsPlaying(false);
      }
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handleVisibility = () => {
      if (!document.hidden && unlockedRef.current && !userPausedRef.current) {
        syncToLiveStream(true);
      }
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [getCalibratedNow, getOrCreateAudio, syncToLiveStream, tracks]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  /** Synchronous iOS/Safari unlock inside "Enter the Wonderland" click handler. */
  const unlockAndPlay = useCallback(() => {
    unlockedRef.current = true;
    userPausedRef.current = false;
    syncToLiveStream(true);
  }, [syncToLiveStream]);

  const togglePlay = useCallback(() => {
    const audio = getOrCreateAudio();
    if (isPlaying) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      unlockedRef.current = true;
      userPausedRef.current = false;
      // Re-join the live global radio stream at the current UTC position
      syncToLiveStream(true);
    }
  }, [getOrCreateAudio, isPlaying, syncToLiveStream]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const setVolume = useCallback(
    (value: number) => {
      const clamped = Math.max(0, Math.min(1, value));
      setVolumeState(clamped);
      if (clamped > 0 && isMuted) {
        setIsMuted(false);
      }
    },
    [isMuted]
  );

  return {
    currentTrack,
    isPlaying,
    isMuted,
    volume,
    unlockAndPlay,
    togglePlay,
    toggleMute,
    setVolume,
  };
}

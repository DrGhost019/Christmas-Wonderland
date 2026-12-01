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
 * Downloads tracks into seekable Blob URLs so seeking to any live UTC second
 * works instantaneously even when static hosting returns HTTP 200 without 206 ranges.
 * Never restarts playback in a loop while buffering or playing.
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
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const inFlightRef = useRef<Map<string, Promise<string>>>(new Map());
  const loadedTrackIdRef = useRef<string | null>(null);
  const volumeRef = useRef(volume);
  const mutedRef = useRef(isMuted);

  volumeRef.current = volume;
  mutedRef.current = isMuted;

  const getOrCreateAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "auto";
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  /** Fetches an MP3 once and caches a fully seekable local Blob URL. */
  const resolveSeekableSrc = useCallback(async (track: AudioTrackItem): Promise<string> => {
    const cached = blobCacheRef.current.get(track.id);
    if (cached) return cached;

    const existing = inFlightRef.current.get(track.id);
    if (existing) return existing;

    const promise = fetch(track.src)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        blobCacheRef.current.set(track.id, objectUrl);
        return objectUrl;
      })
      .catch(() => track.src)
      .finally(() => {
        inFlightRef.current.delete(track.id);
      });

    inFlightRef.current.set(track.id, promise);
    return promise;
  }, []);

  /**
   * Loads the current live UTC track and seeks cleanly to the live broadcast second.
   * When `playNow` is true, starts playback immediately on ready/loadedmetadata.
   */
  const tuneToLiveStream = useCallback(
    async (playNow: boolean) => {
      const live = getLiveStreamPosition(tracks, getCalibratedNow());
      setCurrentTrack(live.track);

      const audio = getOrCreateAudio();
      audio.volume = volumeRef.current;
      audio.muted = mutedRef.current;

      const resolvedSrc = await resolveSeekableSrc(live.track);
      // Recompute fresh live offset right after download completes
      const freshLive = getLiveStreamPosition(tracks, getCalibratedNow());
      setCurrentTrack(freshLive.track);

      // If track rolled over while fetching, load the new live track
      const finalTrack = freshLive.track;
      const finalSrc =
        finalTrack.id === live.track.id
          ? resolvedSrc
          : await resolveSeekableSrc(finalTrack);

      const targetLive = getLiveStreamPosition(tracks, getCalibratedNow());
      const needNewSrc = loadedTrackIdRef.current !== finalTrack.id || audio.src !== finalSrc;

      if (needNewSrc) {
        loadedTrackIdRef.current = finalTrack.id;
        await new Promise<void>((resolve) => {
          const onLoaded = () => {
            audio.removeEventListener("loadedmetadata", onLoaded);
            resolve();
          };
          audio.addEventListener("loadedmetadata", onLoaded);
          audio.src = finalSrc;
          audio.load();
        });
      }

      const seekTarget = Math.min(
        Math.max(0, targetLive.offsetSec),
        Math.max(0, (audio.duration || targetLive.track.durationSec) - 0.5)
      );

      if (Number.isFinite(seekTarget) && audio.readyState >= 1) {
        audio.currentTime = seekTarget;
      }

      if (playNow && !userPausedRef.current) {
        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    },
    [getCalibratedNow, getOrCreateAudio, resolveSeekableSrc, tracks]
  );

  // Preload current live track & next track quietly while on EnterScreen
  useEffect(() => {
    const live = getLiveStreamPosition(tracks, getCalibratedNow());
    setCurrentTrack(live.track);
    void resolveSeekableSrc(live.track);

    const nextIdx = (live.trackIndex + 1) % tracks.length;
    void resolveSeekableSrc(tracks[nextIdx]);

    const id = window.setInterval(() => {
      const current = getLiveStreamPosition(tracks, getCalibratedNow());
      setCurrentTrack((prev) => (prev.id === current.track.id ? prev : current.track));
      // Prefetch upcoming track 25s before current finishes
      if (current.remainingSec < 25) {
        const upcoming = tracks[(current.trackIndex + 1) % tracks.length];
        void resolveSeekableSrc(upcoming);
      }
    }, 3000);

    return () => window.clearInterval(id);
  }, [getCalibratedNow, resolveSeekableSrc, tracks]);

  // Apply volume & mute changes smoothly without touching playback position
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  // Handle track ending -> transition smoothly to next live track, and tab visibility return
  useEffect(() => {
    const audio = getOrCreateAudio();

    const handleEnded = () => {
      if (!userPausedRef.current && unlockedRef.current) {
        void tuneToLiveStream(true);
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
        const live = getLiveStreamPosition(tracks, getCalibratedNow());
        const drift = Math.abs(audio.currentTime - live.offsetSec);
        if (loadedTrackIdRef.current !== live.track.id || drift > 8) {
          void tuneToLiveStream(true);
        }
      }
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [getCalibratedNow, getOrCreateAudio, tracks, tuneToLiveStream]);

  useEffect(() => {
    const cache = blobCacheRef.current;
    return () => {
      audioRef.current?.pause();
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, []);

  /**
   * Synchronous iOS/Safari audio unlock inside "Enter the Wonderland" click handler,
   * followed immediately by live Blob seeking & uninterrupted playback.
   */
  const unlockAndPlay = useCallback(() => {
    unlockedRef.current = true;
    userPausedRef.current = false;

    const audio = getOrCreateAudio();
    const live = getLiveStreamPosition(tracks, getCalibratedNow());
    const cached = blobCacheRef.current.get(live.track.id);

    if (cached && audio.src === cached && audio.readyState >= 1) {
      audio.currentTime = Math.min(live.offsetSec, Math.max(0, (audio.duration || live.track.durationSec) - 0.5));
      audio.volume = volumeRef.current;
      audio.muted = mutedRef.current;
      void audio.play().then(
        () => setIsPlaying(true),
        () => setIsPlaying(false)
      );
      return;
    }

    // Unlock audio context synchronously on iOS Safari before async Blob resolve if needed
    if (!audio.src) {
      audio.src = cached ?? live.track.src;
      loadedTrackIdRef.current = cached ? live.track.id : null;
    }
    audio.volume = volumeRef.current;
    audio.muted = mutedRef.current;
    const unlockPromise = audio.play();
    if (unlockPromise && typeof unlockPromise.catch === "function") {
      unlockPromise.catch(() => {});
    }

    void tuneToLiveStream(true);
  }, [getCalibratedNow, getOrCreateAudio, tracks, tuneToLiveStream]);

  const togglePlay = useCallback(() => {
    const audio = getOrCreateAudio();
    if (isPlaying) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      unlockedRef.current = true;
      userPausedRef.current = false;
      void tuneToLiveStream(true);
    }
  }, [getOrCreateAudio, isPlaying, tuneToLiveStream]);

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

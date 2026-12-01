"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AMBIENT_TRACKS,
  CELEBRATION_TRACKS,
  LIVE_STREAM_EPOCH_MS,
  getLiveStreamPosition,
  type AudioTrackItem,
} from "@/lib/constants/audioTracks";
import { EVENT_SCHEDULE_UTC } from "@/lib/constants/eventSchedule";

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
 * Global synchronized live-stream Christmas music hook:
 * - Plays ambient tracks before Dec 25 and after Dec 26 (through site closing).
 * - Automatically cuts off ambient playback at exact 2026-12-25 00:00 UTC and
 *   streams celebration tracks for exactly 24 hours, returning to ambient at
 *   2026-12-26 00:00 UTC.
 * - Attempts immediate autoplay on entry and unlocks synchronously on user click.
 */
export function useMusic(
  isCelebration = false,
  serverTimeMs: number | null = null
): UseMusicResult {
  const tracks = useMemo(
    () => (isCelebration ? CELEBRATION_TRACKS : AMBIENT_TRACKS),
    [isCelebration]
  );
  const streamEpochMs = isCelebration
    ? EVENT_SCHEDULE_UTC.CELEBRATION_START
    : LIVE_STREAM_EPOCH_MS;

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
    getLiveStreamPosition(tracks, Date.now(), streamEpochMs).track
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
  const prevCelebrationRef = useRef(isCelebration);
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
   * Loads the active live track as a seekable Blob, seeks cleanly to the live UTC
   * second, and starts playback if `playNow` is true and visitor didn't pause.
   */
  const tuneToLiveStream = useCallback(
    async (playNow: boolean) => {
      const live = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
      setCurrentTrack(live.track);

      const audio = getOrCreateAudio();
      audio.volume = volumeRef.current;
      audio.muted = mutedRef.current;

      const resolvedSrc = await resolveSeekableSrc(live.track);
      const freshLive = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
      setCurrentTrack(freshLive.track);

      const finalTrack = freshLive.track;
      const finalSrc =
        finalTrack.id === live.track.id
          ? resolvedSrc
          : await resolveSeekableSrc(finalTrack);

      const targetLive = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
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
    [getCalibratedNow, getOrCreateAudio, resolveSeekableSrc, streamEpochMs, tracks]
  );

  // Immediately cut over whenever Dec 25 celebration starts OR ends 24 hours later on Dec 26
  useEffect(() => {
    const modeChanged = prevCelebrationRef.current !== isCelebration;
    prevCelebrationRef.current = isCelebration;

    if (modeChanged) {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
      }
      loadedTrackIdRef.current = null;
      const live = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
      setCurrentTrack(live.track);

      if (unlockedRef.current && !userPausedRef.current) {
        void tuneToLiveStream(true);
      } else {
        void resolveSeekableSrc(live.track);
      }
    }
  }, [
    getCalibratedNow,
    isCelebration,
    resolveSeekableSrc,
    streamEpochMs,
    tracks,
    tuneToLiveStream,
  ]);

  // Preload active live track immediately on mount and attempt autoplay if browser permits
  useEffect(() => {
    const live = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
    setCurrentTrack(live.track);

    void resolveSeekableSrc(live.track).then(() => {
      // If browser permits unprompted autoplay, begin live stream immediately on site arrival
      if (!unlockedRef.current && !userPausedRef.current) {
        void tuneToLiveStream(true).then(() => {
          if (audioRef.current && !audioRef.current.paused) {
            unlockedRef.current = true;
          }
        });
      }
    });

    const nextIdx = (live.trackIndex + 1) % tracks.length;
    void resolveSeekableSrc(tracks[nextIdx]);

    const id = window.setInterval(() => {
      const current = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
      setCurrentTrack((prev) => (prev.id === current.track.id ? prev : current.track));
      if (current.remainingSec < 25) {
        const upcoming = tracks[(current.trackIndex + 1) % tracks.length];
        void resolveSeekableSrc(upcoming);
      }
    }, 3000);

    return () => window.clearInterval(id);
  }, [getCalibratedNow, resolveSeekableSrc, streamEpochMs, tracks, tuneToLiveStream]);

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
        const live = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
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
  }, [getCalibratedNow, getOrCreateAudio, streamEpochMs, tracks, tuneToLiveStream]);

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
   * starting audio immediately and syncing cleanly to the live stream second.
   */
  const unlockAndPlay = useCallback(() => {
    unlockedRef.current = true;
    userPausedRef.current = false;

    const audio = getOrCreateAudio();
    const live = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
    const cached = blobCacheRef.current.get(live.track.id);

    audio.volume = volumeRef.current;
    audio.muted = mutedRef.current;

    if (cached) {
      const startCached = () => {
        const fresh = getLiveStreamPosition(tracks, getCalibratedNow(), streamEpochMs);
        const target = Math.min(
          fresh.offsetSec,
          Math.max(0, (audio.duration || fresh.track.durationSec) - 0.5)
        );
        if (Number.isFinite(target) && audio.readyState >= 1) {
          audio.currentTime = target;
        }
        void audio.play().then(
          () => setIsPlaying(true),
          () => setIsPlaying(false)
        );
      };

      if (loadedTrackIdRef.current === live.track.id && audio.src === cached && audio.readyState >= 1) {
        startCached();
        return;
      }

      loadedTrackIdRef.current = live.track.id;
      audio.src = cached;
      audio.addEventListener("loadedmetadata", startCached, { once: true });
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise.then(
          () => setIsPlaying(true),
          () => {}
        );
      }
      return;
    }

    // Immediate audible start while Blob downloads in background for exact seeking
    if (!audio.src) {
      audio.src = live.track.src;
      loadedTrackIdRef.current = null;
    }
    const unlockPromise = audio.play();
    if (unlockPromise && typeof unlockPromise.then === "function") {
      unlockPromise.then(
        () => setIsPlaying(true),
        () => {}
      );
    }

    void tuneToLiveStream(true);
  }, [getCalibratedNow, getOrCreateAudio, streamEpochMs, tracks, tuneToLiveStream]);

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

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AMBIENT_TRACKS,
  CELEBRATION_TRACKS,
  type AudioTrackItem,
} from "@/lib/constants/audioTracks";

export interface UseMusicResult {
  tracks: AudioTrackItem[];
  currentTrack: AudioTrackItem;
  trackIndex: number;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  unlockAndPlay: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (value: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  selectTrack: (index: number) => void;
}

/**
 * Manages Christmas Wonderland background music with synchronous iOS/Safari
 * audio unlock on user entry and strict respect for intentional user pause.
 */
export function useMusic(isCelebration = false): UseMusicResult {
  const tracks = useMemo(
    () => (isCelebration ? CELEBRATION_TRACKS : AMBIENT_TRACKS),
    [isCelebration]
  );

  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.55);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const unlockedRef = useRef(false);

  const safeIndex = trackIndex % tracks.length;
  const currentTrack = tracks[safeIndex];

  // Reset track index cleanly when switching between ambient & celebration playlists
  useEffect(() => {
    setTrackIndex(0);
  }, [isCelebration]);

  const getOrCreateAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = "none";
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  // Keep volume & mute synchronized on the audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = isMuted;
  }, [volume, isMuted]);

  // Load new track src whenever currentTrack changes
  useEffect(() => {
    const audio = getOrCreateAudio();
    const absoluteTarget = new URL(currentTrack.src, window.location.origin).href;
    if (audio.src !== absoluteTarget) {
      audio.src = currentTrack.src;
      audio.volume = volume;
      audio.muted = isMuted;
      if (unlockedRef.current && !userPausedRef.current) {
        void audio.play().then(
          () => setIsPlaying(true),
          () => setIsPlaying(false)
        );
      }
    }
  }, [currentTrack.src, getOrCreateAudio, isMuted, volume]);

  // Auto-advance to the next track when a song ends (unless paused by visitor)
  useEffect(() => {
    const audio = getOrCreateAudio();
    const handleEnded = () => {
      if (!userPausedRef.current) {
        setTrackIndex((prev) => (prev + 1) % tracks.length);
      } else {
        setIsPlaying(false);
      }
    };
    const handlePause = () => {
      if (audio.ended) return;
      setIsPlaying(false);
    };
    const handlePlay = () => {
      setIsPlaying(true);
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
    };
  }, [getOrCreateAudio, tracks.length]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  /**
   * Must be invoked synchronously inside the "Enter the Wonderland" click handler
   * so iOS Safari and mobile browsers allow audio playback without blocking.
   */
  const unlockAndPlay = useCallback(() => {
    unlockedRef.current = true;
    userPausedRef.current = false;
    const audio = getOrCreateAudio();
    const targetHref = new URL(currentTrack.src, window.location.origin).href;
    if (audio.src !== targetHref) {
      audio.src = currentTrack.src;
    }
    audio.volume = volume;
    audio.muted = isMuted;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(
        () => setIsPlaying(true),
        () => setIsPlaying(false)
      );
    } else {
      setIsPlaying(true);
    }
  }, [currentTrack.src, getOrCreateAudio, isMuted, volume]);

  const togglePlay = useCallback(() => {
    const audio = getOrCreateAudio();
    if (isPlaying) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      unlockedRef.current = true;
      userPausedRef.current = false;
      const targetHref = new URL(currentTrack.src, window.location.origin).href;
      if (audio.src !== targetHref) {
        audio.src = currentTrack.src;
      }
      audio.volume = volume;
      audio.muted = isMuted;
      void audio.play().then(
        () => setIsPlaying(true),
        () => setIsPlaying(false)
      );
    }
  }, [currentTrack.src, getOrCreateAudio, isMuted, isPlaying, volume]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolumeState(clamped);
    if (clamped > 0 && isMuted) {
      setIsMuted(false);
    }
  }, [isMuted]);

  const nextTrack = useCallback(() => {
    setTrackIndex((prev) => (prev + 1) % tracks.length);
  }, [tracks.length]);

  const prevTrack = useCallback(() => {
    setTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
  }, [tracks.length]);

  const selectTrack = useCallback(
    (index: number) => {
      const normalized = ((index % tracks.length) + tracks.length) % tracks.length;
      unlockedRef.current = true;
      userPausedRef.current = false;
      setTrackIndex(normalized);
      const audio = getOrCreateAudio();
      audio.src = tracks[normalized].src;
      audio.volume = volume;
      audio.muted = isMuted;
      void audio.play().then(
        () => setIsPlaying(true),
        () => setIsPlaying(false)
      );
    },
    [getOrCreateAudio, isMuted, tracks, volume]
  );

  return {
    tracks,
    currentTrack,
    trackIndex: safeIndex,
    isPlaying,
    isMuted,
    volume,
    unlockAndPlay,
    togglePlay,
    toggleMute,
    setVolume,
    nextTrack,
    prevTrack,
    selectTrack,
  };
}

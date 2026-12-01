export interface AudioTrackItem {
  id: string;
  title: string;
  src: string;
  durationSec: number;
  category: "ambient" | "celebration";
}

function encodeAudioPath(folder: "ambient" | "celebration", filename: string): string {
  return `/audio/${folder}/${encodeURIComponent(filename)}`;
}

function titleFromFilename(filename: string): string {
  return filename.replace(/\.mp3$/i, "");
}

const AMBIENT_TRACK_DEFS: ReadonlyArray<{ file: string; durationSec: number }> = [
  { file: "Cozy Christmas Evening.mp3", durationSec: 167.23 },
  { file: "Christmas by the Fireplace.mp3", durationSec: 193.2 },
  { file: "Christmas in a Snowy Village.mp3", durationSec: 153.19 },
  { file: "Under the Northern Lights.mp3", durationSec: 219.65 },
  { file: "Dancing Snowflakes.mp3", durationSec: 148.01 },
  { file: "A Little Christmas Happiness.mp3", durationSec: 145.8 },
  { file: "The Magic of December.mp3", durationSec: 218.04 },
  { file: "December Memories.mp3", durationSec: 208.56 },
  { file: "Christmas Jazz Café.mp3", durationSec: 203.59 },
  { file: "Christmas Lo-Fi.mp3", durationSec: 169.63 },
  { file: "Christmas at Midnight.mp3", durationSec: 204.05 },
  { file: "Frozen Dreams.mp3", durationSec: 235.99 },
  { file: "Christmas Night Drive.mp3", durationSec: 208.03 },
  { file: "Christmas Toy Workshop.mp3", durationSec: 117.36 },
  { file: "Winter Waltz.mp3", durationSec: 149.81 },
  { file: "Snowfall in Paris.mp3", durationSec: 203.35 },
  { file: "Vintage Christmas Memories.mp3", durationSec: 172.32 },
  { file: "One Hour Before Midnight.mp3", durationSec: 220.01 },
  { file: "The Last Evening of December.mp3", durationSec: 213.19 },
  { file: "Jingle Bells — Classic Christmas Orchestra.mp3", durationSec: 183.6 },
  { file: "We Wish You a Merry Christmas — Cozy Christmas Edition.mp3", durationSec: 152.04 },
  { file: "Christmas Celebration.mp3", durationSec: 173.71 },
];

const CELEBRATION_TRACK_DEFS: ReadonlyArray<{ file: string; durationSec: number }> = [
  { file: "Deck the Halls — Winter Wonderland Edition.mp3", durationSec: 133.32 },
  { file: "Midnight Fireworks.mp3", durationSec: 159.0 },
  { file: "Midnight in a Magical Kingdom.mp3", durationSec: 188.81 },
  { file: "Golden Midnight.mp3", durationSec: 190.01 },
  { file: "A Brand New Beginning.mp3", durationSec: 204.84 },
  { file: "Auld Lang Syne — New Year's Eve Celebration.mp3", durationSec: 188.4 },
  { file: "Dancing Into 2027.mp3", durationSec: 169.39 },
  { file: "New Year, New Dreams.mp3", durationSec: 216.0 },
  { file: "A Thousand New Possibilities.mp3", durationSec: 193.01 },
  { file: "Hello, 2027.mp3", durationSec: 173.81 },
  { file: "The First Sunrise of 2027.mp3", durationSec: 209.71 },
  { file: "Welcome to 2027.mp3", durationSec: 189.05 },
];

export const AMBIENT_TRACKS: AudioTrackItem[] = AMBIENT_TRACK_DEFS.map((t, idx) => ({
  id: `ambient-${idx + 1}`,
  title: titleFromFilename(t.file),
  src: encodeAudioPath("ambient", t.file),
  durationSec: t.durationSec,
  category: "ambient",
}));

export const CELEBRATION_TRACKS: AudioTrackItem[] = CELEBRATION_TRACK_DEFS.map((t, idx) => ({
  id: `celebration-${idx + 1}`,
  title: titleFromFilename(t.file),
  src: encodeAudioPath("celebration", t.file),
  durationSec: t.durationSec,
  category: "celebration",
}));

/** Fixed UTC anchor so every visitor worldwide tunes into the exact same live radio moment. */
export const LIVE_STREAM_EPOCH_MS = Date.UTC(2026, 11, 1, 0, 0, 0, 0);

export interface LiveStreamPosition {
  track: AudioTrackItem;
  trackIndex: number;
  offsetSec: number;
  remainingSec: number;
}

/**
 * Computes which track and exact playback second is currently airing
 * on the global synchronized Christmas radio loop at `nowUtcMs`.
 */
export function getLiveStreamPosition(
  tracks: AudioTrackItem[],
  nowUtcMs: number,
  epochMs: number = LIVE_STREAM_EPOCH_MS
): LiveStreamPosition {
  const totalDuration = tracks.reduce((sum, t) => sum + t.durationSec, 0);
  const rawElapsedSec = (nowUtcMs - epochMs) / 1000;
  const loopCursor =
    ((rawElapsedSec % totalDuration) + totalDuration) % totalDuration;

  let acc = 0;
  for (let i = 0; i < tracks.length; i++) {
    const track = tracks[i];
    if (loopCursor < acc + track.durationSec || i === tracks.length - 1) {
      const offsetSec = Math.max(0, Math.min(track.durationSec - 0.5, loopCursor - acc));
      return {
        track,
        trackIndex: i,
        offsetSec,
        remainingSec: Math.max(0.5, track.durationSec - offsetSec),
      };
    }
    acc += track.durationSec;
  }

  const fallback = tracks[0];
  return {
    track: fallback,
    trackIndex: 0,
    offsetSec: 0,
    remainingSec: fallback.durationSec,
  };
}

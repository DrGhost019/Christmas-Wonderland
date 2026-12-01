export interface AudioTrackItem {
  id: string;
  title: string;
  src: string;
  category: "ambient" | "celebration";
}

function encodeAudioPath(folder: "ambient" | "celebration", filename: string): string {
  return `/audio/${folder}/${encodeURIComponent(filename)}`;
}

const AMBIENT_FILENAMES = [
  "Cozy Christmas Evening.mp3",
  "Christmas by the Fireplace.mp3",
  "Christmas in a Snowy Village.mp3",
  "Under the Northern Lights.mp3",
  "Dancing Snowflakes.mp3",
  "A Little Christmas Happiness.mp3",
  "The Magic of December.mp3",
  "December Memories.mp3",
  "Christmas Jazz Café.mp3",
  "Christmas Lo-Fi.mp3",
  "Christmas at Midnight.mp3",
  "Frozen Dreams.mp3",
  "Christmas Night Drive.mp3",
  "Christmas Toy Workshop.mp3",
  "Winter Waltz.mp3",
  "Snowfall in Paris.mp3",
  "Vintage Christmas Memories.mp3",
  "One Hour Before Midnight.mp3",
  "The Last Evening of December.mp3",
  "Jingle Bells — Classic Christmas Orchestra.mp3",
  "We Wish You a Merry Christmas — Cozy Christmas Edition.mp3",
  "Christmas Celebration.mp3",
] as const;

const CELEBRATION_FILENAMES = [
  "Deck the Halls — Winter Wonderland Edition.mp3",
  "Midnight Fireworks.mp3",
  "Midnight in a Magical Kingdom.mp3",
  "Golden Midnight.mp3",
  "A Brand New Beginning.mp3",
  "Auld Lang Syne — New Year's Eve Celebration.mp3",
  "Dancing Into 2027.mp3",
  "New Year, New Dreams.mp3",
  "A Thousand New Possibilities.mp3",
  "Hello, 2027.mp3",
  "The First Sunrise of 2027.mp3",
  "Welcome to 2027.mp3",
] as const;

function titleFromFilename(filename: string): string {
  return filename.replace(/\.mp3$/i, "");
}

export const AMBIENT_TRACKS: AudioTrackItem[] = AMBIENT_FILENAMES.map((file, idx) => ({
  id: `ambient-${idx + 1}`,
  title: titleFromFilename(file),
  src: encodeAudioPath("ambient", file),
  category: "ambient",
}));

export const CELEBRATION_TRACKS: AudioTrackItem[] = CELEBRATION_FILENAMES.map((file, idx) => ({
  id: `celebration-${idx + 1}`,
  title: titleFromFilename(file),
  src: encodeAudioPath("celebration", file),
  category: "celebration",
}));

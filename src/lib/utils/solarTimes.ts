import type { LocalEnvironmentalState } from "@/types/world";

export interface SolarScheduleMinutes {
  sunriseMinute: number;
  sunsetMinute: number;
  source: "geolocation" | "local-clock";
}

export interface DayNightPalette {
  skyTop: number;
  skyMid: number;
  skyBottom: number;
  worldTint: [number, number, number];
  worldBrightness: number;
  lightIntensity: number;
  sunOpacity: number;
  moonOpacity: number;
  starOpacity: number;
  cloudOpacity: number;
  cloudTint: number;
}

export interface DayNightEvaluation {
  state: LocalEnvironmentalState;
  sunProgress: number;
  moonProgress: number;
  palette: DayNightPalette;
  solar: SolarScheduleMinutes;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Calculates local sunrise and sunset in minutes-from-local-midnight
 * using NOAA solar equations for the given latitude/longitude and local Date.
 */
export function calculateLocalSolarMinutes(
  date: Date,
  latitude: number,
  longitude: number
): SolarScheduleMinutes {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / 86_400_000);
  const tzOffsetHours = -date.getTimezoneOffset() / 60;

  // Fractional year (radians)
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (date.getHours() - 12) / 24);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = latitude * DEG_TO_RAD;
  const zenithRad = 90.833 * DEG_TO_RAD;
  const cosHa =
    Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(decl)) -
    Math.tan(latRad) * Math.tan(decl);

  // Clamp for extreme polar latitudes so winter wonderland always remains navigable
  const clampedCosHa = Math.max(-0.98, Math.min(0.98, cosHa));
  const haDeg = Math.acos(clampedCosHa) * RAD_TO_DEG;

  const sunriseMinute = 720 - 4 * (longitude + haDeg) - eqTime + tzOffsetHours * 60;
  const sunsetMinute = 720 - 4 * (longitude - haDeg) - eqTime + tzOffsetHours * 60;

  return {
    sunriseMinute: Math.max(180, Math.min(660, sunriseMinute)),
    sunsetMinute: Math.max(840, Math.min(1320, sunsetMinute)),
    source: "geolocation",
  };
}

/** Fallback local-time solar schedule when geolocation is unavailable or declined. */
export const DEFAULT_SOLAR_SCHEDULE: SolarScheduleMinutes = {
  sunriseMinute: 7 * 60, // 07:00 local
  sunsetMinute: 17 * 60 + 15, // 17:15 local
  source: "local-clock",
};

const STATE_PALETTES: Record<LocalEnvironmentalState, DayNightPalette> = {
  DAYTIME: {
    skyTop: 0x7cb9e8,
    skyMid: 0xb6dbf7,
    skyBottom: 0xdff0fc,
    worldTint: [1.0, 1.0, 1.0],
    worldBrightness: 1.0,
    lightIntensity: 0.25,
    sunOpacity: 1.0,
    moonOpacity: 0.0,
    starOpacity: 0.0,
    cloudOpacity: 0.9,
    cloudTint: 0xffffff,
  },
  SUNSET: {
    skyTop: 0x4b3b75,
    skyMid: 0xd96b52,
    skyBottom: 0xf7b267,
    worldTint: [1.08, 0.87, 0.78],
    worldBrightness: 0.92,
    lightIntensity: 0.72,
    sunOpacity: 0.85,
    moonOpacity: 0.12,
    starOpacity: 0.15,
    cloudOpacity: 0.78,
    cloudTint: 0xffcfa3,
  },
  TWILIGHT: {
    skyTop: 0x172047,
    skyMid: 0x3b336e,
    skyBottom: 0x6f4b82,
    worldTint: [0.76, 0.78, 0.98],
    worldBrightness: 0.74,
    lightIntensity: 0.92,
    sunOpacity: 0.0,
    moonOpacity: 0.75,
    starOpacity: 0.65,
    cloudOpacity: 0.55,
    cloudTint: 0x9aa4cf,
  },
  NIGHTTIME: {
    skyTop: 0x050b1a,
    skyMid: 0x0c1b3a,
    skyBottom: 0x19315c,
    worldTint: [0.64, 0.73, 0.96],
    worldBrightness: 0.58,
    lightIntensity: 1.0,
    sunOpacity: 0.0,
    moonOpacity: 1.0,
    starOpacity: 1.0,
    cloudOpacity: 0.45,
    cloudTint: 0x4b689c,
  },
};

export function lerpNumber(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpColor(hexA: number, hexB: number, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const ar = (hexA >> 16) & 0xff;
  const ag = (hexA >> 8) & 0xff;
  const ab = hexA & 0xff;

  const br = (hexB >> 16) & 0xff;
  const bg = (hexB >> 8) & 0xff;
  const bb = hexB & 0xff;

  const r = Math.round(lerpNumber(ar, br, clamped));
  const g = Math.round(lerpNumber(ag, bg, clamped));
  const b = Math.round(lerpNumber(ab, bb, clamped));

  return (r << 16) | (g << 8) | b;
}

export function interpolatePalette(
  from: DayNightPalette,
  to: DayNightPalette,
  t: number
): DayNightPalette {
  const k = Math.max(0, Math.min(1, t));
  return {
    skyTop: lerpColor(from.skyTop, to.skyTop, k),
    skyMid: lerpColor(from.skyMid, to.skyMid, k),
    skyBottom: lerpColor(from.skyBottom, to.skyBottom, k),
    worldTint: [
      lerpNumber(from.worldTint[0], to.worldTint[0], k),
      lerpNumber(from.worldTint[1], to.worldTint[1], k),
      lerpNumber(from.worldTint[2], to.worldTint[2], k),
    ],
    worldBrightness: lerpNumber(from.worldBrightness, to.worldBrightness, k),
    lightIntensity: lerpNumber(from.lightIntensity, to.lightIntensity, k),
    sunOpacity: lerpNumber(from.sunOpacity, to.sunOpacity, k),
    moonOpacity: lerpNumber(from.moonOpacity, to.moonOpacity, k),
    starOpacity: lerpNumber(from.starOpacity, to.starOpacity, k),
    cloudOpacity: lerpNumber(from.cloudOpacity, to.cloudOpacity, k),
    cloudTint: lerpColor(from.cloudTint, to.cloudTint, k),
  };
}

export function getPaletteForState(state: LocalEnvironmentalState): DayNightPalette {
  return STATE_PALETTES[state];
}

/**
 * Evaluates current environmental state and smoothly interpolated visual palette
 * from the visitor's local time and optional solar schedule.
 */
export function evaluateDayNight(
  date: Date,
  coords: { latitude: number; longitude: number } | null,
  forcedState: LocalEnvironmentalState | null = null
): DayNightEvaluation {
  const solar = coords
    ? calculateLocalSolarMinutes(date, coords.latitude, coords.longitude)
    : DEFAULT_SOLAR_SCHEDULE;

  const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
  const { sunriseMinute, sunsetMinute } = solar;

  if (forcedState) {
    const presetArc: Record<LocalEnvironmentalState, { sun: number; moon: number }> = {
      DAYTIME: { sun: 0.45, moon: 0 },
      SUNSET: { sun: 0.92, moon: 0.05 },
      TWILIGHT: { sun: 1, moon: 0.2 },
      NIGHTTIME: { sun: 0, moon: 0.52 },
    };
    return {
      state: forcedState,
      sunProgress: presetArc[forcedState].sun,
      moonProgress: presetArc[forcedState].moon,
      palette: STATE_PALETTES[forcedState],
      solar,
    };
  }

  const dawnStart = sunriseMinute - 55;
  const sunriseEnd = sunriseMinute + 25;
  const sunsetStart = sunsetMinute - 45;
  const duskStart = sunsetMinute + 10;
  const nightStart = sunsetMinute + 65;

  const daySpan = Math.max(1, sunsetMinute - sunriseMinute);
  const sunProgress = Math.max(0, Math.min(1, (minutes - sunriseMinute) / daySpan));

  const nightSpan = 1440 - daySpan;
  const minutesSinceSunset = (minutes - sunsetMinute + 1440) % 1440;
  const moonProgress = Math.max(0, Math.min(1, minutesSinceSunset / Math.max(1, nightSpan)));

  let state: LocalEnvironmentalState;
  let palette: DayNightPalette;

  if (minutes >= dawnStart && minutes < sunriseMinute) {
    state = "TWILIGHT";
    const t = (minutes - dawnStart) / (sunriseMinute - dawnStart);
    palette = interpolatePalette(STATE_PALETTES.NIGHTTIME, STATE_PALETTES.TWILIGHT, t);
  } else if (minutes >= sunriseMinute && minutes < sunriseEnd) {
    state = "DAYTIME";
    const t = (minutes - sunriseMinute) / (sunriseEnd - sunriseMinute);
    palette = interpolatePalette(STATE_PALETTES.TWILIGHT, STATE_PALETTES.DAYTIME, t);
  } else if (minutes >= sunriseEnd && minutes < sunsetStart) {
    state = "DAYTIME";
    palette = STATE_PALETTES.DAYTIME;
  } else if (minutes >= sunsetStart && minutes < duskStart) {
    state = "SUNSET";
    const t = (minutes - sunsetStart) / (duskStart - sunsetStart);
    const blend = t < 0.45 ? t / 0.45 : 1;
    palette =
      t < 0.45
        ? interpolatePalette(STATE_PALETTES.DAYTIME, STATE_PALETTES.SUNSET, blend)
        : STATE_PALETTES.SUNSET;
  } else if (minutes >= duskStart && minutes < nightStart) {
    state = "TWILIGHT";
    const t = (minutes - duskStart) / (nightStart - duskStart);
    palette =
      t < 0.5
        ? interpolatePalette(STATE_PALETTES.SUNSET, STATE_PALETTES.TWILIGHT, t * 2)
        : interpolatePalette(STATE_PALETTES.TWILIGHT, STATE_PALETTES.NIGHTTIME, (t - 0.5) * 2);
  } else {
    state = "NIGHTTIME";
    palette = STATE_PALETTES.NIGHTTIME;
  }

  return { state, sunProgress, moonProgress, palette, solar };
}

export function formatMinutesAsClock(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60)
    .toString()
    .padStart(2, "0");
  const mm = (normalized % 60).toString().padStart(2, "0");
  return `${hh}:${mm}`;
}

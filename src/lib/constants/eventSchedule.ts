export type EventState =
  | "CLOSED"
  | "PRE_CHRISTMAS"
  | "CHRISTMAS_CELEBRATION"
  | "GIFT_OPENING"
  | "ENDED";

/**
 * Authoritative UTC schedule for Christmas Wonderland (Christmas 2026).
 * Server-side workers use these exact timestamps as the single source of truth.
 */
export const EVENT_SCHEDULE_UTC = {
  OPENING: Date.UTC(2026, 11, 15, 0, 0, 0, 0),
  CELEBRATION_START: Date.UTC(2026, 11, 25, 0, 0, 0, 0),
  GIFT_OPENING_START: Date.UTC(2026, 11, 26, 0, 0, 0, 0),
  CLOSING: Date.UTC(2027, 0, 2, 0, 0, 0, 0),
} as const;

export const WISH_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 30,
  WISH_MIN: 5,
  WISH_MAX: 350,
  GIFT_SHOWCASE_SLOTS: 32,
  AUTO_HIDE_REPORTS: 3,
} as const;

/** Determine the active global event state from a UTC epoch timestamp in ms. */
export function resolveEventState(nowUtcMs: number): EventState {
  if (nowUtcMs < EVENT_SCHEDULE_UTC.OPENING) return "CLOSED";
  if (nowUtcMs < EVENT_SCHEDULE_UTC.CELEBRATION_START) return "PRE_CHRISTMAS";
  if (nowUtcMs < EVENT_SCHEDULE_UTC.GIFT_OPENING_START) return "CHRISTMAS_CELEBRATION";
  if (nowUtcMs < EVENT_SCHEDULE_UTC.CLOSING) return "GIFT_OPENING";
  return "ENDED";
}

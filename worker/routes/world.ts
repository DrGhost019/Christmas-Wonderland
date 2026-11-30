import { Hono } from "hono";
import {
  EVENT_SCHEDULE_UTC,
  resolveEventState,
} from "../../src/lib/constants/eventSchedule";
import type { AppEnv } from "../types";

export const worldRoutes = new Hono<AppEnv>();

worldRoutes.get("/health", (c) => {
  return c.json({
    ok: true,
    service: "christmas-wonderland-worker",
    serverTimeUtc: new Date().toISOString(),
  });
});

worldRoutes.get("/world", async (c) => {
  const nowMs = Date.now();
  const eventState = resolveEventState(nowMs);

  let approvedWishesCount = 0;
  let unopenedGiftsCount = 0;
  let dbConnected = false;

  try {
    if (c.env.DB) {
      const counts = await c.env.DB.prepare(
        `SELECT
          (SELECT COUNT(*) FROM wishes WHERE status = 'approved') AS approved_wishes,
          (SELECT COUNT(*) FROM gifts g
           INNER JOIN wishes w ON w.id = g.wish_id
           LEFT JOIN gift_openings go ON go.gift_id = g.id
           WHERE w.status = 'approved' AND go.id IS NULL) AS unopened_gifts`
      ).first<{ approved_wishes: number; unopened_gifts: number }>();

      if (counts) {
        approvedWishesCount = Number(counts.approved_wishes ?? 0);
        unopenedGiftsCount = Number(counts.unopened_gifts ?? 0);
        dbConnected = true;
      }
    }
  } catch {
    dbConnected = false;
  }

  return c.json({
    serverTimeUtc: new Date(nowMs).toISOString(),
    serverTimeMs: nowMs,
    eventState,
    celebrationTimestampMs: EVENT_SCHEDULE_UTC.CELEBRATION_START,
    approvedWishesCount,
    unopenedGiftsCount,
    dbConnected,
  });
});

worldRoutes.get("/countdown", (c) => {
  const nowMs = Date.now();
  const targetTimestampMs = EVENT_SCHEDULE_UTC.CELEBRATION_START;
  const remainingMs = Math.max(0, targetTimestampMs - nowMs);

  return c.json({
    serverTimeUtc: new Date(nowMs).toISOString(),
    serverTimeMs: nowMs,
    targetTimestampMs,
    remainingMs,
    eventState: resolveEventState(nowMs),
  });
});

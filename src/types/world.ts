import type { EventState } from "@/lib/constants/eventSchedule";

export type LocalEnvironmentalState =
  | "DAYTIME"
  | "SUNSET"
  | "TWILIGHT"
  | "NIGHTTIME";

export interface WorldSummaryResponse {
  serverTimeUtc: string;
  serverTimeMs: number;
  eventState: EventState;
  celebrationTimestampMs: number;
  approvedWishesCount: number;
  unopenedGiftsCount: number;
  dbConnected: boolean;
}

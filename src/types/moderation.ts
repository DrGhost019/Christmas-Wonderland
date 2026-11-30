export type ModerationDecision = "APPROVED" | "REJECTED";

export interface ModerationResult {
  decision: ModerationDecision;
  reasonCode: string | null;
}

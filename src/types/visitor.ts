import type { GiftStyleId } from "./gift";

export interface VisitorStatusResponse {
  hasSubmittedWish: boolean;
  hasOpenedGift: boolean;
  canSubmitWish: boolean;
  canOpenGift: boolean;
  ownGift: {
    id: string;
    giftStyle: GiftStyleId;
  } | null;
}

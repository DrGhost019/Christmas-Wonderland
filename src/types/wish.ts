export type WishStatus = "approved" | "rejected" | "hidden";

export interface WishSubmissionPayload {
  displayName: string;
  wishText: string;
  giftStyle: string;
  turnstileToken: string;
}

export interface RevealedWish {
  wishId: string;
  displayName: string;
  wishText: string;
  giftStyle: string;
}

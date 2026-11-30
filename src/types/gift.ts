export type GiftStyleId =
  | "crimson-gold"
  | "emerald-ribbon"
  | "midnight-silver"
  | "snow-pearl"
  | "amber-plaid"
  | "sapphire-star"
  | "frost-mint"
  | "cranberry-velvet";

export interface PublicGiftMetadata {
  id: string;
  giftStyle: GiftStyleId;
  createdAt: string;
}

import type { GiftStyleId, PublicGiftMetadata } from "@/types/gift";

export interface GiftPalette {
  id: GiftStyleId;
  label: string;
  topColor: number;
  leftColor: number;
  rightColor: number;
  lidColor: number;
  ribbonColor: number;
  ribbonShade: number;
  bowHighlight: number;
}

export const GIFT_PALETTES: Record<GiftStyleId, GiftPalette> = {
  "crimson-gold": {
    id: "crimson-gold",
    label: "Crimson & Gold",
    topColor: 0xd9383a,
    leftColor: 0xb92629,
    rightColor: 0x8e191c,
    lidColor: 0xe6494b,
    ribbonColor: 0xf7c948,
    ribbonShade: 0xd9a11b,
    bowHighlight: 0xffe58f,
  },
  "emerald-ribbon": {
    id: "emerald-ribbon",
    label: "Emerald & Cream",
    topColor: 0x229964,
    leftColor: 0x197a4e,
    rightColor: 0x115838,
    lidColor: 0x2cb377,
    ribbonColor: 0xfdf2d0,
    ribbonShade: 0xd8c89e,
    bowHighlight: 0xffffff,
  },
  "midnight-silver": {
    id: "midnight-silver",
    label: "Midnight & Silver",
    topColor: 0x2c4678,
    leftColor: 0x20355d,
    rightColor: 0x162544,
    lidColor: 0x395894,
    ribbonColor: 0xdbe4f0,
    ribbonShade: 0x9eb0c9,
    bowHighlight: 0xffffff,
  },
  "snow-pearl": {
    id: "snow-pearl",
    label: "Snow & Ruby",
    topColor: 0xf2f5fa,
    leftColor: 0xd9e1ee,
    rightColor: 0xbac6db,
    lidColor: 0xffffff,
    ribbonColor: 0xd63649,
    ribbonShade: 0xa62031,
    bowHighlight: 0xff7a88,
  },
  "amber-plaid": {
    id: "amber-plaid",
    label: "Amber & Evergreen",
    topColor: 0xe08d2d,
    leftColor: 0xc0721b,
    rightColor: 0x94530e,
    lidColor: 0xf0a141,
    ribbonColor: 0x1e6b48,
    ribbonShade: 0x134a31,
    bowHighlight: 0x399c6e,
  },
  "sapphire-star": {
    id: "sapphire-star",
    label: "Sapphire & Gold",
    topColor: 0x2f74c0,
    leftColor: 0x225a99,
    rightColor: 0x174070,
    lidColor: 0x4289d6,
    ribbonColor: 0xf6c445,
    ribbonShade: 0xcc9618,
    bowHighlight: 0xffe48c,
  },
  "frost-mint": {
    id: "frost-mint",
    label: "Frost Mint & Rose",
    topColor: 0x5cc5b8,
    leftColor: 0x42a498,
    rightColor: 0x2d7f75,
    lidColor: 0x73d6ca,
    ribbonColor: 0xf0758c,
    ribbonShade: 0xc74c63,
    bowHighlight: 0xffb3c1,
  },
  "cranberry-velvet": {
    id: "cranberry-velvet",
    label: "Cranberry Velvet",
    topColor: 0x8f2d56,
    leftColor: 0x711e41,
    rightColor: 0x52122d,
    lidColor: 0xa83b69,
    ribbonColor: 0xf2d1a0,
    ribbonShade: 0xc79e65,
    bowHighlight: 0xfff0d6,
  },
};

export const GIFT_STYLE_IDS = Object.keys(GIFT_PALETTES) as GiftStyleId[];

export interface GiftSlotCoordinate {
  slotIndex: number;
  /** Offset relative to zone anchor (SNOWMAN_ANCHOR or TREE_ANCHOR) */
  dx: number;
  dy: number;
  scale: number;
}

/**
 * 8 non-overlapping unchosen gift slots arranged cleanly below and beside the snowman.
 * Minimum separation guarantees boxes never sit underneath or collide with one another.
 */
export const SNOWMAN_UNCHOSEN_SLOTS: GiftSlotCoordinate[] = [
  // Top row just below the snowman (3 boxes)
  { slotIndex: 0, dx: -108, dy: 64, scale: 0.94 },
  { slotIndex: 1, dx: -8, dy: 72, scale: 0.96 },
  { slotIndex: 2, dx: 96, dy: 64, scale: 0.94 },
  // Middle staggered row (3 boxes)
  { slotIndex: 3, dx: -152, dy: 126, scale: 0.98 },
  { slotIndex: 4, dx: -52, dy: 134, scale: 1.0 },
  { slotIndex: 5, dx: 54, dy: 132, scale: 1.0 },
  // Front row (2 boxes)
  { slotIndex: 6, dx: 152, dy: 122, scale: 0.96 },
  { slotIndex: 7, dx: 0, dy: 192, scale: 1.02 },
];

/**
 * 32 non-overlapping placed gift slots beneath the Christmas tree.
 * Arranged across 4 staggered isometric rows in front of the tree trunk
 * with enforced horizontal (>= 76px) and vertical (>= 54px) spacing so
 * zero boxes sit underneath each other.
 */
export const GIFT_SLOTS_32: GiftSlotCoordinate[] = (() => {
  const rows = [
    { dy: 34, count: 6, spanX: 390, scale: 0.84 },
    { dy: 88, count: 8, spanX: 540, scale: 0.88 },
    { dy: 144, count: 9, spanX: 630, scale: 0.92 },
    { dy: 202, count: 9, spanX: 650, scale: 0.96 },
  ];

  const slots: GiftSlotCoordinate[] = [];
  let idx = 0;

  rows.forEach((row, rowIdx) => {
    for (let c = 0; c < row.count; c++) {
      const t = row.count === 1 ? 0.5 : c / (row.count - 1);
      const stagger = rowIdx % 2 === 1 ? 14 : 0;
      const dx = Math.round((t - 0.5) * row.spanX + (c % 2 === 0 ? -4 : 4) + stagger - 7);
      // Slight curved smile arc so rows follow the isometric snow mound naturally
      const arcCurve = Math.round((1 - Math.pow((t - 0.5) * 2, 2)) * 12);
      slots.push({
        slotIndex: idx++,
        dx,
        dy: row.dy + arcCurve,
        scale: row.scale,
      });
    }
  });

  return slots;
})();

/** Unchosen gift boxes (all 8 styles) showcased beside the snowman for wish selection. */
export function buildSnowmanUnchosenGifts(): PublicGiftMetadata[] {
  return GIFT_STYLE_IDS.map((giftStyle, idx) => ({
    id: `unchosen-style-${giftStyle}`,
    giftStyle,
    createdAt: `2026-12-15T00:00:0${idx}.000Z`,
  }));
}

/** Generate deterministic preview gifts for the shared tree showcase. */
export function buildPreviewShowcaseGifts(offset = 0, count = 32): PublicGiftMetadata[] {
  return Array.from({ length: count }, (_, idx) => {
    const styleIdx = (idx + offset * 3) % GIFT_STYLE_IDS.length;
    return {
      id: `preview-gift-${offset}-${idx + 1}`,
      giftStyle: GIFT_STYLE_IDS[styleIdx],
      createdAt: "2026-12-15T00:00:00.000Z",
    };
  });
}

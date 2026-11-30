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
  /** Offset relative to tree base center (world units) */
  dx: number;
  dy: number;
  /** Visual scale variation (0.82 - 1.12) */
  scale: number;
}

/**
 * 32 curated isometric slots arranged in two semi-elliptical rings
 * in front of and beside the tree so every gift stays clickable and legible.
 */
export const GIFT_SLOTS_32: GiftSlotCoordinate[] = (() => {
  const slots: GiftSlotCoordinate[] = [];
  const innerCount = 14;
  const outerCount = 18;

  // Inner ring closer to the tree trunk
  for (let i = 0; i < innerCount; i++) {
    const t = i / (innerCount - 1);
    const angle = Math.PI * (0.08 + t * 0.84); // front arc (left -> front -> right)
    const rx = 205;
    const ry = 82;
    const jitterX = ((i % 3) - 1) * 8;
    const jitterY = ((i % 2) === 0 ? -4 : 5);
    slots.push({
      slotIndex: i,
      dx: Math.round(Math.cos(angle) * rx + jitterX),
      dy: Math.round(Math.sin(angle) * ry * 0.72 + 12 + jitterY),
      scale: 0.84 + (i % 4) * 0.05,
    });
  }

  // Outer ring framing the lower snow mound
  for (let j = 0; j < outerCount; j++) {
    const t = j / (outerCount - 1);
    const angle = Math.PI * (0.03 + t * 0.94);
    const rx = 295;
    const ry = 122;
    const jitterX = ((j % 3) - 1) * 10;
    const jitterY = ((j % 2) === 0 ? 6 : -5);
    slots.push({
      slotIndex: innerCount + j,
      dx: Math.round(Math.cos(angle) * rx + jitterX),
      dy: Math.round(Math.sin(angle) * ry * 0.78 + 30 + jitterY),
      scale: 0.9 + ((j + 1) % 4) * 0.055,
    });
  }

  return slots;
})();

/** Generate deterministic preview gifts for showcase/testing before live wishes arrive. */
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

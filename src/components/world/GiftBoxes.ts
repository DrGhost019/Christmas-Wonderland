import { Container, Graphics, Text } from "pixi.js";
import en from "@/locales/en.json";
import {
  GIFT_PALETTES,
  GIFT_SLOTS_32,
  type GiftPalette,
} from "@/lib/constants/giftStyles";
import type { PublicGiftMetadata } from "@/types/gift";
import { TREE_ANCHOR } from "./isometricSceneLayout";

export interface DisplayGiftItem extends PublicGiftMetadata {
  isOwnGift?: boolean;
}

export interface GiftBoxesScene {
  container: Container;
  setGifts: (
    gifts: DisplayGiftItem[],
    onSelect: (gift: DisplayGiftItem) => void
  ) => void;
}

/**
 * Draws a crisp 2.5D isometric wrapped gift box anchored at the bottom center (0, 0).
 */
function drawIsometricGiftBox(
  g: Graphics,
  palette: GiftPalette,
  isOwnGift: boolean
): void {
  const halfW = 24;
  const halfD = 13;
  const bodyH = 22;
  const lidH = 7;

  // Ground shadow
  g.ellipse(0, 4, halfW + 4, halfD + 2).fill({ color: 0x9bb2cc, alpha: 0.48 });

  // Warm golden aura under the visitor's own gift
  if (isOwnGift) {
    g.ellipse(0, 1, halfW + 11, halfD + 7).fill({ color: 0xffd166, alpha: 0.34 });
    g.ellipse(0, 1, halfW + 11, halfD + 7).stroke({
      width: 2,
      color: 0xf59e0b,
      alpha: 0.9,
    });
  }

  // Box body coordinates (bottom diamond at y = 0, top of body at y = -bodyH)
  const leftX = -halfW;
  const rightX = halfW;
  const frontY = halfD;
  const backY = -halfD;

  // Left body face
  g.poly([
    leftX, -bodyH,
    0, frontY - bodyH,
    0, frontY,
    leftX, 0,
  ]).fill(palette.leftColor);

  // Right shaded body face
  g.poly([
    0, frontY - bodyH,
    rightX, -bodyH,
    rightX, 0,
    0, frontY,
  ]).fill(palette.rightColor);

  // Vertical ribbons on left and right faces
  g.poly([
    -halfW * 0.56, -bodyH + halfD * 0.44,
    -halfW * 0.34, -bodyH + halfD * 0.66,
    -halfW * 0.34, halfD * 0.66,
    -halfW * 0.56, halfD * 0.44,
  ]).fill(palette.ribbonColor);

  g.poly([
    halfW * 0.34, -bodyH + halfD * 0.66,
    halfW * 0.56, -bodyH + halfD * 0.44,
    halfW * 0.56, halfD * 0.44,
    halfW * 0.34, halfD * 0.66,
  ]).fill(palette.ribbonShade);

  // Overhanging lid
  const lw = halfW + 2.5;
  const ld = halfD + 1.5;
  const lidBottom = -bodyH + 2;
  const lidTop = lidBottom - lidH;

  // Lid left face
  g.poly([
    -lw, lidTop,
    0, lidTop + ld,
    0, lidBottom + ld,
    -lw, lidBottom,
  ]).fill(palette.leftColor);

  // Lid right face
  g.poly([
    0, lidTop + ld,
    lw, lidTop,
    lw, lidBottom,
    0, lidBottom + ld,
  ]).fill(palette.rightColor);

  // Lid top diamond face
  g.poly([
    0, lidTop - ld,
    lw, lidTop,
    0, lidTop + ld,
    -lw, lidTop,
  ]).fill(palette.lidColor);

  // Crossed ribbons across top diamond
  g.poly([
    -lw * 0.52, lidTop - ld * 0.48,
    -lw * 0.38, lidTop - ld * 0.62,
    lw * 0.52, lidTop + ld * 0.48,
    lw * 0.38, lidTop + ld * 0.62,
  ]).fill(palette.ribbonColor);

  g.poly([
    lw * 0.38, lidTop - ld * 0.62,
    lw * 0.52, lidTop - ld * 0.48,
    -lw * 0.38, lidTop + ld * 0.62,
    -lw * 0.52, lidTop + ld * 0.48,
  ]).fill(palette.ribbonColor);

  // 3D ribbon bow on top
  const bowY = lidTop - 2;
  g.ellipse(-6.5, bowY - 3, 7, 4).fill(palette.ribbonColor);
  g.ellipse(6.5, bowY - 3, 7, 4).fill(palette.ribbonShade);
  g.circle(0, bowY - 2, 3.6).fill(palette.bowHighlight);
}

/**
 * Builds the 32-slot depth-sorted isometric gift container around the Christmas tree.
 */
export function createGiftBoxes(): GiftBoxesScene {
  const container = new Container();
  container.sortableChildren = true;

  function setGifts(
    gifts: DisplayGiftItem[],
    onSelect: (gift: DisplayGiftItem) => void
  ): void {
    const oldChildren = container.removeChildren();
    for (const child of oldChildren) {
      child.destroy({ children: true });
    }

    const capped = gifts.slice(0, GIFT_SLOTS_32.length);

    capped.forEach((gift, idx) => {
      const slot = GIFT_SLOTS_32[idx];
      const palette = GIFT_PALETTES[gift.giftStyle] ?? GIFT_PALETTES["crimson-gold"];
      const isOwn = Boolean(gift.isOwnGift);

      const giftNode = new Container();
      const posX = TREE_ANCHOR.x + slot.dx;
      const posY = TREE_ANCHOR.y + slot.dy;

      giftNode.position.set(posX, posY);
      giftNode.scale.set(slot.scale);
      // Depth-sort foreground rows over background rows
      giftNode.zIndex = posY;

      const boxGraphic = new Graphics();
      drawIsometricGiftBox(boxGraphic, palette, isOwn);
      giftNode.addChild(boxGraphic);

      if (isOwn) {
        const badge = new Container();
        badge.position.set(0, -48);

        const pill = new Graphics();
        pill.roundRect(-34, -10, 68, 20, 10).fill(0xfef3c7);
        pill.roundRect(-34, -10, 68, 20, 10).stroke({
          width: 1.5,
          color: 0xd97706,
        });

        const label = new Text({
          text: en.world.yourWishBadge,
          style: {
            fontFamily: "system-ui, -apple-system, sans-serif",
            fontSize: 10,
            fontWeight: "700",
            fill: 0x92400e,
          },
        });
        label.anchor.set(0.5);
        badge.addChild(pill, label);
        giftNode.addChild(badge);
      }

      giftNode.eventMode = "static";
      giftNode.cursor = isOwn ? "default" : "pointer";

      giftNode.on("pointerover", () => {
        giftNode.scale.set(slot.scale * 1.09);
        giftNode.position.y = posY - 4;
      });
      giftNode.on("pointerout", () => {
        giftNode.scale.set(slot.scale);
        giftNode.position.y = posY;
      });
      giftNode.on("pointertap", () => {
        onSelect(gift);
      });

      container.addChild(giftNode);
    });
  }

  return { container, setGifts };
}

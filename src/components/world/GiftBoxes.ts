import { Container, Graphics, Text } from "pixi.js";
import en from "@/locales/en.json";
import {
  GIFT_PALETTES,
  type GiftPalette,
  type GiftSlotCoordinate,
} from "@/lib/constants/giftStyles";
import type { PublicGiftMetadata } from "@/types/gift";

export interface DisplayGiftItem extends PublicGiftMetadata {
  isOwnGift?: boolean;
  zone: "snowman-unchosen" | "tree-placed";
}

export interface GiftBoxesScene {
  container: Container;
  setGifts: (
    gifts: DisplayGiftItem[],
    anchor: { x: number; y: number },
    slots: GiftSlotCoordinate[],
    onSelect: (gift: DisplayGiftItem) => void
  ) => void;
}

/**
 * Draws a crisp 2.5D isometric wrapped gift box anchored at the bottom center (0, 0).
 */
export function drawIsometricGiftBox(
  g: Graphics,
  palette: GiftPalette,
  isOwnGift: boolean
): void {
  const halfW = 24;
  const halfD = 13;
  const bodyH = 22;
  const lidH = 7;

  // Soft cast shadow
  g.ellipse(0, 4.5, halfW + 4.5, halfD + 2.5).fill({ color: 0x9bb2cc, alpha: 0.42 });

  // Warm golden aura under the visitor's own gift
  if (isOwnGift) {
    g.ellipse(0, 1, halfW + 11, halfD + 6.5).fill({ color: 0xffd166, alpha: 0.34 });
    g.ellipse(0, 1, halfW + 11, halfD + 6.5).stroke({
      width: 2,
      color: 0xf59e0b,
      alpha: 0.92,
    });
  }

  const leftX = -halfW;
  const rightX = halfW;
  const frontY = halfD;

  // Left body face
  g.poly([leftX, -bodyH, 0, frontY - bodyH, 0, frontY, leftX, 0]).fill(palette.leftColor);

  // Right shaded body face
  g.poly([0, frontY - bodyH, rightX, -bodyH, rightX, 0, 0, frontY]).fill(palette.rightColor);

  // Subtle corner bevel highlight
  g.moveTo(0, frontY - bodyH)
    .lineTo(0, frontY)
    .stroke({ width: 1, color: 0xffffff, alpha: 0.14 });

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

  g.poly([-lw, lidTop, 0, lidTop + ld, 0, lidBottom + ld, -lw, lidBottom]).fill(
    palette.leftColor
  );
  g.poly([0, lidTop + ld, lw, lidTop, lw, lidBottom, 0, lidBottom + ld]).fill(
    palette.rightColor
  );
  g.poly([0, lidTop - ld, lw, lidTop, 0, lidTop + ld, -lw, lidTop]).fill(
    palette.lidColor
  );

  // Crisp top edge sheen
  g.poly([0, lidTop - ld, lw, lidTop, 0, lidTop + ld, -lw, lidTop]).stroke({
    width: 1,
    color: 0xffffff,
    alpha: 0.22,
  });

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

  // Double-looped 3D ribbon bow on top
  const bowY = lidTop - 2;
  g.ellipse(-7, bowY - 3, 7.2, 4.2).fill(palette.ribbonColor);
  g.ellipse(-6.5, bowY - 3.2, 3.8, 2).fill({ color: palette.bowHighlight, alpha: 0.55 });
  g.ellipse(7, bowY - 3, 7.2, 4.2).fill(palette.ribbonShade);
  g.ellipse(6.5, bowY - 3.2, 3.8, 2).fill({ color: palette.ribbonColor, alpha: 0.65 });
  g.circle(0, bowY - 2, 3.8).fill(palette.bowHighlight);
}

/**
 * Builds a depth-sorted isometric gift group anchored around a given zone.
 */
export function createGiftBoxes(): GiftBoxesScene {
  const container = new Container();
  container.sortableChildren = true;

  function setGifts(
    gifts: DisplayGiftItem[],
    anchor: { x: number; y: number },
    slots: GiftSlotCoordinate[],
    onSelect: (gift: DisplayGiftItem) => void
  ): void {
    const oldChildren = container.removeChildren();
    for (const child of oldChildren) {
      child.destroy({ children: true });
    }

    const capped = gifts.slice(0, slots.length);

    capped.forEach((gift, idx) => {
      const slot = slots[idx];
      const palette = GIFT_PALETTES[gift.giftStyle] ?? GIFT_PALETTES["crimson-gold"];
      const isOwn = Boolean(gift.isOwnGift);

      const giftNode = new Container();
      const posX = anchor.x + slot.dx;
      const posY = anchor.y + slot.dy;

      giftNode.position.set(posX, posY);
      giftNode.scale.set(slot.scale);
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
          resolution: 2,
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

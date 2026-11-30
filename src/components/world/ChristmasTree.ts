import { Container, Graphics } from "pixi.js";
import { TREE_ANCHOR } from "./isometricSceneLayout";

export interface TreeLightBulb {
  graphic: Graphics;
  baseColor: number;
  phase: number;
}

export interface ChristmasTreeScene {
  container: Container;
  bodyLayer: Container;
  glowLayer: Container;
  lights: TreeLightBulb[];
  topperStar: Container;
}

const ORNAMENT_COLORS = [0xe63946, 0xf7c948, 0x3b82f6, 0xf4f4f5, 0xc026d3, 0x34d399];
const BULB_COLORS = [0xffe066, 0xff6b6b, 0x74c0fc, 0x69db7c, 0xffa94d];

/**
 * Builds the 2.5D decorated Christmas tree centerpiece at TREE_ANCHOR.
 * Garlands, ornaments, and bulbs are mathematically bounded inside each pine tier silhouette.
 */
export function createChristmasTree(): ChristmasTreeScene {
  const container = new Container();
  container.position.set(TREE_ANCHOR.x, TREE_ANCHOR.y);

  const bodyLayer = new Container();
  const glowLayer = new Container();
  container.addChild(bodyLayer, glowLayer);

  const shadowAndSkirt = new Graphics();
  shadowAndSkirt.ellipse(0, 12, 165, 50).fill({ color: 0xc8d8eb, alpha: 0.72 });
  shadowAndSkirt.ellipse(0, 4, 88, 28).fill(0x9e1b24);
  shadowAndSkirt.ellipse(0, 2, 88, 28).stroke({ width: 4, color: 0xf0c24b });
  shadowAndSkirt.roundRect(-19, -58, 38, 62, 6).fill(0x633f28);
  shadowAndSkirt.roundRect(0, -58, 19, 62, 4).fill(0x4d301e);
  bodyLayer.addChild(shadowAndSkirt);

  // Five overlapping 2.5D pine tiers from bottom to top
  const tiers = [
    { baseY: -44, width: 292, height: 112, dark: 0x164a35, mid: 0x1f6649, light: 0x2b825e },
    { baseY: -120, width: 244, height: 102, dark: 0x18523b, mid: 0x226e4f, light: 0x308b65 },
    { baseY: -192, width: 196, height: 92, dark: 0x1a5a41, mid: 0x267756, light: 0x35966e },
    { baseY: -258, width: 146, height: 82, dark: 0x1d6247, mid: 0x29805d, light: 0x3aa177 },
    { baseY: -316, width: 96, height: 72, dark: 0x206a4d, mid: 0x2e8a64, light: 0x41ad81 },
  ];

  const foliage = new Graphics();
  const garlands = new Graphics();

  for (const t of tiers) {
    const hw = t.width / 2;
    const tipY = t.baseY - t.height;

    foliage.ellipse(0, t.baseY + 4, hw * 0.88, 18).fill({ color: 0x0e3324, alpha: 0.35 });

    foliage
      .poly([
        0, tipY,
        hw * 0.96, t.baseY - 4,
        hw * 0.55, t.baseY + 12,
        0, t.baseY + 16,
      ])
      .fill(t.dark);

    foliage
      .poly([
        0, tipY,
        -hw * 0.96, t.baseY - 4,
        -hw * 0.55, t.baseY + 12,
        0, t.baseY + 16,
      ])
      .fill(t.mid);

    foliage
      .poly([
        0, tipY + 6,
        -hw * 0.36, t.baseY + 10,
        0, t.baseY + 18,
        hw * 0.25, t.baseY + 8,
      ])
      .fill(t.light);

    foliage
      .poly([
        -hw * 0.94, t.baseY - 3,
        -hw * 0.62, t.baseY + 7,
        -hw * 0.3, t.baseY + 3,
        0, t.baseY + 14,
        hw * 0.32, t.baseY + 4,
        hw * 0.64, t.baseY + 8,
        hw * 0.94, t.baseY - 3,
        hw * 0.72, t.baseY - 14,
        0, t.baseY - 4,
        -hw * 0.72, t.baseY - 14,
      ])
      .fill({ color: 0xf4f8ff, alpha: 0.78 });

    // Compute exact tier half-width at garland anchor height so endpoints never protrude
    const anchorY = t.baseY - t.height * 0.28;
    const progress = (anchorY - tipY) / (t.height - 4);
    const tierHalfAtAnchor = hw * 0.96 * progress;
    const garlandHalfW = tierHalfAtAnchor * 0.78;
    const sag = Math.max(8, tierHalfAtAnchor * 0.18);

    garlands
      .moveTo(-garlandHalfW, anchorY - 3)
      .quadraticCurveTo(0, anchorY + sag, garlandHalfW, anchorY - 2)
      .stroke({ width: 3.5, color: 0xf5c84c, alpha: 0.88, cap: "round" });
  }

  bodyLayer.addChild(foliage, garlands);

  // Colorful ornaments positioned inside foliage bounds
  const ornaments = new Graphics();
  const ornamentCoords = [
    { x: -15, y: -332, r: 5.5 },
    { x: 16, y: -322, r: 5.5 },
    { x: -34, y: -272, r: 6.5 },
    { x: 8, y: -264, r: 7 },
    { x: 38, y: -276, r: 6 },
    { x: -54, y: -208, r: 7.5 },
    { x: -10, y: -198, r: 8 },
    { x: 36, y: -204, r: 7.5 },
    { x: 64, y: -214, r: 6.5 },
    { x: -76, y: -138, r: 8 },
    { x: -28, y: -126, r: 8.5 },
    { x: 24, y: -132, r: 8.5 },
    { x: 74, y: -144, r: 7.5 },
    { x: -98, y: -64, r: 8.5 },
    { x: -48, y: -52, r: 9 },
    { x: 4, y: -48, r: 9 },
    { x: 56, y: -56, r: 8.5 },
    { x: 96, y: -68, r: 8 },
  ];

  ornamentCoords.forEach((o, index) => {
    const color = ORNAMENT_COLORS[index % ORNAMENT_COLORS.length];
    ornaments.circle(o.x, o.y, o.r).fill(color);
    ornaments.circle(o.x - o.r * 0.3, o.y - o.r * 0.3, o.r * 0.32).fill({
      color: 0xffffff,
      alpha: 0.65,
    });
  });
  bodyLayer.addChild(ornaments);

  // Individual string light bulbs (kept inside tree silhouette)
  const lights: TreeLightBulb[] = [];
  const bulbCoords = [
    { x: -16, y: -346 },
    { x: 12, y: -338 },
    { x: -28, y: -292 },
    { x: 4, y: -282 },
    { x: 30, y: -294 },
    { x: -48, y: -230 },
    { x: -16, y: -220 },
    { x: 20, y: -224 },
    { x: 50, y: -234 },
    { x: -68, y: -160 },
    { x: -30, y: -150 },
    { x: 10, y: -146 },
    { x: 48, y: -152 },
    { x: 78, y: -164 },
    { x: -88, y: -84 },
    { x: -46, y: -74 },
    { x: -4, y: -70 },
    { x: 40, y: -74 },
    { x: 82, y: -86 },
  ];

  bulbCoords.forEach((b, idx) => {
    const baseColor = BULB_COLORS[idx % BULB_COLORS.length];
    const bulb = new Graphics();
    bulb.position.set(b.x, b.y);
    bulb.circle(0, 0, 10).fill({ color: baseColor, alpha: 0.25 });
    bulb.circle(0, 0, 4.2).fill(baseColor);
    bulb.circle(-1, -1, 1.5).fill(0xffffff);
    glowLayer.addChild(bulb);
    lights.push({ graphic: bulb, baseColor, phase: idx * 0.7 });
  });

  // Glowing golden topper star
  const topperStar = new Container();
  topperStar.position.set(0, -396);
  const starGraphic = new Graphics();
  starGraphic.circle(0, 0, 34).fill({ color: 0xffd166, alpha: 0.26 });
  starGraphic.circle(0, 0, 20).fill({ color: 0xffe48c, alpha: 0.4 });
  starGraphic.star(0, 0, 5, 22, 10, 0).fill(0xffcf40);
  starGraphic.star(0, 0, 5, 14, 6, 0).fill(0xfff3b0);
  topperStar.addChild(starGraphic);
  glowLayer.addChild(topperStar);

  return { container, bodyLayer, glowLayer, lights, topperStar };
}

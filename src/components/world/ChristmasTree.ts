import { Container, Graphics } from "pixi.js";
import { TREE_ANCHOR } from "./isometricSceneLayout";

export interface TreeLightBulb {
  graphic: Graphics;
  baseColor: number;
  phase: number;
}

export interface ChristmasTreeScene {
  container: Container;
  lights: TreeLightBulb[];
  topperStar: Container;
}

const ORNAMENT_COLORS = [0xe63946, 0xf7c948, 0x3b82f6, 0xf4f4f5, 0xc026d3, 0x34d399];
const BULB_COLORS = [0xffe066, 0xff6b6b, 0x74c0fc, 0x69db7c, 0xffa94d];

/**
 * Builds the 2.5D decorated Christmas tree centerpiece at TREE_ANCHOR.
 * Exposes light bulbs and topper star so DayNightController and animations can brighten/flicker them.
 */
export function createChristmasTree(): ChristmasTreeScene {
  const container = new Container();
  container.position.set(TREE_ANCHOR.x, TREE_ANCHOR.y);

  const shadowAndSkirt = new Graphics();
  // Ground shadow
  shadowAndSkirt.ellipse(0, 12, 165, 50).fill({ color: 0xc8d8eb, alpha: 0.72 });
  // Cozy crimson tree skirt with gold trim
  shadowAndSkirt.ellipse(0, 4, 88, 28).fill(0x9e1b24);
  shadowAndSkirt.ellipse(0, 2, 88, 28).stroke({ width: 4, color: 0xf0c24b });
  // Wooden trunk
  shadowAndSkirt.roundRect(-19, -58, 38, 62, 6).fill(0x633f28);
  shadowAndSkirt.roundRect(0, -58, 19, 62, 4).fill(0x4d301e);
  container.addChild(shadowAndSkirt);

  // Five overlapping 2.5D pine tiers from bottom to top
  const tiers = [
    { baseY: -44, width: 292, height: 112, dark: 0x164a35, mid: 0x1f6649, light: 0x2b825e },
    { baseY: -120, width: 244, height: 102, dark: 0x18523b, mid: 0x226e4f, light: 0x308b65 },
    { baseY: -192, width: 196, height: 92, dark: 0x1a5a41, mid: 0x267756, light: 0x35966e },
    { baseY: -258, width: 146, height: 82, dark: 0x1d6247, mid: 0x29805d, light: 0x3aa177 },
    { baseY: -316, width: 96, height: 72, dark: 0x206a4d, mid: 0x2e8a64, light: 0x41ad81 },
  ];

  const foliage = new Graphics();
  for (const t of tiers) {
    const hw = t.width / 2;
    const tipY = t.baseY - t.height;

    // Under-tier cast shadow
    foliage.ellipse(0, t.baseY + 4, hw * 0.88, 18).fill({ color: 0x0e3324, alpha: 0.35 });

    // Right shaded half (2.5D depth)
    foliage
      .poly([
        0, tipY,
        hw * 0.96, t.baseY - 4,
        hw * 0.55, t.baseY + 12,
        0, t.baseY + 16,
      ])
      .fill(t.dark);

    // Left sunlit half
    foliage
      .poly([
        0, tipY,
        -hw * 0.96, t.baseY - 4,
        -hw * 0.55, t.baseY + 12,
        0, t.baseY + 16,
      ])
      .fill(t.mid);

    // Front center highlight wedge
    foliage
      .poly([
        0, tipY + 6,
        -hw * 0.36, t.baseY + 10,
        0, t.baseY + 18,
        hw * 0.25, t.baseY + 8,
      ])
      .fill(t.light);

    // Scalloped snow dusting along the outer edge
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
  }
  container.addChild(foliage);

  // Golden tinsel garlands draping across the tiers
  const garlands = new Graphics();
  const garlandRows = [
    { y: -332, halfW: 36, sag: 12 },
    { y: -275, halfW: 60, sag: 16 },
    { y: -210, halfW: 85, sag: 20 },
    { y: -140, halfW: 112, sag: 24 },
    { y: -64, halfW: 136, sag: 26 },
  ];
  for (const row of garlandRows) {
    garlands
      .moveTo(-row.halfW, row.y - 6)
      .quadraticCurveTo(0, row.y + row.sag, row.halfW, row.y - 4)
      .stroke({ width: 4, color: 0xf5c84c, alpha: 0.85 });
  }
  container.addChild(garlands);

  // Colorful ornaments
  const ornaments = new Graphics();
  const ornamentCoords = [
    { x: -18, y: -326, r: 6 },
    { x: 20, y: -312, r: 6 },
    { x: -42, y: -268, r: 7 },
    { x: 10, y: -260, r: 7 },
    { x: 46, y: -272, r: 6.5 },
    { x: -64, y: -206, r: 8 },
    { x: -12, y: -195, r: 8 },
    { x: 42, y: -202, r: 7.5 },
    { x: 74, y: -214, r: 7 },
    { x: -88, y: -136, r: 8.5 },
    { x: -32, y: -124, r: 9 },
    { x: 28, y: -130, r: 8.5 },
    { x: 86, y: -142, r: 8 },
    { x: -112, y: -62, r: 9 },
    { x: -56, y: -50, r: 9.5 },
    { x: 4, y: -46, r: 9.5 },
    { x: 64, y: -54, r: 9 },
    { x: 114, y: -66, r: 8.5 },
  ];

  ornamentCoords.forEach((o, index) => {
    const color = ORNAMENT_COLORS[index % ORNAMENT_COLORS.length];
    ornaments.circle(o.x, o.y, o.r).fill(color);
    ornaments.circle(o.x - o.r * 0.3, o.y - o.r * 0.3, o.r * 0.32).fill({
      color: 0xffffff,
      alpha: 0.65,
    });
  });
  container.addChild(ornaments);

  // Individual string light bulbs (exposed for dynamic glow/flicker)
  const lights: TreeLightBulb[] = [];
  const bulbCoords = [
    { x: -24, y: -340 },
    { x: 14, y: -334 },
    { x: -36, y: -290 },
    { x: 4, y: -282 },
    { x: 38, y: -292 },
    { x: -58, y: -228 },
    { x: -18, y: -218 },
    { x: 24, y: -222 },
    { x: 60, y: -232 },
    { x: -80, y: -158 },
    { x: -36, y: -148 },
    { x: 12, y: -144 },
    { x: 56, y: -150 },
    { x: 92, y: -162 },
    { x: -102, y: -82 },
    { x: -54, y: -72 },
    { x: -6, y: -68 },
    { x: 44, y: -72 },
    { x: 96, y: -84 },
  ];

  bulbCoords.forEach((b, idx) => {
    const baseColor = BULB_COLORS[idx % BULB_COLORS.length];
    const bulb = new Graphics();
    bulb.position.set(b.x, b.y);
    bulb.circle(0, 0, 10).fill({ color: baseColor, alpha: 0.25 });
    bulb.circle(0, 0, 4.2).fill(baseColor);
    bulb.circle(-1, -1, 1.5).fill(0xffffff);
    container.addChild(bulb);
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
  container.addChild(topperStar);

  return { container, lights, topperStar };
}

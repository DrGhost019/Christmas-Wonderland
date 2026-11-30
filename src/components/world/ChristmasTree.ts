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
 * Builds a richly detailed 2.5D decorated Christmas tree centerpiece at TREE_ANCHOR.
 * Keeps foliage/ornaments in bodyLayer (for DayNight tinting) and all illuminated bulbs +
 * topper star in glowLayer (unfiltered, with additive light halos).
 */
export function createChristmasTree(): ChristmasTreeScene {
  const container = new Container();
  container.position.set(TREE_ANCHOR.x, TREE_ANCHOR.y);

  const bodyLayer = new Container();
  const glowLayer = new Container();
  container.addChild(bodyLayer, glowLayer);

  // Soft layered cast shadow, crimson velvet skirt & sculpted wooden trunk
  const shadowAndSkirt = new Graphics();
  shadowAndSkirt.ellipse(0, 14, 175, 52).fill({ color: 0xb8cbe0, alpha: 0.45 });
  shadowAndSkirt.ellipse(0, 10, 140, 40).fill({ color: 0xa6bcd4, alpha: 0.35 });
  shadowAndSkirt.ellipse(0, 4, 90, 29).fill(0x8e1620);
  shadowAndSkirt.ellipse(-4, 2, 86, 26).fill(0xa81d29);
  shadowAndSkirt.ellipse(0, 2, 90, 29).stroke({ width: 4, color: 0xf4c54c });
  shadowAndSkirt.ellipse(0, 2, 82, 24).stroke({ width: 1.5, color: 0xfde68a, alpha: 0.65 });

  // Trunk with bark grain
  shadowAndSkirt.roundRect(-20, -60, 40, 64, 7).fill(0x633f28);
  shadowAndSkirt.roundRect(0, -60, 20, 64, 5).fill(0x4c2f1d);
  shadowAndSkirt
    .moveTo(-10, -48)
    .lineTo(-10, -10)
    .moveTo(-3, -54)
    .lineTo(-3, -6)
    .stroke({ width: 2, color: 0x4a2d1b, alpha: 0.45 });
  bodyLayer.addChild(shadowAndSkirt);

  // Five richly sculpted 2.5D pine tiers from bottom to top
  const tiers = [
    { baseY: -44, width: 298, height: 114, dark: 0x154632, mid: 0x1e6346, light: 0x2a805b },
    { baseY: -120, width: 248, height: 104, dark: 0x174f39, mid: 0x216b4d, light: 0x2e8963 },
    { baseY: -192, width: 198, height: 94, dark: 0x19573f, mid: 0x257454, light: 0x34946c },
    { baseY: -258, width: 148, height: 84, dark: 0x1c6045, mid: 0x287e5b, light: 0x39a076 },
    { baseY: -316, width: 98, height: 74, dark: 0x1f684b, mid: 0x2d8862, light: 0x40ac80 },
  ];

  const foliage = new Graphics();
  const garlands = new Graphics();

  for (const t of tiers) {
    const hw = t.width / 2;
    const tipY = t.baseY - t.height;

    // Under-tier contact shadow
    foliage.ellipse(0, t.baseY + 5, hw * 0.88, 19).fill({ color: 0x0b291d, alpha: 0.36 });

    // Right shaded bough slope with curved lower hem
    foliage
      .moveTo(0, tipY)
      .quadraticCurveTo(hw * 0.56, t.baseY - t.height * 0.46, hw * 0.96, t.baseY - 4)
      .quadraticCurveTo(hw * 0.52, t.baseY + 14, 0, t.baseY + 16)
      .closePath()
      .fill(t.dark);

    // Left sunlit bough slope
    foliage
      .moveTo(0, tipY)
      .quadraticCurveTo(-hw * 0.56, t.baseY - t.height * 0.46, -hw * 0.96, t.baseY - 4)
      .quadraticCurveTo(-hw * 0.52, t.baseY + 14, 0, t.baseY + 16)
      .closePath()
      .fill(t.mid);

    // Sculpted center bough highlight ridge
    foliage
      .moveTo(0, tipY + 6)
      .quadraticCurveTo(-hw * 0.24, t.baseY - t.height * 0.3, -hw * 0.36, t.baseY + 11)
      .quadraticCurveTo(0, t.baseY + 20, hw * 0.26, t.baseY + 9)
      .quadraticCurveTo(hw * 0.14, t.baseY - t.height * 0.32, 0, tipY + 6)
      .closePath()
      .fill(t.light);

    // Natural scalloped snow frosting nestled along lower boughs
    foliage
      .moveTo(-hw * 0.92, t.baseY - 4)
      .quadraticCurveTo(-hw * 0.62, t.baseY + 11, -hw * 0.32, t.baseY + 4)
      .quadraticCurveTo(0, t.baseY + 17, hw * 0.34, t.baseY + 5)
      .quadraticCurveTo(hw * 0.64, t.baseY + 11, hw * 0.92, t.baseY - 4)
      .quadraticCurveTo(hw * 0.68, t.baseY - 13, 0, t.baseY - 3)
      .quadraticCurveTo(-hw * 0.68, t.baseY - 13, -hw * 0.92, t.baseY - 4)
      .closePath()
      .fill({ color: 0xf4f8ff, alpha: 0.8 });

    // Golden garland strictly bounded inside tier slope
    const anchorY = t.baseY - t.height * 0.28;
    const progress = (anchorY - tipY) / (t.height - 4);
    const tierHalfAtAnchor = hw * 0.9 * progress;
    const garlandHalfW = tierHalfAtAnchor * 0.76;
    const sag = Math.max(8, tierHalfAtAnchor * 0.18);

    garlands
      .moveTo(-garlandHalfW, anchorY - 2)
      .quadraticCurveTo(0, anchorY + sag + 1, garlandHalfW, anchorY - 1)
      .stroke({ width: 4.5, color: 0xc99618, alpha: 0.6, cap: "round" });
    garlands
      .moveTo(-garlandHalfW, anchorY - 3)
      .quadraticCurveTo(0, anchorY + sag, garlandHalfW, anchorY - 2)
      .stroke({ width: 3.2, color: 0xf8d05a, alpha: 0.95, cap: "round" });
  }

  bodyLayer.addChild(foliage, garlands);

  // Glossy ornaments with caps & specular glints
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
    ornaments.rect(o.x - 2, o.y - o.r - 2.2, 4, 2.5).fill(0xeab308);
    ornaments.circle(o.x, o.y, o.r).fill(color);
    ornaments.circle(o.x + o.r * 0.2, o.y + o.r * 0.2, o.r * 0.72).fill({
      color: 0x000000,
      alpha: 0.14,
    });
    ornaments.circle(o.x - o.r * 0.32, o.y - o.r * 0.32, o.r * 0.32).fill({
      color: 0xffffff,
      alpha: 0.75,
    });
  });
  bodyLayer.addChild(ornaments);

  // 24 bright glowing string light bulbs (unfiltered + additive bloom halo)
  const lights: TreeLightBulb[] = [];
  const bulbCoords = [
    { x: -16, y: -346 },
    { x: 12, y: -338 },
    { x: 0, y: -314 },
    { x: -28, y: -292 },
    { x: 4, y: -282 },
    { x: 30, y: -294 },
    { x: -14, y: -252 },
    { x: 20, y: -248 },
    { x: -48, y: -230 },
    { x: -16, y: -220 },
    { x: 20, y: -224 },
    { x: 50, y: -234 },
    { x: -68, y: -160 },
    { x: -30, y: -150 },
    { x: 10, y: -146 },
    { x: 48, y: -152 },
    { x: 78, y: -164 },
    { x: -22, y: -104 },
    { x: 26, y: -104 },
    { x: -88, y: -84 },
    { x: -46, y: -74 },
    { x: -4, y: -70 },
    { x: 40, y: -74 },
    { x: 82, y: -86 },
  ];

  bulbCoords.forEach((b, idx) => {
    const baseColor = BULB_COLORS[idx % BULB_COLORS.length];
    const bulbContainer = new Container();
    bulbContainer.position.set(b.x, b.y);

    const halo = new Graphics();
    halo.blendMode = "add";
    halo.circle(0, 0, 18).fill({ color: baseColor, alpha: 0.14 });
    halo.circle(0, 0, 10).fill({ color: baseColor, alpha: 0.3 });

    const core = new Graphics();
    core.circle(0, 0, 4.4).fill(baseColor);
    core.circle(-0.8, -0.8, 2).fill(0xffffff);

    bulbContainer.addChild(halo, core);
    glowLayer.addChild(bulbContainer);
    lights.push({ graphic: halo, baseColor, phase: idx * 0.65 });
  });

  // Radiant multi-halo golden topper star
  const topperStar = new Container();
  topperStar.position.set(0, -396);
  const starHalo = new Graphics();
  starHalo.blendMode = "add";
  starHalo.circle(0, 0, 48).fill({ color: 0xffd166, alpha: 0.14 });
  starHalo.circle(0, 0, 30).fill({ color: 0xffe48c, alpha: 0.25 });

  const starGraphic = new Graphics();
  starGraphic.star(0, 0, 5, 22, 10, 0).fill(0xffcf40);
  starGraphic.star(0, 0, 5, 14, 6, 0).fill(0xfff5c0);
  topperStar.addChild(starHalo, starGraphic);
  glowLayer.addChild(topperStar);

  return { container, bodyLayer, glowLayer, lights, topperStar };
}

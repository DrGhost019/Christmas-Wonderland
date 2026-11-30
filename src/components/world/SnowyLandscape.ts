import { Container, Graphics } from "pixi.js";
import { WORLD_LOGICAL_HEIGHT, WORLD_LOGICAL_WIDTH } from "./isometricSceneLayout";

export interface SnowyLandscapeScene {
  container: Container;
  skyBackdrop: Graphics;
  worldLayer: Container;
  lanternGlowLayer: Container;
  lanternGlows: Container[];
}

function drawBackgroundPine(g: Graphics, x: number, y: number, scale: number, tint: number): void {
  const tiers = [
    { w: 50, h: 38, dy: -22 },
    { w: 38, h: 34, dy: -44 },
    { w: 26, h: 28, dy: -64 },
  ];

  g.ellipse(x, y + 4 * scale, 24 * scale, 7.5 * scale).fill({ color: 0xb7c9de, alpha: 0.42 });
  g.roundRect(x - 4.5 * scale, y - 15 * scale, 9 * scale, 17 * scale, 2).fill(0x5b4436);

  for (const tier of tiers) {
    const hw = (tier.w * scale) / 2;
    const topY = y + (tier.dy - tier.h) * scale;
    const baseY = y + tier.dy * scale;

    // Darker right depth slope + sunlit left slope
    g.poly([x, topY, x + hw, baseY, x, baseY + 2 * scale]).fill(tint);
    g.poly([x, topY, x - hw, baseY, x, baseY + 2 * scale]).fill(tint + 0x08100c);

    // Organic snow cap along upper slopes
    g.poly([
      x,
      topY,
      x - hw * 0.65,
      topY + tier.h * 0.56 * scale,
      x - hw * 0.14,
      topY + tier.h * 0.44 * scale,
      x + hw * 0.42,
      topY + tier.h * 0.52 * scale,
    ]).fill({ color: 0xf6f9ff, alpha: 0.92 });
  }
}

function createLanternPost(
  propsLayer: Graphics,
  glowLayer: Container,
  x: number,
  y: number,
  scale = 1
): Container {
  // Ground shadow
  propsLayer.ellipse(x, y + 3 * scale, 15 * scale, 5.5 * scale).fill({
    color: 0x9cb4cf,
    alpha: 0.44,
  });

  // Detailed timber post + brace + crossbar
  propsLayer.roundRect(x - 4.5 * scale, y - 62 * scale, 9 * scale, 64 * scale, 2.5).fill(0x6b4730);
  propsLayer.roundRect(x, y - 62 * scale, 4.5 * scale, 64 * scale, 2).fill(0x553624);
  propsLayer.roundRect(x - 4.5 * scale, y - 62 * scale, 26 * scale, 6.5 * scale, 2.5).fill(0x5c3d2a);
  propsLayer
    .moveTo(x + 3 * scale, y - 46 * scale)
    .lineTo(x + 15 * scale, y - 56 * scale)
    .stroke({ width: 3.5 * scale, color: 0x5c3d2a, cap: "round" });

  // Hanging lantern frame
  const lx = x + 17.5 * scale;
  const ly = y - 48 * scale;
  propsLayer.moveTo(lx, y - 55.5 * scale).lineTo(lx, ly).stroke({ width: 2, color: 0x3b3532 });
  propsLayer.roundRect(lx - 7.5 * scale, ly, 15 * scale, 17 * scale, 3).fill(0x3a2f2a);
  propsLayer.poly([lx - 10 * scale, ly, lx, ly - 7.5 * scale, lx + 10 * scale, ly]).fill(0x2f2826);
  // Snow cap on lantern roof
  propsLayer.poly([lx - 8 * scale, ly - 1, lx, ly - 8 * scale, lx + 8 * scale, ly - 1]).fill({
    color: 0xf4f8ff,
    alpha: 0.9,
  });

  // Unfiltered additive glow container so BOTH lanterns truly illuminate the night!
  const glow = new Container();
  glow.position.set(lx, ly + 8.5 * scale);

  const halo = new Graphics();
  halo.blendMode = "add";
  // Soft radial bloom onto air and snow below
  for (const [radius, alpha] of [
    [48 * scale, 0.08],
    [32 * scale, 0.14],
    [18 * scale, 0.28],
  ]) {
    halo.circle(0, 0, radius).fill({ color: 0xffc857, alpha });
  }
  // Warm light pool cast onto snow ground below the lantern
  halo.ellipse(0, 48 * scale, 34 * scale, 12 * scale).fill({
    color: 0xffd166,
    alpha: 0.16,
  });

  // Bright glass pane & flame core (normal blend so glass stays crisp & bright)
  const glass = new Graphics();
  glass.roundRect(-5.5 * scale, -6.5 * scale, 11 * scale, 13 * scale, 2).fill(0xffdf7a);
  glass.circle(0, 0, 3.2 * scale).fill(0xfffbeb);

  glow.addChild(halo, glass);
  glowLayer.addChild(glow);
  return glow;
}

/**
 * Builds the seamless single-palette 2.5D snowy landscape with natural alpine hills,
 * detailed pines, and two brightly lit wooden lantern posts.
 */
export function createSnowyLandscape(): SnowyLandscapeScene {
  const container = new Container();
  const skyBackdrop = new Graphics();
  const worldLayer = new Container();
  const lanternGlowLayer = new Container();
  const lanternGlows: Container[] = [];

  skyBackdrop
    .rect(-800, -600, WORLD_LOGICAL_WIDTH + 1600, WORLD_LOGICAL_HEIGHT + 1200)
    .fill(0xcfe4f7);

  // Layered mountain ridges with sunlit/shaded alpine facets
  const farHills = new Graphics();
  farHills
    .poly([
      -700, 505,
      -260, 400,
      140, 458,
      480, 384,
      860, 446,
      1210, 392,
      1650, 460,
      2200, 505,
      2200, 1200,
      -700, 1200,
    ])
    .fill(0xd6e6f6);
  farHills
    .poly([
      -700, 540,
      -120, 456,
      280, 506,
      690, 440,
      1060, 502,
      1480, 450,
      2200, 530,
      2200, 1200,
      -700, 1200,
    ])
    .fill(0xe6f0fb);

  // Seamless rolling snow ground
  const ground = new Graphics();
  ground
    .rect(-800, 495, WORLD_LOGICAL_WIDTH + 1600, 950)
    .fill(0xf3f7fd);

  ground
    .poly([
      -800, 520,
      -200, 496,
      360, 514,
      880, 492,
      1440, 512,
      2200, 496,
      2200, 1400,
      -800, 1400,
    ])
    .fill(0xf8fbff);

  // Distant winter pines framing outer background
  const distantPines = new Graphics();
  const pinePositions = [
    { x: 70, y: 500, s: 1.0, c: 0x2a574d },
    { x: 150, y: 482, s: 0.82, c: 0x316459 },
    { x: 470, y: 486, s: 0.72, c: 0x397063 },
    { x: 540, y: 476, s: 0.65, c: 0x3f7b6c },
    { x: 1215, y: 492, s: 0.82, c: 0x316459 },
    { x: 1295, y: 486, s: 0.96, c: 0x2a574d },
    { x: 1375, y: 510, s: 1.08, c: 0x244c43 },
  ];
  for (const p of pinePositions) {
    drawBackgroundPine(distantPines, p.x, p.y, p.s, p.c);
  }

  // Cozy wooden lantern posts flanking the two clearings
  const props = new Graphics();
  lanternGlows.push(createLanternPost(props, lanternGlowLayer, 82, 595, 0.95));
  lanternGlows.push(createLanternPost(props, lanternGlowLayer, 1300, 585, 0.98));

  worldLayer.addChild(farHills, ground, distantPines, props);
  container.addChild(skyBackdrop, worldLayer);

  return { container, skyBackdrop, worldLayer, lanternGlowLayer, lanternGlows };
}

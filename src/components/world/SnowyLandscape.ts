import { Container, Graphics } from "pixi.js";
import { TREE_ANCHOR, WORLD_LOGICAL_HEIGHT, WORLD_LOGICAL_WIDTH } from "./isometricSceneLayout";

export interface SnowyLandscapeScene {
  container: Container;
  skyBackdrop: Graphics;
  worldLayer: Container;
}

function drawBackgroundPine(g: Graphics, x: number, y: number, scale: number, tint: number): void {
  const tiers = [
    { w: 46, h: 36, dy: -22 },
    { w: 36, h: 32, dy: -42 },
    { w: 24, h: 26, dy: -60 },
  ];

  g.ellipse(x, y + 4 * scale, 22 * scale, 7 * scale).fill({ color: 0xb7c9de, alpha: 0.45 });
  g.rect(x - 4 * scale, y - 14 * scale, 8 * scale, 16 * scale).fill(0x5b4436);

  for (const tier of tiers) {
    const hw = (tier.w * scale) / 2;
    const topY = y + (tier.dy - tier.h) * scale;
    const baseY = y + tier.dy * scale;

    g.poly([x, topY, x - hw, baseY, x + hw, baseY]).fill(tint);
    // Crisp snow cap on left/top slope
    g.poly([
      x,
      topY,
      x - hw * 0.62,
      topY + tier.h * 0.56 * scale,
      x - hw * 0.12,
      topY + tier.h * 0.44 * scale,
      x + hw * 0.36,
      topY + tier.h * 0.5 * scale,
    ]).fill({ color: 0xf4f8ff, alpha: 0.9 });
  }
}

function drawCozyLanternPost(g: Graphics, x: number, y: number, scale = 1): void {
  g.ellipse(x, y + 3 * scale, 14 * scale, 5 * scale).fill({ color: 0x9cb4cf, alpha: 0.45 });
  // Wooden post
  g.roundRect(x - 4 * scale, y - 58 * scale, 8 * scale, 60 * scale, 2).fill(0x6e4b35);
  // Crossbar
  g.roundRect(x - 4 * scale, y - 58 * scale, 24 * scale, 6 * scale, 2).fill(0x5c3d2a);
  // Lantern housing
  const lx = x + 16 * scale;
  const ly = y - 46 * scale;
  g.moveTo(lx, y - 52 * scale).lineTo(lx, ly).stroke({ width: 2, color: 0x3b3532 });
  // Warm glow halo
  g.circle(lx, ly + 8 * scale, 18 * scale).fill({ color: 0xffd166, alpha: 0.28 });
  g.roundRect(lx - 7 * scale, ly, 14 * scale, 16 * scale, 3).fill(0xffe08a);
  g.roundRect(lx - 7 * scale, ly, 14 * scale, 16 * scale, 3).stroke({ width: 2, color: 0x3f3632 });
  g.poly([lx - 9 * scale, ly, lx, ly - 7 * scale, lx + 9 * scale, ly]).fill(0x3f3632);
}

/**
 * Builds the single-palette 2.5D isometric snowy landscape.
 * Kept neutral-lit so DayNightController can tint and light all 4 times of day smoothly.
 */
export function createSnowyLandscape(): SnowyLandscapeScene {
  const container = new Container();
  const skyBackdrop = new Graphics();
  const worldLayer = new Container();

  // Neutral crisp winter sky base (recolored dynamically in Phase 3)
  skyBackdrop
    .rect(-800, -600, WORLD_LOGICAL_WIDTH + 1600, WORLD_LOGICAL_HEIGHT + 1200)
    .fill(0xcfe4f7);

  // Far mountain ridge silhouettes
  const farHills = new Graphics();
  farHills
    .poly([
      -700, 520,
      -260, 415,
      140, 470,
      480, 395,
      860, 460,
      1210, 405,
      1650, 475,
      2200, 520,
      2200, 1200,
      -700, 1200,
    ])
    .fill(0xd9e8f7);
  farHills
    .poly([
      -700, 555,
      -120, 470,
      280, 520,
      690, 455,
      1060, 515,
      1480, 465,
      2200, 545,
      2200, 1200,
      -700, 1200,
    ])
    .fill(0xe8f1fb);

  // Main snow-covered ground plane
  const ground = new Graphics();
  ground
    .rect(-800, 505, WORLD_LOGICAL_WIDTH + 1600, 950)
    .fill(0xf3f7fd);

  // Soft isometric snow mound / clearing around the tree
  ground
    .ellipse(TREE_ANCHOR.x, TREE_ANCHOR.y + 42, 470, 180)
    .fill(0xe4edf8);
  ground
    .ellipse(TREE_ANCHOR.x, TREE_ANCHOR.y + 34, 445, 165)
    .fill(0xfafcff);

  // Subtle 2.5D bevel edge along the clearing foreground
  ground
    .ellipse(TREE_ANCHOR.x, TREE_ANCHOR.y + 52, 400, 138)
    .stroke({ width: 3, color: 0xd9e6f5, alpha: 0.75 });

  // Distant winter pines framing the left and right edges (away from the central tree)
  const distantPines = new Graphics();
  const pinePositions = [
    { x: 115, y: 520, s: 1.05, c: 0x2f5f55 },
    { x: 195, y: 500, s: 0.85, c: 0x376d61 },
    { x: 265, y: 515, s: 0.72, c: 0x3f796b },
    { x: 1145, y: 512, s: 0.78, c: 0x376d61 },
    { x: 1235, y: 502, s: 0.96, c: 0x2f5f55 },
    { x: 1325, y: 525, s: 1.1, c: 0x295249 },
  ];
  for (const p of pinePositions) {
    drawBackgroundPine(distantPines, p.x, p.y, p.s, p.c);
  }

  // Cozy wooden lantern posts beside the clearing
  const props = new Graphics();
  drawCozyLanternPost(props, 255, 620, 0.95);
  drawCozyLanternPost(props, 1140, 610, 0.95);

  // Gentle snow drifts in the foreground corners
  const foregroundDrifts = new Graphics();
  foregroundDrifts.ellipse(180, 810, 320, 95).fill(0xeaf2fc);
  foregroundDrifts.ellipse(1260, 825, 340, 100).fill(0xeaf2fc);

  worldLayer.addChild(farHills, ground, distantPines, props, foregroundDrifts);
  container.addChild(skyBackdrop, worldLayer);

  return { container, skyBackdrop, worldLayer };
}

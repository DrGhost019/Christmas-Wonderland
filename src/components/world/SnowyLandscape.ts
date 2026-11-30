import { Container, Graphics } from "pixi.js";
import {
  SNOWMAN_ANCHOR,
  TREE_ANCHOR,
  WORLD_LOGICAL_HEIGHT,
  WORLD_LOGICAL_WIDTH,
} from "./isometricSceneLayout";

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
  g.roundRect(x - 4 * scale, y - 58 * scale, 8 * scale, 60 * scale, 2).fill(0x6e4b35);
  g.roundRect(x - 4 * scale, y - 58 * scale, 24 * scale, 6 * scale, 2).fill(0x5c3d2a);

  const lx = x + 16 * scale;
  const ly = y - 46 * scale;
  g.moveTo(lx, y - 52 * scale).lineTo(lx, ly).stroke({ width: 2, color: 0x3b3532 });
  g.circle(lx, ly + 8 * scale, 18 * scale).fill({ color: 0xffd166, alpha: 0.28 });
  g.roundRect(lx - 7 * scale, ly, 14 * scale, 16 * scale, 3).fill(0xffe08a);
  g.roundRect(lx - 7 * scale, ly, 14 * scale, 16 * scale, 3).stroke({ width: 2, color: 0x3f3632 });
  g.poly([lx - 9 * scale, ly, lx, ly - 7 * scale, lx + 9 * scale, ly]).fill(0x3f3632);
}

/**
 * Builds the single-palette 2.5D isometric snowy landscape with two distinct
 * snowy clearings: one for the snowman + unchosen gifts (left) and one for
 * the central Christmas tree + placed wishes (right-center).
 */
export function createSnowyLandscape(): SnowyLandscapeScene {
  const container = new Container();
  const skyBackdrop = new Graphics();
  const worldLayer = new Container();

  skyBackdrop
    .rect(-800, -600, WORLD_LOGICAL_WIDTH + 1600, WORLD_LOGICAL_HEIGHT + 1200)
    .fill(0xcfe4f7);

  // Far mountain ridge silhouettes
  const farHills = new Graphics();
  farHills
    .poly([
      -700, 505,
      -260, 405,
      140, 458,
      480, 388,
      860, 448,
      1210, 395,
      1650, 462,
      2200, 505,
      2200, 1200,
      -700, 1200,
    ])
    .fill(0xd9e8f7);
  farHills
    .poly([
      -700, 540,
      -120, 458,
      280, 506,
      690, 442,
      1060, 502,
      1480, 452,
      2200, 530,
      2200, 1200,
      -700, 1200,
    ])
    .fill(0xe8f1fb);

  // Main snow-covered ground plane
  const ground = new Graphics();
  ground
    .rect(-800, 495, WORLD_LOGICAL_WIDTH + 1600, 950)
    .fill(0xf3f7fd);

  // Left isometric snow clearing beneath the snowman and unchosen gifts
  ground
    .ellipse(SNOWMAN_ANCHOR.x, SNOWMAN_ANCHOR.y + 110, 260, 130)
    .fill(0xe4edf8);
  ground
    .ellipse(SNOWMAN_ANCHOR.x, SNOWMAN_ANCHOR.y + 102, 242, 118)
    .fill(0xfafcff);
  ground
    .ellipse(SNOWMAN_ANCHOR.x, SNOWMAN_ANCHOR.y + 114, 224, 106)
    .stroke({ width: 2.5, color: 0xd9e6f5, alpha: 0.75 });

  // Main isometric snow mound beneath the Christmas tree & placed gifts
  ground
    .ellipse(TREE_ANCHOR.x, TREE_ANCHOR.y + 98, 435, 178)
    .fill(0xe4edf8);
  ground
    .ellipse(TREE_ANCHOR.x, TREE_ANCHOR.y + 90, 412, 165)
    .fill(0xfafcff);
  ground
    .ellipse(TREE_ANCHOR.x, TREE_ANCHOR.y + 105, 384, 146)
    .stroke({ width: 3, color: 0xd9e6f5, alpha: 0.75 });

  // Distant winter pines framing outer background
  const distantPines = new Graphics();
  const pinePositions = [
    { x: 70, y: 500, s: 1.0, c: 0x2f5f55 },
    { x: 150, y: 482, s: 0.82, c: 0x376d61 },
    { x: 470, y: 486, s: 0.72, c: 0x3f796b },
    { x: 540, y: 476, s: 0.65, c: 0x458475 },
    { x: 1215, y: 492, s: 0.82, c: 0x376d61 },
    { x: 1295, y: 486, s: 0.96, c: 0x2f5f55 },
    { x: 1375, y: 510, s: 1.08, c: 0x295249 },
  ];
  for (const p of pinePositions) {
    drawBackgroundPine(distantPines, p.x, p.y, p.s, p.c);
  }

  // Cozy wooden lantern posts flanking the two clearings without obstructing gifts
  const props = new Graphics();
  drawCozyLanternPost(props, 82, 595, 0.92);
  drawCozyLanternPost(props, 1300, 585, 0.95);

  // Foreground corner snow drifts
  const foregroundDrifts = new Graphics();
  foregroundDrifts.ellipse(150, 835, 300, 85).fill(0xeaf2fc);
  foregroundDrifts.ellipse(1290, 845, 320, 90).fill(0xeaf2fc);

  worldLayer.addChild(farHills, ground, distantPines, props, foregroundDrifts);
  container.addChild(skyBackdrop, worldLayer);

  return { container, skyBackdrop, worldLayer };
}

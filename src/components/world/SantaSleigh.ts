import { Container, Graphics } from "pixi.js";
import type { LocalEnvironmentalState } from "@/types/world";
import { WORLD_LOGICAL_WIDTH } from "./isometricSceneLayout";

export interface SantaSleighScene {
  container: Container;
  update: (
    deltaSec: number,
    elapsedSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ) => void;
}

interface AnimatedDeer {
  root: Container;
  legs: Graphics;
  baseX: number;
  baseY: number;
  scale: number;
  phase: number;
  isLead: boolean;
}

const SILHOUETTE_COLOR = 0x071022;

/**
 * Draws a sculpted Victorian sleigh + seated Santa silhouette + gift sack
 * facing right (+X).
 */
function buildOrnateSleighAndSanta(): Graphics {
  const g = new Graphics();

  // Ornate curled runner blades
  g.moveTo(-76, 18)
    .lineTo(-10, 18)
    .bezierCurveTo(6, 18, 16, 10, 14, 1)
    .bezierCurveTo(12, -5, 4, -5, 5, 1)
    .stroke({ width: 2.8, color: SILHOUETTE_COLOR, cap: "round" });

  // Secondary inner curl & runner struts
  g.moveTo(-62, 7)
    .lineTo(-64, 18)
    .moveTo(-42, 7)
    .lineTo(-42, 18)
    .moveTo(-20, 7)
    .lineTo(-18, 18)
    .stroke({ width: 2, color: SILHOUETTE_COLOR });

  // Sculpted sleigh carriage hull with sweeping backrest & front dashboard
  g.moveTo(-74, -14)
    .bezierCurveTo(-78, -22, -66, -24, -60, -14)
    .bezierCurveTo(-54, -4, -34, -2, -22, -4)
    .bezierCurveTo(-12, -5, -4, -14, 2, -16)
    .bezierCurveTo(7, -17, 10, -12, 6, -4)
    .bezierCurveTo(2, 4, -6, 8, -18, 8)
    .lineTo(-60, 8)
    .bezierCurveTo(-69, 8, -73, -4, -74, -14)
    .closePath()
    .fill(SILHOUETTE_COLOR);

  // Overflowing toy sack & gift box corners behind Santa
  g.ellipse(-54, -16, 11, 10).fill(SILHOUETTE_COLOR);
  g.roundRect(-64, -26, 9, 9, 1.5).fill(SILHOUETTE_COLOR);
  g.roundRect(-52, -28, 8, 8, 1.5).fill(SILHOUETTE_COLOR);

  // Seated Santa Claus silhouette: plump coat, arm holding reins, beard & drooping hat
  g.ellipse(-30, -14, 10.5, 11).fill(SILHOUETTE_COLOR); // Torso
  g.circle(-28, -26, 5.5).fill(SILHOUETTE_COLOR); // Head
  // Lush beard silhouette
  g.poly([-25, -24, -18, -22, -21, -15, -28, -18]).fill(SILHOUETTE_COLOR);
  // Santa cap curving backward with pom-pom
  g.moveTo(-34, -28)
    .bezierCurveTo(-32, -37, -23, -38, -22, -30)
    .bezierCurveTo(-28, -32, -36, -30, -39, -24)
    .closePath()
    .fill(SILHOUETTE_COLOR);
  g.circle(-40, -23, 2.3).fill(SILHOUETTE_COLOR);
  // Arm extended forward holding reins
  g.moveTo(-25, -18)
    .quadraticCurveTo(-15, -21, -8, -18)
    .stroke({ width: 3.4, color: SILHOUETTE_COLOR, cap: "round" });

  // Warm tiny lantern glow on the front bow of the sleigh
  g.circle(6, -13, 4.5).fill({ color: 0xfbbf24, alpha: 0.35 });
  g.circle(6, -13, 1.8).fill(0xfef08a);

  return g;
}

/**
 * Draws a single graceful leaping reindeer body (head, arched neck, antlers, torso)
 * without legs so legs can animate smoothly per frame.
 */
function buildReindeerBody(scale: number, isLead: boolean): Graphics {
  const g = new Graphics();

  // Arched torso & chest
  g.moveTo(-14 * scale, 1 * scale)
    .bezierCurveTo(-11 * scale, -7 * scale, 2 * scale, -7 * scale, 9 * scale, -3 * scale)
    .bezierCurveTo(13 * scale, 0, 11 * scale, 5 * scale, 5 * scale, 5.5 * scale)
    .bezierCurveTo(-3 * scale, 5.5 * scale, -10 * scale, 4 * scale, -14 * scale, 1 * scale)
    .closePath()
    .fill(SILHOUETTE_COLOR);

  // Short upright tail
  g.poly([
    -13 * scale, -1 * scale,
    -18 * scale, -5 * scale,
    -15 * scale, 1 * scale,
  ]).fill(SILHOUETTE_COLOR);

  // Graceful neck & sculpted head
  g.moveTo(6 * scale, -2 * scale)
    .bezierCurveTo(9 * scale, -10 * scale, 12 * scale, -14 * scale, 16 * scale, -15 * scale)
    .lineTo(22 * scale, -13.5 * scale) // Muzzle
    .bezierCurveTo(22.5 * scale, -11 * scale, 20 * scale, -9.5 * scale, 16.5 * scale, -9.5 * scale)
    .bezierCurveTo(14 * scale, -5 * scale, 12 * scale, 1 * scale, 8 * scale, 4 * scale)
    .closePath()
    .fill(SILHOUETTE_COLOR);

  // Pointed ear
  g.poly([
    13.5 * scale, -14.5 * scale,
    11 * scale, -19 * scale,
    15.5 * scale, -16 * scale,
  ]).fill(SILHOUETTE_COLOR);

  // Multi-tine branching antlers
  g.moveTo(15 * scale, -15 * scale)
    .bezierCurveTo(13 * scale, -22 * scale, 10 * scale, -26 * scale, 7 * scale, -28 * scale)
    .moveTo(12.5 * scale, -21 * scale)
    .lineTo(16.5 * scale, -25 * scale)
    .moveTo(10.5 * scale, -24.5 * scale)
    .lineTo(13 * scale, -29 * scale)
    .stroke({ width: 1.5 * scale, color: SILHOUETTE_COLOR, cap: "round" });

  // Soft warm Rudolph nose on the lead reindeer
  if (isLead) {
    g.circle(22.8 * scale, -12.6 * scale, 5.5).fill({ color: 0xef4444, alpha: 0.38 });
    g.circle(22.8 * scale, -12.6 * scale, 2).fill(0xff6b6b);
  }

  return g;
}

function drawReindeerLegs(g: Graphics, scale: number, stride: number): void {
  g.clear();
  const frontLift = Math.sin(stride) * 4.5 * scale;
  const hindKick = Math.cos(stride) * 5.5 * scale;

  // Front pair (bent gracefully forward in leap)
  g.moveTo(6.5 * scale, 3 * scale)
    .quadraticCurveTo(12 * scale, 5 * scale + frontLift * 0.4, 15 * scale + frontLift * 0.5, 11 * scale - frontLift * 0.35)
    .moveTo(4.5 * scale, 3.5 * scale)
    .quadraticCurveTo(9 * scale, 7 * scale, 11 * scale - frontLift * 0.4, 13 * scale + frontLift * 0.3)
    .stroke({ width: 2 * scale, color: SILHOUETTE_COLOR, cap: "round" });

  // Hind pair (sweeping back in mid-gallop)
  g.moveTo(-10 * scale, 2 * scale)
    .quadraticCurveTo(-15 * scale, 6 * scale, -20 * scale - hindKick * 0.5, 11 * scale + hindKick * 0.25)
    .moveTo(-8 * scale, 2.5 * scale)
    .quadraticCurveTo(-12 * scale, 7 * scale, -16 * scale + hindKick * 0.35, 13 * scale - hindKick * 0.2)
    .stroke({ width: 2 * scale, color: SILHOUETTE_COLOR, cap: "round" });
}

/**
 * Graceful sculpted Santa Claus, Victorian sleigh, 4 animated leaping reindeer,
 * curved reins, and shimmering magic stardust crossing the twilight/night sky.
 */
export function createSantaSleigh(): SantaSleighScene {
  const container = new Container();
  const root = new Container();
  container.addChild(root);
  root.visible = false;

  const sleighAndSanta = buildOrnateSleighAndSanta();
  const reins = new Graphics();
  const stardust = new Graphics();
  stardust.blendMode = "add";

  // 4 reindeer in staggered 2.5D depth pairs
  const deerSpecs = [
    { x: 46, y: -4, scale: 0.88, phase: 0, isLead: false },
    { x: 56, y: 2, scale: 0.94, phase: 0.8, isLead: false },
    { x: 94, y: -9, scale: 0.92, phase: 1.6, isLead: false },
    { x: 106, y: -3, scale: 1.0, phase: 2.3, isLead: true },
  ];

  const deerList: AnimatedDeer[] = deerSpecs.map((spec) => {
    const deerRoot = new Container();
    deerRoot.position.set(spec.x, spec.y);
    const body = buildReindeerBody(spec.scale, spec.isLead);
    const legs = new Graphics();
    drawReindeerLegs(legs, spec.scale, spec.phase);
    deerRoot.addChild(legs, body);
    return {
      root: deerRoot,
      legs,
      baseX: spec.x,
      baseY: spec.y,
      scale: spec.scale,
      phase: spec.phase,
      isLead: spec.isLead,
    };
  });

  root.addChild(stardust, reins, sleighAndSanta, ...deerList.map((d) => d.root));

  let active = false;
  let direction: 1 | -1 = 1;
  let progress = 0;
  let baseY = 175;
  let timer = 10;
  let nextDelay = 12;
  const flightDuration = 14;

  function update(
    deltaSec: number,
    elapsedSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ): void {
    const allowed = envState === "NIGHTTIME" || envState === "TWILIGHT";
    if (!allowed || reducedMotion) {
      active = false;
      root.visible = false;
      return;
    }

    if (!active) {
      timer += deltaSec;
      if (timer >= nextDelay) {
        timer = 0;
        active = true;
        progress = 0;
        direction = Math.random() > 0.45 ? 1 : -1;
        baseY = 155 + Math.random() * 80;
        root.scale.set(direction * 0.92, 0.92);
        root.visible = true;
        nextDelay = 38 + Math.random() * 32;
      }
      return;
    }

    progress += deltaSec / flightDuration;
    if (progress >= 1) {
      active = false;
      root.visible = false;
      return;
    }

    const startX = direction === 1 ? -280 : WORLD_LOGICAL_WIDTH + 280;
    const endX = direction === 1 ? WORLD_LOGICAL_WIDTH + 280 : -280;
    const x = startX + (endX - startX) * progress;
    const arcLift = Math.sin(progress * Math.PI) * -42;
    const gentleFloat = Math.sin(elapsedSec * 2.8) * 2.5;

    root.position.set(x, baseY + arcLift + gentleFloat);
    root.alpha = envState === "TWILIGHT" ? 0.65 : 0.92;
    // Slight pitch upward on climb, level out on descent
    root.rotation = direction * Math.cos(progress * Math.PI) * -0.055;

    // Animate reindeer gallop & curved reins
    reins.clear();
    for (const d of deerList) {
      const bob = Math.sin(elapsedSec * 7.2 + d.phase) * 2.6;
      d.root.position.y = d.baseY + bob;
      d.root.rotation = Math.cos(elapsedSec * 7.2 + d.phase) * 0.06;
      drawReindeerLegs(d.legs, d.scale, elapsedSec * 7.2 + d.phase);

      const harnessX = d.baseX + 8 * d.scale;
      const harnessY = d.baseY + bob - 5 * d.scale;
      reins
        .moveTo(-8, -18)
        .quadraticCurveTo((harnessX - 8) * 0.5, -10 + bob * 0.5, harnessX, harnessY)
        .stroke({ width: 1, color: SILHOUETTE_COLOR, alpha: 0.65 });
    }

    // Sparkling magic stardust trail
    stardust.clear();
    for (let i = 0; i < 12; i++) {
      const sx = -84 - i * 14;
      const sy = 10 + Math.sin(elapsedSec * 5 + i * 0.9) * 7;
      const alpha = (1 - i / 12) * 0.65;
      const r = 2.4 - i * 0.14;
      stardust.circle(sx, sy, Math.max(0.8, r)).fill({ color: 0xfde68a, alpha });
      if (i % 3 === 0) {
        stardust.circle(sx - 4, sy - 5, 1.1).fill({ color: 0xffffff, alpha: alpha * 0.85 });
      }
    }
  }

  return { container, update };
}

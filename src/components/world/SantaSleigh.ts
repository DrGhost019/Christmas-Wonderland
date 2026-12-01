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

/**
 * Draws a crisp silhouette of Santa Claus, sleigh, gift sack, and 3 reindeer
 * facing right (+X). Flip scale.x = -1 when flying right-to-left.
 */
function buildSleighSilhouette(): Container {
  const root = new Container();
  const g = new Graphics();
  const silhouette = 0x091326;

  // Sleigh runners
  g.moveTo(-58, 12)
    .lineTo(-10, 12)
    .quadraticCurveTo(6, 12, 10, 2)
    .stroke({ width: 2.5, color: silhouette, cap: "round" });
  g.moveTo(-48, 4).lineTo(-48, 12).moveTo(-22, 4).lineTo(-22, 12).stroke({
    width: 2,
    color: silhouette,
  });

  // Sleigh body
  g.poly([
    -56, -8,
    -38, -8,
    -32, -2,
    -6, -2,
    4, -10,
    6, 4,
    -52, 4,
  ]).fill(silhouette);

  // Gift sack & Santa silhouette
  g.circle(-42, -13, 8.5).fill(silhouette);
  g.circle(-24, -12, 7).fill(silhouette); // Santa torso
  g.circle(-23, -21, 4.5).fill(silhouette); // Santa head
  g.poly([-27, -23, -22, -31, -18, -23]).fill(silhouette); // Hat

  // Reins connecting sleigh to reindeer team
  g.moveTo(4, -5).lineTo(94, -8).stroke({ width: 1, color: silhouette, alpha: 0.75 });

  // Three reindeer silhouettes in staggered team formation
  const deerOffsets = [
    { x: 36, y: -2, s: 0.9 },
    { x: 66, y: -5, s: 0.94 },
    { x: 96, y: -8, s: 1.0 }, // Lead reindeer
  ];

  deerOffsets.forEach((d, idx) => {
    const s = d.s;
    // Body
    g.ellipse(d.x, d.y, 9 * s, 4.2 * s).fill(silhouette);
    // Legs
    g.moveTo(d.x - 5 * s, d.y + 2 * s)
      .lineTo(d.x - 9 * s, d.y + 11 * s)
      .moveTo(d.x + 5 * s, d.y + 2 * s)
      .lineTo(d.x + 10 * s, d.y + 10 * s)
      .stroke({ width: 1.8 * s, color: silhouette, cap: "round" });
    // Neck & Head
    g.poly([
      d.x + 5 * s, d.y - 1 * s,
      d.x + 10 * s, d.y - 10 * s,
      d.x + 15 * s, d.y - 10 * s,
      d.x + 15 * s, d.y - 6 * s,
      d.x + 9 * s, d.y + 2 * s,
    ]).fill(silhouette);
    // Antlers
    g.moveTo(d.x + 11 * s, d.y - 10 * s)
      .lineTo(d.x + 9 * s, d.y - 17 * s)
      .moveTo(d.x + 10 * s, d.y - 14 * s)
      .lineTo(d.x + 14 * s, d.y - 16 * s)
      .stroke({ width: 1.2 * s, color: silhouette, cap: "round" });

    // Subtle warm Rudolph nose glow on the lead reindeer
    if (idx === deerOffsets.length - 1) {
      g.circle(d.x + 16 * s, d.y - 8 * s, 4.5).fill({ color: 0xef4444, alpha: 0.35 });
      g.circle(d.x + 16 * s, d.y - 8 * s, 1.8).fill(0xff6b6b);
    }
  });

  // Subtle golden stardust trail behind the sleigh
  for (let i = 0; i < 6; i++) {
    g.circle(-66 - i * 11, 2 + (i % 2 === 0 ? -3 : 3), 2 - i * 0.22).fill({
      color: 0xfde68a,
      alpha: 0.5 - i * 0.07,
    });
  }

  root.addChild(g);
  return root;
}

/**
 * Occasional Santa Claus and reindeer sleigh gliding across the nighttime/twilight sky.
 */
export function createSantaSleigh(): SantaSleighScene {
  const container = new Container();
  const sleigh = buildSleighSilhouette();
  container.addChild(sleigh);
  sleigh.visible = false;

  let active = false;
  let direction: 1 | -1 = 1;
  let progress = 0;
  let baseY = 175;
  let timer = 10;
  let nextDelay = 15;
  const flightDuration = 13;

  function update(
    deltaSec: number,
    elapsedSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ): void {
    const allowed = envState === "NIGHTTIME" || envState === "TWILIGHT";
    if (!allowed || reducedMotion) {
      active = false;
      sleigh.visible = false;
      return;
    }

    if (!active) {
      timer += deltaSec;
      if (timer >= nextDelay) {
        timer = 0;
        active = true;
        progress = 0;
        direction = Math.random() > 0.5 ? 1 : -1;
        baseY = 155 + Math.random() * 85;
        sleigh.scale.set(direction * 0.95, 0.95);
        sleigh.visible = true;
        nextDelay = 45 + Math.random() * 35;
      }
      return;
    }

    progress += deltaSec / flightDuration;
    if (progress >= 1) {
      active = false;
      sleigh.visible = false;
      return;
    }

    const startX = direction === 1 ? -260 : WORLD_LOGICAL_WIDTH + 260;
    const endX = direction === 1 ? WORLD_LOGICAL_WIDTH + 260 : -260;
    const x = startX + (endX - startX) * progress;
    const arcLift = Math.sin(progress * Math.PI) * -38;
    const gallopBob = Math.sin(elapsedSec * 5.2) * 3.5;

    sleigh.position.set(x, baseY + arcLift + gallopBob);
    sleigh.alpha = envState === "TWILIGHT" ? 0.6 : 0.92;
  }

  return { container, update };
}

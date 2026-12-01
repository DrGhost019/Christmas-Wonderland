import { Container, Graphics } from "pixi.js";
import type { LocalEnvironmentalState } from "@/types/world";

export interface AuroraScene {
  container: Container;
  update: (
    deltaSec: number,
    elapsedSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ) => void;
}

const RIBBON_PALETTES = [
  { color: 0x34d399, baseY: 165, amp: 24, height: 115, alpha: 0.2 },
  { color: 0x38bdf8, baseY: 145, amp: 20, height: 105, alpha: 0.16 },
  { color: 0xa855f7, baseY: 128, amp: 18, height: 95, alpha: 0.14 },
];

/**
 * Occasional Northern Lights (Aurora Borealis) flowing gently across the
 * nighttime/twilight sky behind the mountain ridges.
 */
export function createAuroraBorealis(): AuroraScene {
  const container = new Container();
  container.alpha = 0;

  const ribbons = RIBBON_PALETTES.map((cfg) => {
    const g = new Graphics();
    g.blendMode = "add";
    container.addChild(g);
    return { g, cfg };
  });

  // Start first appearance soon after entering night so visitors experience it naturally
  let cycleTimer = 6;
  let activeRemaining = 0;
  let nextCooldown = 10;
  const activeDuration = 16;

  function drawRibbon(
    g: Graphics,
    color: number,
    baseY: number,
    amp: number,
    height: number,
    alpha: number,
    elapsedSec: number,
    phaseShift: number
  ): void {
    g.clear();
    const startX = -180;
    const endX = 1620;
    const step = 65;

    const topPts: number[] = [];
    const bottomPts: number[] = [];

    for (let x = startX; x <= endX; x += step) {
      const waveA = Math.sin(x * 0.0045 + elapsedSec * 0.55 + phaseShift) * amp;
      const waveB = Math.cos(x * 0.009 - elapsedSec * 0.35 + phaseShift) * (amp * 0.45);
      const yTop = baseY - height + waveA + waveB;
      const yBot = baseY + waveA * 0.5;
      topPts.push(x, yTop);
      bottomPts.unshift(x, yBot);
    }

    g.poly([...topPts, ...bottomPts]).fill({ color, alpha });
    // Soft inner luminous spine
    const midPtsTop: number[] = [];
    const midPtsBot: number[] = [];
    for (let i = 0; i < topPts.length; i += 2) {
      const x = topPts[i];
      const yT = topPts[i + 1] + height * 0.38;
      const yB = yT + height * 0.32;
      midPtsTop.push(x, yT);
      midPtsBot.unshift(x, yB);
    }
    g.poly([...midPtsTop, ...midPtsBot]).fill({ color, alpha: alpha * 0.7 });
  }

  function update(
    deltaSec: number,
    elapsedSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ): void {
    const allowed = envState === "NIGHTTIME" || envState === "TWILIGHT";
    if (!allowed || reducedMotion) {
      container.alpha = Math.max(0, container.alpha - deltaSec * 0.8);
      container.visible = container.alpha > 0.01;
      return;
    }

    if (activeRemaining > 0) {
      activeRemaining -= deltaSec;
      const progress = 1 - Math.max(0, activeRemaining) / activeDuration;
      // Smooth bell fade-in and fade-out
      const envelope =
        progress < 0.2
          ? progress / 0.2
          : progress > 0.78
            ? (1 - progress) / 0.22
            : 1;
      const stateScale = envState === "TWILIGHT" ? 0.48 : 1;
      container.alpha = Math.max(0, Math.min(1, envelope)) * stateScale;
      container.visible = container.alpha > 0.01;

      ribbons.forEach((r, idx) => {
        drawRibbon(
          r.g,
          r.cfg.color,
          r.cfg.baseY,
          r.cfg.amp,
          r.cfg.height,
          r.cfg.alpha,
          elapsedSec,
          idx * 1.4
        );
      });
    } else {
      container.alpha = 0;
      container.visible = false;
      cycleTimer += deltaSec;
      if (cycleTimer >= nextCooldown) {
        cycleTimer = 0;
        activeRemaining = activeDuration;
        nextCooldown = 36 + Math.random() * 28;
      }
    }
  }

  return { container, update };
}

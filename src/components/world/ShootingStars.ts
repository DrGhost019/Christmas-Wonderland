import { Container, Graphics } from "pixi.js";
import type { LocalEnvironmentalState } from "@/types/world";
import { WORLD_LOGICAL_WIDTH } from "./isometricSceneLayout";

export interface ShootingStarsScene {
  container: Container;
  update: (
    deltaSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ) => void;
}

/**
 * Occasional subtle shooting stars streaking across the nighttime sky.
 */
export function createShootingStars(): ShootingStarsScene {
  const container = new Container();
  const streak = new Graphics();
  streak.blendMode = "add";
  streak.visible = false;
  container.addChild(streak);

  let active = false;
  let elapsed = 0;
  let duration = 0.85;
  let startX = 240;
  let startY = 85;
  let vx = 480;
  let vy = 190;
  let cooldown = 5;

  function update(
    deltaSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ): void {
    if (envState !== "NIGHTTIME" || reducedMotion) {
      active = false;
      streak.visible = false;
      return;
    }

    if (!active) {
      cooldown -= deltaSec;
      if (cooldown <= 0) {
        active = true;
        elapsed = 0;
        duration = 0.75 + Math.random() * 0.35;
        const leftToRight = Math.random() > 0.35;
        startX = leftToRight
          ? 120 + Math.random() * (WORLD_LOGICAL_WIDTH * 0.45)
          : WORLD_LOGICAL_WIDTH * 0.55 + Math.random() * 420;
        startY = 45 + Math.random() * 140;
        vx = (leftToRight ? 1 : -1) * (440 + Math.random() * 180);
        vy = 150 + Math.random() * 90;
        cooldown = 7 + Math.random() * 11;
      }
      return;
    }

    elapsed += deltaSec;
    const t = elapsed / duration;
    if (t >= 1) {
      active = false;
      streak.visible = false;
      return;
    }

    const headX = startX + vx * elapsed;
    const headY = startY + vy * elapsed;
    const tailLen = 0.16;
    const tailX = headX - vx * tailLen;
    const tailY = headY - vy * tailLen;

    const fade = t < 0.25 ? t / 0.25 : (1 - t) / 0.75;

    streak.clear();
    streak
      .moveTo(tailX, tailY)
      .lineTo(headX, headY)
      .stroke({ width: 2.2, color: 0xfff7d6, alpha: fade * 0.85, cap: "round" });
    streak.circle(headX, headY, 2.5).fill({ color: 0xffffff, alpha: fade });
    streak.visible = true;
  }

  return { container, update };
}

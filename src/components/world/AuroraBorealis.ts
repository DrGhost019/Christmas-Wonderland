import { BlurFilter, Container, Graphics } from "pixi.js";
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

/**
 * Multi-colored silky Northern Lights (Aurora Borealis) combining emerald green,
 * electric cyan, royal violet, and soft magenta/rose curtains.
 */
export function createAuroraBorealis(): AuroraScene {
  const container = new Container();
  container.alpha = 0;

  const mistContainer = new Container();
  const mistBlur = new BlurFilter({ strength: 15, quality: 2 });
  mistContainer.filters = [mistBlur];
  mistContainer.blendMode = "add";

  const curtainGraphics = new Graphics();
  mistContainer.addChild(curtainGraphics);

  const ribbonEdge = new Graphics();
  ribbonEdge.blendMode = "add";
  ribbonEdge.filters = [new BlurFilter({ strength: 5, quality: 1 })];

  container.addChild(mistContainer, ribbonEdge);

  let cycleTimer = 6;
  let activeRemaining = 0;
  let nextCooldown = 8;
  const activeDuration = 18;

  function drawAuroraCurtains(elapsedSec: number): void {
    curtainGraphics.clear();
    ribbonEdge.clear();

    const startX = -40;
    const endX = 1480;
    const pillarCount = 62;
    const stepX = (endX - startX) / pillarCount;

    const greenRimPoints: number[] = [];
    const violetRimPoints: number[] = [];

    for (let i = 0; i <= pillarCount; i++) {
      const t = i / pillarCount;
      const x = startX + i * stepX;

      const horizontalEnvelope = Math.pow(Math.sin(t * Math.PI), 1.35);
      if (horizontalEnvelope < 0.03) continue;

      const wave1 = Math.sin(t * 4.8 + elapsedSec * 0.38) * 30;
      const wave2 = Math.cos(t * 9.2 - elapsedSec * 0.24) * 14;
      const baseY = 238 - Math.sin(t * Math.PI * 0.9) * 56 + wave1 + wave2;

      // Second interleaved violet/magenta ribbon arc
      const violetWave = Math.cos(t * 5.2 - elapsedSec * 0.34) * 26;
      const violetBaseY = 205 - Math.sin(t * Math.PI * 0.85) * 52 + violetWave;

      greenRimPoints.push(x, baseY);
      violetRimPoints.push(x, violetBaseY);

      const shimmerA = 0.72 + 0.28 * Math.sin(i * 0.75 + elapsedSec * 1.45);
      const shimmerB = 0.7 + 0.3 * Math.cos(i * 0.62 - elapsedSec * 1.2);
      const rayHeight =
        (112 + Math.sin(t * 7.5 - elapsedSec * 0.5) * 32) * horizontalEnvelope * shimmerA;
      const tiltX = -16 - Math.sin(t * 3 + elapsedSec * 0.3) * 10;
      const rayWidth = stepX * 1.75;

      // 1. Emerald-mint lower curtain
      curtainGraphics
        .poly([
          x - rayWidth * 0.5, baseY,
          x + rayWidth * 0.5, baseY,
          x + rayWidth * 0.42 + tiltX * 0.35, baseY - rayHeight * 0.38,
          x - rayWidth * 0.42 + tiltX * 0.35, baseY - rayHeight * 0.38,
        ])
        .fill({ color: 0x22f59e, alpha: 0.12 * horizontalEnvelope * shimmerA });

      // 2. Electric cyan-blue transition band
      curtainGraphics
        .poly([
          x - rayWidth * 0.45 + tiltX * 0.2, baseY - rayHeight * 0.2,
          x + rayWidth * 0.45 + tiltX * 0.2, baseY - rayHeight * 0.2,
          x + rayWidth * 0.35 + tiltX * 0.65, baseY - rayHeight * 0.65,
          x - rayWidth * 0.35 + tiltX * 0.65, baseY - rayHeight * 0.65,
        ])
        .fill({ color: 0x06b6d4, alpha: 0.11 * horizontalEnvelope * shimmerA });

      // 3. Vivid violet & royal purple upper curtain (on interleaved curve)
      const violetHeight = rayHeight * 0.82 * shimmerB;
      curtainGraphics
        .poly([
          x - rayWidth * 0.44, violetBaseY,
          x + rayWidth * 0.44, violetBaseY,
          x + rayWidth * 0.3 + tiltX * 0.7, violetBaseY - violetHeight * 0.72,
          x - rayWidth * 0.3 + tiltX * 0.7, violetBaseY - violetHeight * 0.72,
        ])
        .fill({ color: 0x9333ea, alpha: 0.13 * horizontalEnvelope * shimmerB });

      // 4. Soft magenta-rose high aurora crown
      curtainGraphics
        .poly([
          x - rayWidth * 0.36 + tiltX * 0.45, violetBaseY - violetHeight * 0.42,
          x + rayWidth * 0.36 + tiltX * 0.45, violetBaseY - violetHeight * 0.42,
          x + rayWidth * 0.18 + tiltX, violetBaseY - violetHeight,
          x - rayWidth * 0.18 + tiltX, violetBaseY - violetHeight,
        ])
        .fill({ color: 0xe879f9, alpha: 0.1 * horizontalEnvelope * shimmerB });
    }

    // Crisp luminous emerald fold + violet/pink upper fold filament
    if (greenRimPoints.length >= 4) {
      ribbonEdge.moveTo(greenRimPoints[0], greenRimPoints[1]);
      for (let i = 2; i < greenRimPoints.length; i += 2) {
        ribbonEdge.lineTo(greenRimPoints[i], greenRimPoints[i + 1]);
      }
      ribbonEdge.stroke({ width: 4.5, color: 0x6ee7b7, alpha: 0.22, cap: "round" });
    }

    if (violetRimPoints.length >= 4) {
      ribbonEdge.moveTo(violetRimPoints[0], violetRimPoints[1]);
      for (let i = 2; i < violetRimPoints.length; i += 2) {
        ribbonEdge.lineTo(violetRimPoints[i], violetRimPoints[i + 1]);
      }
      ribbonEdge.stroke({ width: 3.5, color: 0xd8b4fe, alpha: 0.18, cap: "round" });
    }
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
      const envelope =
        progress < 0.2
          ? progress / 0.2
          : progress > 0.78
            ? (1 - progress) / 0.22
            : 1;
      const stateScale = envState === "TWILIGHT" ? 0.52 : 1;
      container.alpha = Math.max(0, Math.min(1, envelope)) * stateScale;
      container.visible = container.alpha > 0.01;
      drawAuroraCurtains(elapsedSec);
    } else {
      container.alpha = 0;
      container.visible = false;
      cycleTimer += deltaSec;
      if (cycleTimer >= nextCooldown) {
        cycleTimer = 0;
        activeRemaining = activeDuration;
        nextCooldown = 28 + Math.random() * 24;
      }
    }
  }

  return { container, update };
}

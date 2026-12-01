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
 * Silky, vertical-curtain Northern Lights (Aurora Borealis) using multi-tier
 * translucent emerald, cyan, and violet light pillars softened with a BlurFilter.
 */
export function createAuroraBorealis(): AuroraScene {
  const container = new Container();
  container.alpha = 0;

  const mistContainer = new Container();
  const mistBlur = new BlurFilter({ strength: 22, quality: 2 });
  mistContainer.filters = [mistBlur];
  mistContainer.blendMode = "add";

  const curtainGraphics = new Graphics();
  mistContainer.addChild(curtainGraphics);

  // Subtle sharper glowing lower edge filament
  const ribbonEdge = new Graphics();
  ribbonEdge.blendMode = "add";
  const edgeBlur = new BlurFilter({ strength: 6, quality: 1 });
  ribbonEdge.filters = [edgeBlur];

  container.addChild(mistContainer, ribbonEdge);

  let cycleTimer = 6;
  let activeRemaining = 0;
  let nextCooldown = 8;
  const activeDuration = 18;

  function drawAuroraCurtains(elapsedSec: number): void {
    curtainGraphics.clear();
    ribbonEdge.clear();

    const startX = -60;
    const endX = 1480;
    const pillarCount = 58;
    const stepX = (endX - startX) / pillarCount;

    const lowerRimPoints: number[] = [];

    for (let i = 0; i <= pillarCount; i++) {
      const t = i / pillarCount;
      const x = startX + i * stepX;

      // Taper smoothly to zero at both horizontal ends
      const horizontalEnvelope = Math.pow(Math.sin(t * Math.PI), 1.35);
      if (horizontalEnvelope < 0.03) continue;

      // Sweeping organic curve across the upper sky
      const wave1 = Math.sin(t * 4.8 + elapsedSec * 0.38) * 32;
      const wave2 = Math.cos(t * 9.2 - elapsedSec * 0.24) * 14;
      const baseY = 235 - Math.sin(t * Math.PI * 0.9) * 58 + wave1 + wave2;

      lowerRimPoints.push(x, baseY);

      // Dynamic vertical height & shimmer per light ray
      const shimmer = 0.72 + 0.28 * Math.sin(i * 0.75 + elapsedSec * 1.45);
      const rayHeight = (105 + Math.sin(t * 7.5 - elapsedSec * 0.5) * 32) * horizontalEnvelope * shimmer;
      const tiltX = -16 - Math.sin(t * 3 + elapsedSec * 0.3) * 10;
      const rayWidth = stepX * 1.75;

      // Lower emerald-mint luminous curtain
      curtainGraphics
        .poly([
          x - rayWidth * 0.5, baseY,
          x + rayWidth * 0.5, baseY,
          x + rayWidth * 0.42 + tiltX * 0.45, baseY - rayHeight * 0.48,
          x - rayWidth * 0.42 + tiltX * 0.45, baseY - rayHeight * 0.48,
        ])
        .fill({ color: 0x2ef2a4, alpha: 0.14 * horizontalEnvelope * shimmer });

      // Mid cyan-teal glow
      curtainGraphics
        .poly([
          x - rayWidth * 0.45 + tiltX * 0.25, baseY - rayHeight * 0.25,
          x + rayWidth * 0.45 + tiltX * 0.25, baseY - rayHeight * 0.25,
          x + rayWidth * 0.35 + tiltX * 0.78, baseY - rayHeight * 0.78,
          x - rayWidth * 0.35 + tiltX * 0.78, baseY - rayHeight * 0.78,
        ])
        .fill({ color: 0x22d3ee, alpha: 0.1 * horizontalEnvelope * shimmer });

      // High upper violet-magenta crown
      curtainGraphics
        .poly([
          x - rayWidth * 0.36 + tiltX * 0.55, baseY - rayHeight * 0.55,
          x + rayWidth * 0.36 + tiltX * 0.55, baseY - rayHeight * 0.55,
          x + rayWidth * 0.2 + tiltX, baseY - rayHeight,
          x - rayWidth * 0.2 + tiltX, baseY - rayHeight,
        ])
        .fill({ color: 0xa855f7, alpha: 0.08 * horizontalEnvelope * shimmer });
    }

    // Soft bright emerald filament tracing the lower fold of the curtain
    if (lowerRimPoints.length >= 4) {
      ribbonEdge.moveTo(lowerRimPoints[0], lowerRimPoints[1]);
      for (let i = 2; i < lowerRimPoints.length; i += 2) {
        ribbonEdge.lineTo(lowerRimPoints[i], lowerRimPoints[i + 1]);
      }
      ribbonEdge.stroke({ width: 5, color: 0x6ee7b7, alpha: 0.22, cap: "round" });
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
      const stateScale = envState === "TWILIGHT" ? 0.5 : 1;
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

import { ColorMatrixFilter, Container, Graphics } from "pixi.js";
import { lerpColor, type DayNightPalette } from "@/lib/utils/solarTimes";
import type { ChristmasTreeScene } from "./ChristmasTree";
import { WORLD_LOGICAL_HEIGHT, WORLD_LOGICAL_WIDTH } from "./isometricSceneLayout";

export interface DayNightSceneTargets {
  skyBackdrop: Graphics;
  skyDecorContainer: Container;
  litContainers: Container[];
  tree: ChristmasTreeScene;
  lanternGlows: Container[];
  renderResolution: number;
}

export interface DayNightPixiController {
  applyVisuals: (
    palette: DayNightPalette,
    sunProgress: number,
    moonProgress: number
  ) => void;
  stepAmbientSky: (elapsedSec: number) => void;
}

interface CloudSprite {
  container: Container;
  body: Graphics;
  baseX: number;
  baseY: number;
  speed: number;
}

interface StarDot {
  graphic: Graphics;
  phase: number;
  baseAlpha: number;
}

const SKY_LEFT = -900;
const SKY_WIDTH = WORLD_LOGICAL_WIDTH + 1800;
const SKY_TOP = -650;
const SKY_BOTTOM = 620;
const SKY_BANDS = 40;

/**
 * Draws a smooth, single-contour fluffy cloud silhouette (no overlapping internal shapes)
 * so opacity fading at any hour never reveals circular seams.
 */
function drawUnifiedCloud(g: Graphics, scale: number): void {
  const s = scale;
  g.moveTo(-58 * s, 14 * s)
    .bezierCurveTo(-72 * s, 14 * s, -74 * s, -6 * s, -54 * s, -8 * s)
    .bezierCurveTo(-50 * s, -26 * s, -28 * s, -30 * s, -16 * s, -18 * s)
    .bezierCurveTo(-6 * s, -38 * s, 26 * s, -38 * s, 34 * s, -16 * s)
    .bezierCurveTo(52 * s, -20 * s, 68 * s, -8 * s, 62 * s, 8 * s)
    .bezierCurveTo(68 * s, 14 * s, 60 * s, 18 * s, 48 * s, 18 * s)
    .lineTo(-48 * s, 18 * s)
    .bezierCurveTo(-55 * s, 18 * s, -58 * s, 16 * s, -58 * s, 14 * s)
    .closePath()
    .fill(0xffffff);
}

/**
 * Central PixiJS controller for HiDPI ColorMatrixFilter tinting, smooth sky gradients,
 * unified cloud silhouettes, sun/moon arcs, stars, and additive tree + lantern lights.
 */
export function createDayNightController(
  targets: DayNightSceneTargets
): DayNightPixiController {
  const {
    skyBackdrop,
    skyDecorContainer,
    litContainers,
    tree,
    lanternGlows,
    renderResolution,
  } = targets;

  // Match renderer HiDPI resolution & antialiasing so filters never blur artwork
  const worldFilter = new ColorMatrixFilter();
  worldFilter.resolution = renderResolution;
  worldFilter.antialias = "on";

  for (const c of litContainers) {
    c.filters = [worldFilter];
  }

  // Stars layer with subtle 4-point sparkles on brighter stars
  const starsLayer = new Container();
  const stars: StarDot[] = [];
  for (let i = 0; i < 72; i++) {
    const sx = ((i * 227) % 1920) - 240;
    const sy = ((i * 113) % 415) - 35;
    const radius = i % 6 === 0 ? 2.1 : i % 2 === 0 ? 1.45 : 1.05;
    const star = new Graphics();
    const starColor = i % 7 === 0 ? 0xffe8a3 : 0xffffff;
    star.circle(sx, sy, radius).fill(starColor);
    if (i % 9 === 0) {
      star
        .moveTo(sx - 5.5, sy)
        .lineTo(sx + 5.5, sy)
        .moveTo(sx, sy - 5.5)
        .lineTo(sx, sy + 5.5)
        .stroke({ width: 1, color: starColor, alpha: 0.75 });
    }
    starsLayer.addChild(star);
    stars.push({
      graphic: star,
      phase: i * 0.65,
      baseAlpha: 0.45 + (i % 4) * 0.14,
    });
  }

  // Sun with soft multi-ring radial bloom
  const sunContainer = new Container();
  const sunGraphic = new Graphics();
  for (let r = 82; r >= 34; r -= 8) {
    sunGraphic.circle(0, 0, r).fill({ color: 0xffe484, alpha: 0.05 });
  }
  sunGraphic.circle(0, 0, 31).fill(0xfff4b8);
  sunContainer.addChild(sunGraphic);

  // Moon with soft multi-ring lunar halo
  const moonContainer = new Container();
  const moonGraphic = new Graphics();
  for (let r = 64; r >= 28; r -= 7) {
    moonGraphic.circle(0, 0, r).fill({ color: 0xcfe2ff, alpha: 0.045 });
  }
  moonGraphic.circle(0, 0, 26).fill(0xf8fafc);
  moonGraphic.circle(-7, -5, 4.8).fill({ color: 0xcbd5e1, alpha: 0.42 });
  moonGraphic.circle(8, 7, 3.6).fill({ color: 0xcbd5e1, alpha: 0.35 });
  moonGraphic.circle(5, -9, 2.4).fill({ color: 0xcbd5e1, alpha: 0.32 });
  moonContainer.addChild(moonGraphic);

  // Unified smooth clouds (no overlapping circle seams)
  const cloudsLayer = new Container();
  const clouds: CloudSprite[] = [];
  const cloudSpecs = [
    { x: 165, y: 122, s: 1.05, speed: 6 },
    { x: 525, y: 90, s: 0.85, speed: 4.5 },
    { x: 980, y: 138, s: 1.15, speed: 5.5 },
    { x: 1295, y: 98, s: 0.9, speed: 4 },
  ];
  for (const spec of cloudSpecs) {
    const container = new Container();
    const body = new Graphics();
    drawUnifiedCloud(body, spec.s);
    container.addChild(body);
    container.position.set(spec.x, spec.y);
    cloudsLayer.addChild(container);
    clouds.push({ container, body, baseX: spec.x, baseY: spec.y, speed: spec.speed });
  }

  skyDecorContainer.addChild(starsLayer, sunContainer, moonContainer, cloudsLayer);

  let currentLightIntensity = 0.25;
  let lastSkySignature = "";

  function redrawSkyGradient(palette: DayNightPalette): void {
    const sig = `${palette.skyTop}-${palette.skyMid}-${palette.skyBottom}`;
    if (sig === lastSkySignature) return;
    lastSkySignature = sig;

    skyBackdrop.clear();
    const bandHeight = (SKY_BOTTOM - SKY_TOP) / SKY_BANDS;

    for (let i = 0; i < SKY_BANDS; i++) {
      const t = i / (SKY_BANDS - 1);
      const color =
        t < 0.55
          ? lerpColor(palette.skyTop, palette.skyMid, t / 0.55)
          : lerpColor(palette.skyMid, palette.skyBottom, (t - 0.55) / 0.45);

      skyBackdrop
        .rect(SKY_LEFT, SKY_TOP + i * bandHeight, SKY_WIDTH, bandHeight + 2)
        .fill(color);
    }

    skyBackdrop
      .rect(SKY_LEFT, SKY_BOTTOM - 2, SKY_WIDTH, WORLD_LOGICAL_HEIGHT + 400)
      .fill(palette.skyBottom);
  }

  function applyVisuals(
    palette: DayNightPalette,
    sunProgress: number,
    moonProgress: number
  ): void {
    redrawSkyGradient(palette);

    const [r, g, b] = palette.worldTint;
    const br = palette.worldBrightness;
    worldFilter.matrix = [
      r * br, 0, 0, 0, 0,
      0, g * br, 0, 0, 0,
      0, 0, b * br, 0, 0,
      0, 0, 0, 1, 0,
    ];

    // Keep sun & moon arcs in clear sky away from StarCountdown & tree star
    const sunAngle = Math.PI * (0.08 + sunProgress * 0.84);
    sunContainer.position.set(
      480 - Math.cos(sunAngle) * 340,
      365 - Math.sin(sunAngle) * 235
    );
    sunContainer.alpha = palette.sunOpacity;
    sunContainer.visible = palette.sunOpacity > 0.02;

    const moonAngle = Math.PI * (0.12 + moonProgress * 0.76);
    moonContainer.position.set(
      495 - Math.cos(moonAngle) * 330,
      360 - Math.sin(moonAngle) * 225
    );
    moonContainer.alpha = palette.moonOpacity;
    moonContainer.visible = palette.moonOpacity > 0.02;

    starsLayer.alpha = palette.starOpacity;
    starsLayer.visible = palette.starOpacity > 0.02;

    // Fade clouds smoothly out before night so night sky stays clean and starry
    const effectiveCloudAlpha =
      palette.cloudOpacity > 0.25 ? palette.cloudOpacity : 0;
    cloudsLayer.alpha = effectiveCloudAlpha;
    cloudsLayer.visible = effectiveCloudAlpha > 0.02;
    for (const c of clouds) {
      c.body.tint = palette.cloudTint;
    }

    currentLightIntensity = palette.lightIntensity;

    // Illuminate tree topper star and both lantern posts brightly as darkness deepens
    tree.topperStar.alpha = 0.78 + currentLightIntensity * 0.22;
    for (const glow of lanternGlows) {
      glow.alpha = 0.45 + currentLightIntensity * 0.55;
      glow.scale.set(0.9 + currentLightIntensity * 0.25);
    }
  }

  function stepAmbientSky(elapsedSec: number): void {
    if (cloudsLayer.visible) {
      for (const c of clouds) {
        const span = WORLD_LOGICAL_WIDTH + 400;
        const shifted = ((c.baseX + elapsedSec * c.speed + 200) % span) - 200;
        c.container.position.x = shifted;
        c.container.position.y = c.baseY + Math.sin(elapsedSec * 0.35 + c.baseX) * 3;
      }
    }

    if (starsLayer.visible) {
      for (const s of stars) {
        s.graphic.alpha =
          s.baseAlpha + Math.sin(elapsedSec * 1.8 + s.phase) * 0.24;
      }
    }

    // All tree bulbs glow and twinkle richly
    for (const bulb of tree.lights) {
      const flicker = 0.86 + Math.sin(elapsedSec * 2.6 + bulb.phase) * 0.14;
      bulb.graphic.alpha = (0.55 + currentLightIntensity * 0.45) * flicker;
      bulb.graphic.scale.set(0.95 + currentLightIntensity * 0.35);
    }

    // Subtle warm flame flicker on both lantern glows
    lanternGlows.forEach((glow, idx) => {
      const pulse = 0.94 + Math.sin(elapsedSec * 3.4 + idx * 1.7) * 0.06;
      glow.scale.set((0.9 + currentLightIntensity * 0.25) * pulse);
    });
  }

  return { applyVisuals, stepAmbientSky };
}

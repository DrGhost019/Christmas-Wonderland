import { ColorMatrixFilter, Container, Graphics } from "pixi.js";
import { lerpColor, type DayNightPalette } from "@/lib/utils/solarTimes";
import type { ChristmasTreeScene } from "./ChristmasTree";
import { WORLD_LOGICAL_HEIGHT, WORLD_LOGICAL_WIDTH } from "./isometricSceneLayout";

export interface DayNightSceneTargets {
  skyBackdrop: Graphics;
  skyDecorContainer: Container;
  litContainers: Container[];
  tree: ChristmasTreeScene;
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
  graphic: Graphics;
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
const SKY_BANDS = 28;

function drawCloudShape(g: Graphics, scale: number): void {
  g.ellipse(0, 0, 56 * scale, 18 * scale).fill(0xffffff);
  g.circle(-24 * scale, -8 * scale, 22 * scale).fill(0xffffff);
  g.circle(6 * scale, -14 * scale, 26 * scale).fill(0xffffff);
  g.circle(32 * scale, -6 * scale, 18 * scale).fill(0xffffff);
}

/**
 * Central PixiJS controller for dynamic sky gradients, sun/moon arcs, stars,
 * clouds, ColorMatrixFilter world tinting, and tree light intensity.
 */
export function createDayNightController(
  targets: DayNightSceneTargets
): DayNightPixiController {
  const { skyBackdrop, skyDecorContainer, litContainers, tree } = targets;

  // ColorMatrixFilter adjusts the single-palette 2.5D world across Day/Sunset/Twilight/Night
  const worldFilter = new ColorMatrixFilter();
  for (const c of litContainers) {
    c.filters = [worldFilter];
  }

  // Stars layer
  const starsLayer = new Container();
  const stars: StarDot[] = [];
  for (let i = 0; i < 65; i++) {
    // Deterministic pseudo-random sky distribution
    const sx = ((i * 227) % 1920) - 240;
    const sy = ((i * 113) % 410) - 30;
    const radius = i % 5 === 0 ? 2.2 : i % 2 === 0 ? 1.5 : 1.1;
    const star = new Graphics();
    star.circle(sx, sy, radius).fill(i % 7 === 0 ? 0xffe8a3 : 0xffffff);
    starsLayer.addChild(star);
    stars.push({
      graphic: star,
      phase: i * 0.65,
      baseAlpha: 0.45 + (i % 4) * 0.14,
    });
  }

  // Sun object
  const sunContainer = new Container();
  const sunGraphic = new Graphics();
  sunGraphic.circle(0, 0, 74).fill({ color: 0xffeb99, alpha: 0.22 });
  sunGraphic.circle(0, 0, 48).fill({ color: 0xffe066, alpha: 0.36 });
  sunGraphic.circle(0, 0, 31).fill(0xfff3b0);
  sunContainer.addChild(sunGraphic);

  // Moon object
  const moonContainer = new Container();
  const moonGraphic = new Graphics();
  moonGraphic.circle(0, 0, 58).fill({ color: 0xbfd7ff, alpha: 0.18 });
  moonGraphic.circle(0, 0, 36).fill({ color: 0xdbeafe, alpha: 0.28 });
  moonGraphic.circle(0, 0, 26).fill(0xf8fafc);
  // Subtle crescent / lunar craters
  moonGraphic.circle(-7, -5, 5).fill({ color: 0xcbd5e1, alpha: 0.45 });
  moonGraphic.circle(8, 7, 3.8).fill({ color: 0xcbd5e1, alpha: 0.38 });
  moonGraphic.circle(5, -9, 2.5).fill({ color: 0xcbd5e1, alpha: 0.35 });
  moonContainer.addChild(moonGraphic);

  // Clouds layer
  const cloudsLayer = new Container();
  const clouds: CloudSprite[] = [];
  const cloudSpecs = [
    { x: 160, y: 120, s: 1.05, speed: 6 },
    { x: 520, y: 88, s: 0.85, speed: 4.5 },
    { x: 980, y: 135, s: 1.15, speed: 5.5 },
    { x: 1290, y: 95, s: 0.9, speed: 4 },
  ];
  for (const spec of cloudSpecs) {
    const cg = new Graphics();
    drawCloudShape(cg, spec.s);
    cg.position.set(spec.x, spec.y);
    cloudsLayer.addChild(cg);
    clouds.push({ graphic: cg, baseX: spec.x, baseY: spec.y, speed: spec.speed });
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

    // Fill lower region cleanly under horizon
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

    // Apply tint + brightness matrix to the 2.5D snow world
    const [r, g, b] = palette.worldTint;
    const br = palette.worldBrightness;
    worldFilter.matrix = [
      r * br, 0, 0, 0, 0,
      0, g * br, 0, 0, 0,
      0, 0, b * br, 0, 0,
      0, 0, 0, 1, 0,
    ];

    // Celestial arc positions across the sky
    const sunAngle = Math.PI * (0.08 + sunProgress * 0.84);
    sunContainer.position.set(
      WORLD_LOGICAL_WIDTH * 0.5 - Math.cos(sunAngle) * 560,
      430 - Math.sin(sunAngle) * 320
    );
    sunContainer.alpha = palette.sunOpacity;
    sunContainer.visible = palette.sunOpacity > 0.02;

    const moonAngle = Math.PI * (0.12 + moonProgress * 0.76);
    moonContainer.position.set(
      WORLD_LOGICAL_WIDTH * 0.5 - Math.cos(moonAngle) * 520,
      410 - Math.sin(moonAngle) * 300
    );
    moonContainer.alpha = palette.moonOpacity;
    moonContainer.visible = palette.moonOpacity > 0.02;

    starsLayer.alpha = palette.starOpacity;
    starsLayer.visible = palette.starOpacity > 0.02;

    cloudsLayer.alpha = palette.cloudOpacity;
    cloudsLayer.visible = palette.cloudOpacity > 0.02;
    for (const c of clouds) {
      c.graphic.tint = palette.cloudTint;
    }

    currentLightIntensity = palette.lightIntensity;

    // Scale tree topper star glow & bulbs according to ambient darkness
    tree.topperStar.alpha = 0.75 + currentLightIntensity * 0.25;
  }

  function stepAmbientSky(elapsedSec: number): void {
    // Gentle cloud drift
    for (const c of clouds) {
      const span = WORLD_LOGICAL_WIDTH + 400;
      const shifted = ((c.baseX + elapsedSec * c.speed + 200) % span) - 200;
      c.graphic.position.x = shifted;
      c.graphic.position.y = c.baseY + Math.sin(elapsedSec * 0.35 + c.baseX) * 3;
    }

    // Subtle star shimmer when visible
    if (starsLayer.visible) {
      for (const s of stars) {
        s.graphic.alpha =
          s.baseAlpha + Math.sin(elapsedSec * 1.8 + s.phase) * 0.24;
      }
    }

    // Tree lights glow brighter in Sunset/Twilight/Night and flicker gently
    for (const bulb of tree.lights) {
      const flicker = 0.82 + Math.sin(elapsedSec * 2.6 + bulb.phase) * 0.18;
      bulb.graphic.alpha = (0.38 + currentLightIntensity * 0.62) * flicker;
      bulb.graphic.scale.set(0.9 + currentLightIntensity * 0.25);
    }
  }

  return { applyVisuals, stepAmbientSky };
}

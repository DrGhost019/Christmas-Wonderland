import { Container, Graphics } from "pixi.js";
import { WORLD_LOGICAL_HEIGHT, WORLD_LOGICAL_WIDTH } from "./isometricSceneLayout";

interface SnowflakeParticle {
  graphic: Graphics;
  baseX: number;
  y: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
}

export interface SnowfallScene {
  container: Container;
  update: (deltaSec: number, elapsedSec: number, reducedMotion: boolean) => void;
}

const SNOW_MIN_X = -620;
const SNOW_MAX_X = WORLD_LOGICAL_WIDTH + 620;
const SNOW_MIN_Y = -280;
const SNOW_MAX_Y = WORLD_LOGICAL_HEIGHT + 160;

/**
 * Computes an adaptive snowflake count based on device hardware and motion preferences.
 */
function resolveFlakeCount(isCompactViewport: boolean, reducedMotion: boolean): number {
  if (reducedMotion) return 28;
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
  if (isCompactViewport || cores <= 4) return 90;
  return 165;
}

/**
 * Multi-depth continuous snowfall with varied sizes, speeds, and gentle horizontal sway.
 */
export function createSnowfall(
  isCompactViewport: boolean,
  reducedMotion: boolean
): SnowfallScene {
  const container = new Container();
  const flakes: SnowflakeParticle[] = [];
  const totalCount = resolveFlakeCount(isCompactViewport, reducedMotion);

  const layers = [
    { ratio: 0.45, radiusMin: 1.2, radiusMax: 2.1, speedMin: 26, speedMax: 42, alpha: 0.48 },
    { ratio: 0.35, radiusMin: 2.2, radiusMax: 3.4, speedMin: 44, speedMax: 68, alpha: 0.72 },
    { ratio: 0.2, radiusMin: 3.5, radiusMax: 4.8, speedMin: 68, speedMax: 95, alpha: 0.9 },
  ];

  for (let i = 0; i < totalCount; i++) {
    const r = i / totalCount;
    const layer =
      r < layers[0].ratio
        ? layers[0]
        : r < layers[0].ratio + layers[1].ratio
          ? layers[1]
          : layers[2];

    const seedA = Math.sin(i * 12.9898) * 43758.5453;
    const randA = seedA - Math.floor(seedA);
    const seedB = Math.sin(i * 78.233) * 29431.1234;
    const randB = seedB - Math.floor(seedB);

    const radius = layer.radiusMin + randA * (layer.radiusMax - layer.radiusMin);
    const g = new Graphics();
    g.circle(0, 0, radius).fill({ color: 0xffffff, alpha: layer.alpha });

    const baseX = SNOW_MIN_X + randA * (SNOW_MAX_X - SNOW_MIN_X);
    const y = SNOW_MIN_Y + randB * (SNOW_MAX_Y - SNOW_MIN_Y);
    g.position.set(baseX, y);
    container.addChild(g);

    flakes.push({
      graphic: g,
      baseX,
      y,
      speedY: layer.speedMin + randB * (layer.speedMax - layer.speedMin),
      swayAmp: 10 + randA * 22,
      swayFreq: 0.45 + randB * 0.8,
      phase: randA * Math.PI * 2,
    });
  }

  function update(deltaSec: number, elapsedSec: number, isReduced: boolean): void {
    const motionFactor = isReduced ? 0.25 : 1;
    const spanY = SNOW_MAX_Y - SNOW_MIN_Y;

    for (const f of flakes) {
      f.y += f.speedY * deltaSec * motionFactor;
      if (f.y > SNOW_MAX_Y) {
        f.y -= spanY;
      }

      const driftX = isReduced
        ? 0
        : Math.sin(elapsedSec * f.swayFreq + f.phase) * f.swayAmp;
      f.graphic.position.set(f.baseX + driftX, f.y);
    }
  }

  return { container, update };
}

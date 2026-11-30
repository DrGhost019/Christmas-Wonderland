/**
 * Virtual world coordinate space for the 2.5D Christmas Wonderland diorama.
 * All scene objects position relative to this logical canvas and scale responsively.
 */
export const WORLD_LOGICAL_WIDTH = 1440;
export const WORLD_LOGICAL_HEIGHT = 900;

export const TREE_ANCHOR = {
  x: 720,
  y: 590,
} as const;

export const SNOWMAN_ANCHOR = {
  x: 385,
  y: 615,
} as const;

export interface DioramaViewportTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  isCompactViewport: boolean;
}

/**
 * Computes responsive transform so the centerpiece (tree, snowman, and 32 gifts)
 * stays balanced on desktop, tablet, and portrait mobile viewports without clipping.
 */
export function computeDioramaTransform(
  viewportWidth: number,
  viewportHeight: number
): DioramaViewportTransform {
  const safeW = Math.max(viewportWidth, 320);
  const safeH = Math.max(viewportHeight, 480);
  const aspect = safeW / safeH;
  const isCompactViewport = safeW < 768;

  // On portrait phones, focus tightly around the central 860x760 diorama core
  // rather than shrinking the entire 1440px horizon into tiny pixels.
  const targetSpanW = aspect < 0.85 ? 880 : aspect < 1.2 ? 1120 : WORLD_LOGICAL_WIDTH;
  const targetSpanH = aspect < 0.85 ? 820 : WORLD_LOGICAL_HEIGHT;

  const scale = Math.min(safeW / targetSpanW, safeH / targetSpanH);

  // Keep the tree base (y ~ 590) slightly below screen center on all devices
  const focusWorldX = aspect < 0.9 ? 670 : WORLD_LOGICAL_WIDTH / 2;
  const focusWorldY = aspect < 0.9 ? 470 : WORLD_LOGICAL_HEIGHT / 2;

  return {
    scale,
    offsetX: safeW / 2 - focusWorldX * scale,
    offsetY: safeH / 2 - focusWorldY * scale,
    isCompactViewport,
  };
}

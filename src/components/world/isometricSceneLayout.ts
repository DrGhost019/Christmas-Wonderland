/**
 * Virtual world coordinate space for the 2.5D Christmas Wonderland diorama.
 * Snowman + unchosen gifts sit on the left clearing; the main Christmas tree
 * + placed wishes sit on the right-center clearing with generous separation.
 */
export const WORLD_LOGICAL_WIDTH = 1440;
export const WORLD_LOGICAL_HEIGHT = 900;

export const TREE_ANCHOR = {
  x: 880,
  y: 555,
} as const;

export const SNOWMAN_ANCHOR = {
  x: 270,
  y: 565,
} as const;

export interface DioramaViewportTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  isCompactViewport: boolean;
}

/**
 * Computes responsive transform so both the snowman + unchosen gifts (left)
 * and the Christmas tree + placed gifts (right-center) stay cleanly framed
 * across desktop, tablet, and portrait mobile viewports.
 */
export function computeDioramaTransform(
  viewportWidth: number,
  viewportHeight: number
): DioramaViewportTransform {
  const safeW = Math.max(viewportWidth, 320);
  const safeH = Math.max(viewportHeight, 480);
  const aspect = safeW / safeH;
  const isCompactViewport = safeW < 768;

  const targetSpanW = aspect < 0.85 ? 1200 : aspect < 1.2 ? 1280 : WORLD_LOGICAL_WIDTH;
  const targetSpanH = aspect < 0.85 ? 820 : WORLD_LOGICAL_HEIGHT;

  const scale = Math.min(safeW / targetSpanW, safeH / targetSpanH);

  // Center horizontally between snowman clearing (~270) and tree clearing (~880)
  const focusWorldX = aspect < 0.9 ? 660 : WORLD_LOGICAL_WIDTH / 2;
  const focusWorldY = aspect < 0.9 ? 470 : WORLD_LOGICAL_HEIGHT / 2;

  return {
    scale,
    offsetX: safeW / 2 - focusWorldX * scale,
    offsetY: safeH / 2 - focusWorldY * scale,
    isCompactViewport,
  };
}

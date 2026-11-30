"use client";

import { Application, Container } from "pixi.js";
import { useEffect, useRef } from "react";
import { createChristmasTree } from "./ChristmasTree";
import { createGiftBoxes, type DisplayGiftItem } from "./GiftBoxes";
import { computeDioramaTransform } from "./isometricSceneLayout";
import { createSnowman } from "./Snowman";
import { createSnowyLandscape } from "./SnowyLandscape";

export interface ChristmasWorldProps {
  gifts: DisplayGiftItem[];
  onSelectGift: (gift: DisplayGiftItem) => void;
}

/**
 * Full-viewport 2.5D PixiJS isometric diorama containing:
 * snowy landscape, decorated Christmas tree centerpiece, friendly snowman,
 * and up to 32 depth-sorted gift boxes.
 */
export function ChristmasWorld({ gifts, onSelectGift }: ChristmasWorldProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const giftBoxesRef = useRef<ReturnType<typeof createGiftBoxes> | null>(null);
  const onSelectGiftRef = useRef(onSelectGift);
  const giftsRef = useRef(gifts);

  onSelectGiftRef.current = onSelectGift;
  giftsRef.current = gifts;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let destroyed = false;
    let resizeObserver: ResizeObserver | null = null;
    const app = new Application();

    const setup = async () => {
      await app.init({
        resizeTo: host,
        antialias: true,
        backgroundColor: 0xcfe4f7,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      });

      if (destroyed) {
        app.destroy(true, { children: true });
        return;
      }

      host.innerHTML = "";
      host.appendChild(app.canvas);
      app.canvas.style.display = "block";
      app.canvas.style.width = "100%";
      app.canvas.style.height = "100%";

      const sceneRoot = new Container();
      const landscape = createSnowyLandscape();
      const tree = createChristmasTree();
      const snowman = createSnowman();
      const giftBoxes = createGiftBoxes();
      giftBoxesRef.current = giftBoxes;

      sceneRoot.addChild(
        landscape.container,
        tree.container,
        snowman.container,
        giftBoxes.container
      );
      app.stage.addChild(sceneRoot);

      // Populate initial gift slots
      giftBoxes.setGifts(giftsRef.current, (gift) => onSelectGiftRef.current(gift));

      const applyLayout = () => {
        const w = host.clientWidth || window.innerWidth;
        const h = host.clientHeight || window.innerHeight;
        const transform = computeDioramaTransform(w, h);
        sceneRoot.scale.set(transform.scale);
        sceneRoot.position.set(transform.offsetX, transform.offsetY);
      };

      applyLayout();

      resizeObserver = new ResizeObserver(() => {
        if (!destroyed) applyLayout();
      });
      resizeObserver.observe(host);

      // Subtle living pulse for the topper star in Phase 2
      let elapsed = 0;
      app.ticker.add((ticker) => {
        elapsed += ticker.deltaMS * 0.001;
        const starPulse = 1 + Math.sin(elapsed * 2.2) * 0.05;
        tree.topperStar.scale.set(starPulse);
      });
    };

    void setup();

    return () => {
      destroyed = true;
      giftBoxesRef.current = null;
      resizeObserver?.disconnect();
      if (app.renderer) {
        app.destroy(true, { children: true });
      }
    };
  }, []);

  // Re-render gift slots whenever the gift array updates (e.g., Shuffle or Own Gift toggle)
  useEffect(() => {
    giftBoxesRef.current?.setGifts(gifts, (gift) => onSelectGiftRef.current(gift));
  }, [gifts]);

  return (
    <div
      ref={hostRef}
      className="relative h-full w-full overflow-hidden select-none"
      aria-label="Christmas Wonderland 2.5D Isometric Scene"
    />
  );
}

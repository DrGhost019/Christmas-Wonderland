"use client";

import { Application, Container } from "pixi.js";
import { useEffect, useRef } from "react";
import {
  GIFT_SLOTS_32,
  SNOWMAN_UNCHOSEN_SLOTS,
} from "@/lib/constants/giftStyles";
import { createChristmasTree } from "./ChristmasTree";
import { createGiftBoxes, type DisplayGiftItem } from "./GiftBoxes";
import {
  SNOWMAN_ANCHOR,
  TREE_ANCHOR,
  computeDioramaTransform,
} from "./isometricSceneLayout";
import { createSnowman } from "./Snowman";
import { createSnowyLandscape } from "./SnowyLandscape";

export interface ChristmasWorldProps {
  unchosenGifts: DisplayGiftItem[];
  treeGifts: DisplayGiftItem[];
  onSelectGift: (gift: DisplayGiftItem) => void;
}

/**
 * Full-viewport 2.5D PixiJS isometric diorama:
 * - Left clearing: Friendly snowman + unchosen gift boxes
 * - Right-center clearing: Decorated Christmas tree + submitted wish gifts
 */
export function ChristmasWorld({
  unchosenGifts,
  treeGifts,
  onSelectGift,
}: ChristmasWorldProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const snowmanGiftsRef = useRef<ReturnType<typeof createGiftBoxes> | null>(null);
  const treeGiftsRef = useRef<ReturnType<typeof createGiftBoxes> | null>(null);
  const onSelectGiftRef = useRef(onSelectGift);
  const unchosenGiftsRef = useRef(unchosenGifts);
  const treeGiftsStateRef = useRef(treeGifts);

  onSelectGiftRef.current = onSelectGift;
  unchosenGiftsRef.current = unchosenGifts;
  treeGiftsStateRef.current = treeGifts;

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
      const snowmanGiftGroup = createGiftBoxes();
      const treeGiftGroup = createGiftBoxes();

      snowmanGiftsRef.current = snowmanGiftGroup;
      treeGiftsRef.current = treeGiftGroup;

      sceneRoot.addChild(
        landscape.container,
        tree.container,
        snowman.container,
        snowmanGiftGroup.container,
        treeGiftGroup.container
      );
      app.stage.addChild(sceneRoot);

      snowmanGiftGroup.setGifts(
        unchosenGiftsRef.current,
        SNOWMAN_ANCHOR,
        SNOWMAN_UNCHOSEN_SLOTS,
        (gift) => onSelectGiftRef.current(gift)
      );
      treeGiftGroup.setGifts(
        treeGiftsStateRef.current,
        TREE_ANCHOR,
        GIFT_SLOTS_32,
        (gift) => onSelectGiftRef.current(gift)
      );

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
      snowmanGiftsRef.current = null;
      treeGiftsRef.current = null;
      resizeObserver?.disconnect();
      if (app.renderer) {
        app.destroy(true, { children: true });
      }
    };
  }, []);

  useEffect(() => {
    snowmanGiftsRef.current?.setGifts(
      unchosenGifts,
      SNOWMAN_ANCHOR,
      SNOWMAN_UNCHOSEN_SLOTS,
      (gift) => onSelectGiftRef.current(gift)
    );
  }, [unchosenGifts]);

  useEffect(() => {
    treeGiftsRef.current?.setGifts(
      treeGifts,
      TREE_ANCHOR,
      GIFT_SLOTS_32,
      (gift) => onSelectGiftRef.current(gift)
    );
  }, [treeGifts]);

  return (
    <div
      ref={hostRef}
      className="relative h-full w-full overflow-hidden select-none"
      aria-label="Christmas Wonderland 2.5D Isometric Scene"
    />
  );
}

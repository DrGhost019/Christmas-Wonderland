import { Container, Graphics, Text } from "pixi.js";
import en from "@/locales/en.json";
import type { LocalEnvironmentalState } from "@/types/world";
import { SNOWMAN_ANCHOR } from "./isometricSceneLayout";

export interface SnowmanScene {
  container: Container;
  bodyContainer: Container;
  signContainer: Container;
  leftEye: Graphics;
  rightEye: Graphics;
  updateIdleAndBlink: (
    elapsedSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ) => void;
}

/**
 * Builds the natural, sculpted 2.5D snowman wearing a knit scarf and holding
 * a crisp high-DPI wooden sign in its left hand.
 */
export function createSnowman(): SnowmanScene {
  const container = new Container();
  container.position.set(SNOWMAN_ANCHOR.x, SNOWMAN_ANCHOR.y);

  // Soft multi-ring snow shadow
  const shadow = new Graphics();
  shadow.ellipse(0, 11, 60, 20).fill({ color: 0xb4c9e0, alpha: 0.42 });
  shadow.ellipse(0, 9, 44, 14).fill({ color: 0x9fb8d4, alpha: 0.38 });
  container.addChild(shadow);

  const bodyContainer = new Container();
  container.addChild(bodyContainer);

  const body = new Graphics();
  // Bottom sphere with soft 3D shading
  body.circle(0, -34, 44).fill(0xdbe7f5);
  body.circle(-4, -36, 41).fill(0xedf4fc);
  body.circle(-9, -40, 34).fill(0xfcfdff);

  // Contact shadow under torso
  body.ellipse(0, -68, 26, 7).fill({ color: 0xc2d4ea, alpha: 0.55 });

  // Middle torso sphere
  body.circle(0, -96, 33).fill(0xdbe7f5);
  body.circle(-3, -98, 30.5).fill(0xedf4fc);
  body.circle(-7, -101, 25).fill(0xfcfdff);

  // Faceted coal buttons with tiny specular dots
  for (const by of [-104, -88, -48]) {
    body.circle(-2, by, 3.6).fill(0x232b38);
    body.circle(-3, by - 1, 1.1).fill({ color: 0x94a3b8, alpha: 0.5 });
  }

  // Contact shadow under head
  body.ellipse(0, -124, 20, 5.5).fill({ color: 0xc2d4ea, alpha: 0.5 });

  // Head sphere
  body.circle(0, -146, 25).fill(0xdbe7f5);
  body.circle(-2.5, -147.5, 23).fill(0xedf4fc);
  body.circle(-5.5, -150, 19).fill(0xfcfdff);

  // Snug, curved crimson knit scarf wrapping the neck contour
  body
    .moveTo(-21, -124)
    .quadraticCurveTo(0, -114, 21, -124)
    .quadraticCurveTo(0, -110, -21, -124)
    .fill(0x9e1b24);
  body
    .poly([
      -20, -127,
      -8, -121,
      8, -121,
      20, -127,
      19, -117,
      7, -112,
      -7, -112,
      -19, -117,
    ])
    .fill(0xc92a35);
  body
    .moveTo(-17, -122)
    .quadraticCurveTo(0, -115, 17, -122)
    .stroke({ width: 2, color: 0xf4a261, alpha: 0.8 });
  body
    .poly([4, -115, 16, -116, 20, -87, 9, -85])
    .fill(0xd93843);
  body
    .moveTo(10, -85)
    .lineTo(10, -80)
    .moveTo(14, -85)
    .lineTo(14, -79)
    .moveTo(18, -86)
    .lineTo(18, -80)
    .stroke({ width: 1.5, color: 0xfde2c8 });
  body.circle(10, -117, 6).fill(0xb8222c);

  // Rosy cheeks
  body.circle(-13, -142, 4.5).fill({ color: 0xf48fb1, alpha: 0.58 });
  body.circle(11, -142, 4.5).fill({ color: 0xf48fb1, alpha: 0.58 });

  // Sculpted carrot nose with highlight & shadow
  body.poly([1, -147, 22, -143, 1, -139]).fill(0xea580c);
  body.poly([1, -147, 19, -144.5, 1, -143]).fill(0xfb923c);

  // Warm coal smile
  for (const d of [
    { x: -9, y: -135 },
    { x: -4, y: -132 },
    { x: 2, y: -132 },
    { x: 7, y: -135 },
  ]) {
    body.circle(d.x, d.y, 1.9).fill(0x27303f);
  }

  // Top hat with felt shading, crimson band & holly accent
  body.ellipse(0, -166, 30, 8).fill(0x1f252e);
  body.ellipse(-2, -167, 28, 6.5).fill(0x2c3340);
  body.roundRect(-18, -196, 36, 30, 4).fill(0x262d38);
  body.roundRect(-16, -195, 22, 28, 3).fill(0x323b49);
  body.rect(-18, -175, 36, 7).fill(0xc92a35);
  body.circle(13, -172, 3.2).fill(0xe63946);
  body.circle(17, -169, 2.6).fill(0x229964);

  // Right twig arm (waving/gesturing toward the gifts)
  body
    .moveTo(28, -98)
    .lineTo(52, -110)
    .lineTo(61, -120)
    .stroke({ width: 4, color: 0x6b442a, cap: "round" });
  body
    .moveTo(50, -109)
    .lineTo(59, -102)
    .stroke({ width: 3, color: 0x6b442a, cap: "round" });

  // Left twig arm reaching to grip the handheld sign
  body
    .moveTo(-27, -100)
    .lineTo(-68, -110)
    .stroke({ width: 4, color: 0x6b442a, cap: "round" });

  bodyContainer.addChild(body);

  // Expressive eyes positioned at their own origin so blink scaling stays centered
  const leftEye = new Graphics();
  leftEye.position.set(-9, -152);
  leftEye.circle(0, 0, 2.9).fill(0x1f2937);
  leftEye.circle(-0.8, -0.9, 0.9).fill(0xffffff);

  const rightEye = new Graphics();
  rightEye.position.set(6, -152);
  rightEye.circle(0, 0, 2.9).fill(0x1f2937);
  rightEye.circle(-0.8, -0.9, 0.9).fill(0xffffff);
  bodyContainer.addChild(leftEye, rightEye);

  // Compact high-DPI handheld wooden sign gripped in snowman's left hand
  const signContainer = new Container();
  signContainer.position.set(-72, -112);
  signContainer.rotation = -0.12;

  const signBoard = new Graphics();
  signBoard.roundRect(-3, -6, 6, 26, 3).fill(0x6b442a);
  signBoard.roundRect(-41, -38, 86, 34, 6).fill({ color: 0x3b2416, alpha: 0.18 });
  signBoard.roundRect(-44, -40, 86, 34, 6).fill(0x9c6644);
  signBoard.roundRect(-41, -37, 80, 28, 5).fill(0xfdf3dc);
  signBoard.roundRect(-41, -37, 80, 28, 5).stroke({ width: 1.5, color: 0x7f4f24 });
  signBoard.roundRect(-42, -43, 82, 7, 4).fill(0xf8fbff);

  const signText = new Text({
    text: en.world.snowmanSign,
    resolution: 2,
    style: {
      fontFamily: "system-ui, -apple-system, sans-serif",
      fontSize: 10,
      fontWeight: "700",
      fill: 0x432818,
      align: "center",
      wordWrap: true,
      wordWrapWidth: 74,
    },
  });
  signText.anchor.set(0.5);
  signText.position.set(-1, -23);

  const gripHand = new Graphics();
  gripHand
    .moveTo(2, 2)
    .lineTo(-4, 6)
    .moveTo(4, 5)
    .lineTo(-3, 9)
    .stroke({ width: 3.5, color: 0x6b442a, cap: "round" });

  signContainer.addChild(signBoard, signText, gripHand);
  bodyContainer.addChild(signContainer);

  function updateIdleAndBlink(
    elapsedSec: number,
    envState: LocalEnvironmentalState,
    reducedMotion: boolean
  ): void {
    if (reducedMotion) {
      bodyContainer.scale.set(1, 1);
      bodyContainer.rotation = 0;
      signContainer.rotation = -0.12;
      leftEye.scale.y = 1;
      rightEye.scale.y = 1;
      return;
    }

    // Gentle cozy breathing & subtle sway, calmer at night
    const swaySpeed = envState === "NIGHTTIME" ? 1.1 : 1.55;
    const swayAmp = envState === "DAYTIME" ? 0.018 : 0.012;
    bodyContainer.scale.set(1, 1 + Math.sin(elapsedSec * swaySpeed) * 0.012);
    bodyContainer.rotation = Math.sin(elapsedSec * (swaySpeed * 0.65)) * swayAmp;
    signContainer.rotation = -0.12 + Math.sin(elapsedSec * 1.4) * 0.025;

    // Periodic natural blink every ~4.2 seconds
    const blinkPhase = elapsedSec % 4.2;
    const isBlinking = blinkPhase > 4.04;
    const eyeScaleY = isBlinking ? 0.14 : 1;
    leftEye.scale.y = eyeScaleY;
    rightEye.scale.y = eyeScaleY;
  }

  return {
    container,
    bodyContainer,
    signContainer,
    leftEye,
    rightEye,
    updateIdleAndBlink,
  };
}

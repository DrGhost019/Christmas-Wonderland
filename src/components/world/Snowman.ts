import { Container, Graphics, Text } from "pixi.js";
import en from "@/locales/en.json";
import { SNOWMAN_ANCHOR } from "./isometricSceneLayout";

export interface SnowmanScene {
  container: Container;
  bodyContainer: Container;
  signContainer: Container;
  leftEye: Graphics;
  rightEye: Graphics;
}

/**
 * Builds the friendly 2.5D snowman standing near the Christmas tree,
 * holding a wooden sign reading "Choose a gift box".
 */
export function createSnowman(): SnowmanScene {
  const container = new Container();
  container.position.set(SNOWMAN_ANCHOR.x, SNOWMAN_ANCHOR.y);

  // Soft snow shadow beneath snowman
  const shadow = new Graphics();
  shadow.ellipse(0, 10, 58, 19).fill({ color: 0xc2d4ea, alpha: 0.72 });
  container.addChild(shadow);

  const bodyContainer = new Container();
  container.addChild(bodyContainer);

  const body = new Graphics();
  // Bottom sphere
  body.circle(0, -34, 44).fill(0xe4eef9);
  body.circle(-6, -37, 40).fill(0xfafcff);
  // Middle torso sphere
  body.circle(0, -96, 33).fill(0xe4eef9);
  body.circle(-5, -99, 30).fill(0xfafcff);
  // Coal buttons
  body.circle(-2, -104, 3.6).fill(0x27303f);
  body.circle(-2, -88, 3.6).fill(0x27303f);
  body.circle(-2, -48, 3.6).fill(0x27303f);

  // Cozy crimson knit scarf wrapped around the neck
  body.roundRect(-26, -124, 52, 14, 7).fill(0xc92a35);
  body.roundRect(10, -116, 13, 34, 5).fill(0xa81f29);
  body.roundRect(8, -118, 13, 32, 5).fill(0xd93843);

  // Head sphere
  body.circle(0, -146, 25).fill(0xe4eef9);
  body.circle(-4, -148, 23).fill(0xfafcff);

  // Rosy cheeks
  body.circle(-13, -142, 4.5).fill({ color: 0xf48fb1, alpha: 0.65 });
  body.circle(11, -142, 4.5).fill({ color: 0xf48fb1, alpha: 0.65 });

  // Carrot nose pointing slightly toward the tree
  body.poly([1, -147, 23, -143, 1, -139]).fill(0xf97316);
  body.poly([1, -147, 17, -145, 1, -144]).fill(0xfb923c);

  // Warm coal smile
  const smileDots = [
    { x: -9, y: -135 },
    { x: -4, y: -132 },
    { x: 2, y: -132 },
    { x: 7, y: -135 },
  ];
  for (const d of smileDots) {
    body.circle(d.x, d.y, 1.9).fill(0x27303f);
  }

  // Top hat with crimson band & holly accent
  body.ellipse(0, -166, 30, 8).fill(0x232933);
  body.roundRect(-18, -196, 36, 30, 4).fill(0x2c3340);
  body.rect(-18, -175, 36, 7).fill(0xc92a35);
  body.circle(13, -172, 3.2).fill(0xe63946);
  body.circle(17, -169, 2.6).fill(0x229964);

  // Left twig arm
  body
    .moveTo(-28, -100)
    .lineTo(-56, -114)
    .lineTo(-65, -124)
    .stroke({ width: 4, color: 0x6b442a, cap: "round" });
  body
    .moveTo(-54, -113)
    .lineTo(-62, -104)
    .stroke({ width: 3, color: 0x6b442a, cap: "round" });

  // Right twig arm supporting the wooden sign
  body
    .moveTo(28, -98)
    .lineTo(54, -110)
    .stroke({ width: 4, color: 0x6b442a, cap: "round" });

  bodyContainer.addChild(body);

  // Expressive eyes (separate graphics so Phase 4 can blink smoothly)
  const leftEye = new Graphics();
  leftEye.circle(-9, -152, 2.9).fill(0x1f2937);
  const rightEye = new Graphics();
  rightEye.circle(6, -152, 2.9).fill(0x1f2937);
  bodyContainer.addChild(leftEye, rightEye);

  // Wooden sign held in snowman's hand: "Choose a gift box"
  const signContainer = new Container();
  signContainer.position.set(78, -112);
  signContainer.rotation = -0.06;

  const signBoard = new Graphics();
  // Post
  signBoard.roundRect(-4, 0, 8, 124, 3).fill(0x6b442a);
  // Board drop shadow
  signBoard.roundRect(-58, -42, 120, 48, 8).fill({ color: 0x3b2416, alpha: 0.22 });
  // Board face
  signBoard.roundRect(-62, -46, 120, 48, 8).fill(0x9c6644);
  signBoard.roundRect(-58, -42, 112, 40, 6).fill(0xfdf3dc);
  signBoard.roundRect(-58, -42, 112, 40, 6).stroke({ width: 2, color: 0x7f4f24 });
  // Little snow cap on top of sign
  signBoard.roundRect(-60, -50, 116, 9, 5).fill(0xf8fbff);

  const signText = new Text({
    text: en.world.snowmanSign,
    style: {
      fontFamily: "system-ui, -apple-system, sans-serif",
      fontSize: 13,
      fontWeight: "700",
      fill: 0x432818,
      align: "center",
      wordWrap: true,
      wordWrapWidth: 102,
    },
  });
  signText.anchor.set(0.5);
  signText.position.set(-2, -22);

  signContainer.addChild(signBoard, signText);
  bodyContainer.addChild(signContainer);

  return { container, bodyContainer, signContainer, leftEye, rightEye };
}

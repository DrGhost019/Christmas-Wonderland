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
 * Builds the friendly 2.5D snowman standing near the unchosen gift boxes,
 * wearing a snug curved scarf and holding a compact wooden sign in its left hand.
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
  body.circle(-2, -104, 3.5).fill(0x27303f);
  body.circle(-2, -88, 3.5).fill(0x27303f);
  body.circle(-2, -48, 3.5).fill(0x27303f);

  // Head sphere
  body.circle(0, -146, 25).fill(0xe4eef9);
  body.circle(-4, -148, 23).fill(0xfafcff);

  // Snug, curved crimson knit scarf wrapping the neck contour cleanly
  // Back collar shadow
  body
    .moveTo(-21, -124)
    .quadraticCurveTo(0, -114, 21, -124)
    .quadraticCurveTo(0, -110, -21, -124)
    .fill(0x9e1b24);
  // Main snug neck wrap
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
  // Subtle knit stripe highlight along scarf
  body
    .moveTo(-17, -122)
    .quadraticCurveTo(0, -115, 17, -122)
    .stroke({ width: 2, color: 0xf4a261, alpha: 0.75 });
  // Draped scarf tail resting gently down the torso curve
  body
    .poly([
      4, -115,
      16, -116,
      20, -87,
      9, -85,
    ])
    .fill(0xd93843);
  body
    .moveTo(10, -85)
    .lineTo(10, -80)
    .moveTo(14, -85)
    .lineTo(14, -79)
    .moveTo(18, -86)
    .lineTo(18, -80)
    .stroke({ width: 1.5, color: 0xfde2c8 });
  // Knot circle
  body.circle(10, -117, 6).fill(0xb8222c);

  // Rosy cheeks
  body.circle(-13, -142, 4.5).fill({ color: 0xf48fb1, alpha: 0.65 });
  body.circle(11, -142, 4.5).fill({ color: 0xf48fb1, alpha: 0.65 });

  // Carrot nose
  body.poly([1, -147, 22, -143, 1, -139]).fill(0xf97316);
  body.poly([1, -147, 16, -145, 1, -144]).fill(0xfb923c);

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

  // Expressive eyes
  const leftEye = new Graphics();
  leftEye.circle(-9, -152, 2.9).fill(0x1f2937);
  const rightEye = new Graphics();
  rightEye.circle(6, -152, 2.9).fill(0x1f2937);
  bodyContainer.addChild(leftEye, rightEye);

  // Compact handheld wooden sign gripped in snowman's left hand
  const signContainer = new Container();
  signContainer.position.set(-72, -112);
  signContainer.rotation = -0.12;

  const signBoard = new Graphics();
  // Short handheld wooden handle (no long ground post)
  signBoard.roundRect(-3, -6, 6, 26, 3).fill(0x6b442a);
  // Small shadow
  signBoard.roundRect(-41, -38, 86, 34, 6).fill({ color: 0x3b2416, alpha: 0.18 });
  // Compact wooden board
  signBoard.roundRect(-44, -40, 86, 34, 6).fill(0x9c6644);
  signBoard.roundRect(-41, -37, 80, 28, 5).fill(0xfdf3dc);
  signBoard.roundRect(-41, -37, 80, 28, 5).stroke({ width: 1.5, color: 0x7f4f24 });
  // Delicate snow cap along top of board
  signBoard.roundRect(-42, -43, 82, 7, 4).fill(0xf8fbff);

  const signText = new Text({
    text: en.world.snowmanSign,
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

  // Twig hand gripping over the handle so it looks naturally held
  const gripHand = new Graphics();
  gripHand
    .moveTo(2, 2)
    .lineTo(-4, 6)
    .moveTo(4, 5)
    .lineTo(-3, 9)
    .stroke({ width: 3.5, color: 0x6b442a, cap: "round" });

  signContainer.addChild(signBoard, signText, gripHand);
  bodyContainer.addChild(signContainer);

  return { container, bodyContainer, signContainer, leftEye, rightEye };
}

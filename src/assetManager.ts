/**
 * Lädt alle Bilder für das Spiel.
 * Raum/Türen/Umgebung: PNGs unter ./assets/images/environment/ (Vite public/, ZIP-Abgabe).
 * Spieler/Gegner/Boss: optional horizontale Strips unter ./assets/images/characters/exports/ — sonst prozedural.
 * Pfeil, Stern: Offscreen-Canvases.
 */

import {
  BOSS_CHARACTER_FPS_IDLE,
  BOSS_CHARACTER_FPS_WALK,
  BOSS_CHARACTER_STRIP_FRAME_COUNT,
  ENEMY_CHARACTER_FPS_IDLE,
  ENEMY_CHARACTER_FPS_WALK,
  ENEMY_CHARACTER_STRIP_FRAME_COUNT,
  ENEMY_SPRITE_VARIANT_COUNT,
  PLAYER_CHARACTER_FPS_IDLE,
  PLAYER_CHARACTER_FPS_WALK,
  PLAYER_CHARACTER_STRIP_FRAME_COUNT,
} from "./constants";

/**
 * Relativ zur index.html (Vite kopiert public/ nach dist/, Live Server gleicher Ordner).
 */
const GAME_ASSETS: string = "./assets/";

const roomPngUrl: string = GAME_ASSETS + "images/environment/room.png";
const doorUpPngUrl: string = GAME_ASSETS + "images/environment/door_up.png";
const doorTopClosedPngUrl: string = GAME_ASSETS + "images/environment/door_top_closed.png";
const doorBottomPngUrl: string = GAME_ASSETS + "images/environment/door_bottom.png";
const doorBottomClosedPngUrl: string = GAME_ASSETS + "images/environment/door_bottom_closed.png";
const doorLeftPngUrl: string = GAME_ASSETS + "images/environment/door_left.png";
const doorLeftClosedPngUrl: string = GAME_ASSETS + "images/environment/door_left_closed.png";
const doorRightPngUrl: string = GAME_ASSETS + "images/environment/door_right.png";
const doorRightClosedPngUrl: string = GAME_ASSETS + "images/environment/door_right_closed.png";
const coinPngUrl: string = GAME_ASSETS + "images/environment/coin.png";
const keyPngUrl: string = GAME_ASSETS + "images/environment/key.png";

/**
 * Optionale Export-Strips: Keys müssen mit dem Dateinamen enden (z. B. "player_walk.png").
 * PNGs nach public/assets/images/characters/exports/ legen und hier eintragen.
 */
const characterExportPngUrls: Record<string, string> = {};

/**
 * Horizontaler Sprite-Strip: gleich breite Kacheln, eine Zeile.
 */
export type SpriteClip = {
  sheet: HTMLImageElement;
  frameWidth: number;
  frameHeight: number;
  frameCount: number;
  fpsWalk: number;
  fpsIdle: number;
};

/**
 * Alle Bildressourcen, die das Spiel zeichnen möchte.
 */
export type LoadedGameImages = {
  roomBackground: HTMLImageElement;
  /** Nordwand (oben), offen. */
  doorNorth: HTMLImageElement;
  doorNorthClosed: HTMLImageElement;
  /** Südwand (unten). */
  doorSouth: HTMLImageElement;
  doorSouthClosed: HTMLImageElement;
  /** Westwand (links). */
  doorWest: HTMLImageElement;
  doorWestClosed: HTMLImageElement;
  /** Ostwand (rechts). */
  doorEast: HTMLImageElement;
  doorEastClosed: HTMLImageElement;
  playerWalk: SpriteClip;
  /** Normale Gegner + Diener: zufällige Variante pro Spawn (Index 0 … length-1). */
  enemyWalkVariants: SpriteClip[];
  bossWalk: SpriteClip;
  arrow: HTMLImageElement;
  star: HTMLImageElement;
  coin: HTMLImageElement;
  key: HTMLImageElement;
};

function findExportUrlForBasename(map: Record<string, string>, basename: string): string | null {
  const keys: string[] = Object.keys(map);
  let i: number = 0;
  for (; i < keys.length; i = i + 1) {
    if (keys[i].endsWith(basename)) {
      return map[keys[i]];
    }
  }
  return null;
}

/**
 * Lädt ein Bild von einer URL (klassisches Image-onload).
 */
function loadImageFromUrl(imageUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image: HTMLImageElement = new Image();
    image.onload = (): void => {
      resolve(image);
    };
    image.onerror = (): void => {
      reject(new Error("Bild konnte nicht geladen werden: " + imageUrl));
    };
    image.src = imageUrl;
  });
}

/**
 * Erzeugt ein HTMLImageElement aus einem Canvas-Inhalt (Data-URL).
 */
function createImageFromCanvas(sourceCanvas: HTMLCanvasElement): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const dataUrl: string = sourceCanvas.toDataURL("image/png");
    const image: HTMLImageElement = new Image();
    image.onload = (): void => {
      resolve(image);
    };
    image.onerror = (): void => {
      reject(new Error("Bild aus Canvas konnte nicht geladen werden."));
    };
    image.src = dataUrl;
  });
}

function drawPlayerSpriteOntoCanvas(sizePixel: number, frameIndex: number, frameCount: number): HTMLCanvasElement {
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = sizePixel;
  canvas.height = sizePixel;
  const context: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (context === null) {
    throw new Error("2D-Context für Spieler-Sprite nicht verfügbar.");
  }
  const cx: number = sizePixel / 2;
  const cy: number = sizePixel / 2;
  const s: number = sizePixel;
  const phase: number = frameCount > 0 ? (frameIndex / frameCount) * Math.PI * 2 : 0;
  const stride: number = Math.sin(phase) * s * 0.035;
  const cloakR: number = s * (0.295 + Math.sin(phase + 1) * 0.018);
  context.fillStyle = "rgba(15, 23, 42, 0.22)";
  context.beginPath();
  context.ellipse(cx + stride, cy + s * 0.34, cloakR * 0.55, s * 0.08, 0, 0, Math.PI * 2);
  context.fill();
  const g: CanvasGradient = context.createRadialGradient(cx - s * 0.07, cy - s * 0.09, s * 0.04, cx, cy, cloakR);
  g.addColorStop(0, "#5eead4");
  g.addColorStop(0.38, "#0d9488");
  g.addColorStop(1, "#0f3d3a");
  context.fillStyle = g;
  context.beginPath();
  context.ellipse(cx + stride, cy + s * 0.035, cloakR * 0.86, cloakR * 0.98, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(204, 251, 241, 0.95)";
  context.lineWidth = Math.max(1.5, s * 0.024);
  context.stroke();
  context.fillStyle = "#022c26";
  context.beginPath();
  context.moveTo(cx + stride, cy - cloakR * 0.52);
  context.lineTo(cx - s * 0.2 + stride, cy + s * 0.06);
  context.lineTo(cx + s * 0.2 + stride, cy + s * 0.06);
  context.closePath();
  context.fill();
  context.strokeStyle = "rgba(45, 212, 191, 0.5)";
  context.lineWidth = Math.max(1, s * 0.01);
  context.stroke();
  context.fillStyle = "#ecfdf5";
  context.beginPath();
  context.arc(cx - s * 0.055 + stride, cy - s * 0.018, s * 0.042, 0, Math.PI * 2);
  context.arc(cx + s * 0.055 + stride, cy - s * 0.018, s * 0.042, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#0f766e";
  context.beginPath();
  context.arc(cx - s * 0.055 + stride, cy - s * 0.022, s * 0.016, 0, Math.PI * 2);
  context.arc(cx + s * 0.055 + stride, cy - s * 0.022, s * 0.016, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(153, 246, 228, 0.75)";
  context.lineWidth = Math.max(1, s * 0.012);
  context.beginPath();
  context.moveTo(cx + s * 0.26 + stride, cy + s * 0.015);
  context.lineTo(cx + s * 0.07 + stride, cy - s * 0.025);
  context.stroke();
  return canvas;
}

function drawEnemySpriteOntoCanvasVariant(
  sizePixel: number,
  frameIndex: number,
  frameCount: number,
  variantIndex: number,
): HTMLCanvasElement {
  const palettes: { dark: string; mid: string; glow: string }[] = [
    { dark: "#7f1d1d", mid: "#ef4444", glow: "#fecaca" },
    { dark: "#14532d", mid: "#22c55e", glow: "#bbf7d0" },
    { dark: "#0c4a6e", mid: "#38bdf8", glow: "#e0f2fe" },
    { dark: "#4c1d95", mid: "#a78bfa", glow: "#ede9fe" },
    { dark: "#713f12", mid: "#f59e0b", glow: "#fef3c7" },
  ];
  const pal: { dark: string; mid: string; glow: string } = palettes[variantIndex % palettes.length];
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = sizePixel;
  canvas.height = sizePixel;
  const context: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (context === null) {
    throw new Error("2D-Context für Gegner-Sprite nicht verfügbar.");
  }
  const cx: number = sizePixel / 2;
  const cy: number = sizePixel / 2;
  const s: number = sizePixel;
  const phase: number = frameCount > 0 ? (frameIndex / frameCount) * Math.PI * 2 : 0;
  const wobble: number = 1 + Math.sin(phase) * 0.06;
  const bodyRy: number = s * 0.26 * wobble;
  const bodyRx: number = s * 0.3;
  const g: CanvasGradient = context.createRadialGradient(cx - s * 0.1, cy - s * 0.12, 2, cx, cy + s * 0.06, s * 0.38);
  g.addColorStop(0, pal.glow);
  g.addColorStop(0.35, pal.mid);
  g.addColorStop(1, pal.dark);
  context.fillStyle = g;
  context.beginPath();
  context.ellipse(cx, cy + s * 0.06, bodyRx, bodyRy, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#0f172a";
  context.lineWidth = Math.max(1.8, s * 0.026);
  context.stroke();
  context.fillStyle = "rgba(255, 255, 255, 0.12)";
  context.beginPath();
  context.ellipse(cx - s * 0.06, cy - s * 0.02, bodyRx * 0.55, bodyRy * 0.45, 0, 0, Math.PI * 2);
  context.fill();
  let si: number = 0;
  for (; si < 3; si = si + 1) {
    const ang: number = -Math.PI / 2 + (si - 1) * 0.45 + Math.sin(phase + si) * 0.08;
    const sx: number = cx + Math.cos(ang) * s * 0.12;
    const sy: number = cy - s * 0.18 + Math.sin(ang) * s * 0.06;
    context.fillStyle = pal.mid;
    context.beginPath();
    context.moveTo(sx, sy - s * 0.16);
    context.lineTo(sx - s * 0.08, sy + s * 0.04);
    context.lineTo(sx + s * 0.08, sy + s * 0.04);
    context.closePath();
    context.fill();
    context.strokeStyle = "#0f172a";
    context.lineWidth = Math.max(1, s * 0.02);
    context.stroke();
  }
  context.fillStyle = "#020617";
  const eyeY: number = cy + s * 0.02;
  context.beginPath();
  context.ellipse(cx - s * 0.1, eyeY, s * 0.07, s * 0.09, 0, 0, Math.PI * 2);
  context.ellipse(cx + s * 0.1, eyeY, s * 0.07, s * 0.09, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = pal.glow;
  const glint: number = Math.sin(phase * 3) > 0 ? 1 : 0.55;
  context.globalAlpha = glint;
  context.beginPath();
  context.arc(cx - s * 0.1, eyeY - s * 0.02, s * 0.03, 0, Math.PI * 2);
  context.arc(cx + s * 0.1, eyeY - s * 0.02, s * 0.03, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
  return canvas;
}

function drawBossSpriteOntoCanvas(sizePixel: number, frameIndex: number, frameCount: number): HTMLCanvasElement {
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = sizePixel;
  canvas.height = sizePixel;
  const context: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (context === null) {
    throw new Error("2D-Context für Boss-Sprite nicht verfügbar.");
  }
  const cx: number = sizePixel / 2;
  const cy: number = sizePixel / 2;
  const s: number = sizePixel;
  const phase: number = frameCount > 0 ? (frameIndex / frameCount) * Math.PI * 2 : 0;
  const pulse: number = 0.36 + Math.sin(phase) * 0.04;
  const outerG: CanvasGradient = context.createRadialGradient(cx, cy, s * 0.08, cx, cy, s * 0.46);
  outerG.addColorStop(0, "#fde68a");
  outerG.addColorStop(0.4, "#f97316");
  outerG.addColorStop(1, "#7c2d12");
  context.fillStyle = outerG;
  context.beginPath();
  context.arc(cx, cy, s * pulse, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#451a03";
  context.lineWidth = Math.max(2.5, s * 0.024);
  context.stroke();
  context.strokeStyle = "rgba(254, 215, 170, 0.45)";
  context.lineWidth = Math.max(1, s * 0.012);
  context.beginPath();
  context.arc(cx, cy, s * (pulse * 0.52), -Math.PI * 0.1, Math.PI * 0.35);
  context.stroke();
  context.fillStyle = "rgba(254, 243, 199, 0.35)";
  context.beginPath();
  context.arc(cx, cy, s * (pulse * 0.55), 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "#fdba74";
  context.lineWidth = Math.max(2, s * 0.018);
  context.beginPath();
  context.arc(cx, cy, s * (pulse * 0.55), phase * 0.5, phase * 0.5 + Math.PI * 1.25);
  context.stroke();
  context.fillStyle = "#fff7ed";
  context.beginPath();
  context.arc(cx, cy, s * 0.12, 0, Math.PI * 2);
  context.fill();
  return canvas;
}

function drawArrowSpriteOntoCanvas(widthPixel: number, heightPixel: number): HTMLCanvasElement {
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = widthPixel;
  canvas.height = heightPixel;
  const context: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (context === null) {
    throw new Error("2D-Context für Pfeil-Sprite nicht verfügbar.");
  }
  context.fillStyle = "#facc15";
  context.strokeStyle = "#ca8a04";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(widthPixel - 2, heightPixel / 2);
  context.lineTo(6, 4);
  context.lineTo(6, heightPixel - 4);
  context.closePath();
  context.fill();
  context.stroke();
  return canvas;
}

function drawStarSpriteOntoCanvas(sizePixel: number): HTMLCanvasElement {
  const canvas: HTMLCanvasElement = document.createElement("canvas");
  canvas.width = sizePixel;
  canvas.height = sizePixel;
  const context: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (context === null) {
    throw new Error("2D-Context für Stern-Sprite nicht verfügbar.");
  }
  const centerX: number = sizePixel / 2;
  const centerY: number = sizePixel / 2;
  const outerRadius: number = sizePixel * 0.42;
  const innerRadius: number = sizePixel * 0.18;
  const spikes: number = 5;
  context.beginPath();
  for (let i = 0; i < spikes * 2; i = i + 1) {
    const radius: number = i % 2 === 0 ? outerRadius : innerRadius;
    const angle: number = (Math.PI / spikes) * i - Math.PI / 2;
    const x: number = centerX + Math.cos(angle) * radius;
    const y: number = centerY + Math.sin(angle) * radius;
    if (i === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  }
  context.closePath();
  context.fillStyle = "#22d3ee";
  context.strokeStyle = "#0e7490";
  context.lineWidth = 3;
  context.fill();
  context.stroke();
  return canvas;
}

async function buildSpriteClipFromFrames(
  frameCount: number,
  frameW: number,
  frameH: number,
  fpsWalk: number,
  fpsIdle: number,
  drawCell: (frameIndex: number) => HTMLCanvasElement,
): Promise<SpriteClip> {
  const strip: HTMLCanvasElement = document.createElement("canvas");
  strip.width = frameW * frameCount;
  strip.height = frameH;
  const sctx: CanvasRenderingContext2D | null = strip.getContext("2d");
  if (sctx === null) {
    throw new Error("2D-Context für Sprite-Strip nicht verfügbar.");
  }
  let fi: number = 0;
  for (; fi < frameCount; fi = fi + 1) {
    const cell: HTMLCanvasElement = drawCell(fi);
    sctx.drawImage(cell, fi * frameW, 0);
  }
  const sheet: HTMLImageElement = await createImageFromCanvas(strip);
  return {
    sheet: sheet,
    frameWidth: frameW,
    frameHeight: frameH,
    frameCount: frameCount,
    fpsWalk: fpsWalk,
    fpsIdle: fpsIdle,
  };
}

async function loadSpriteClipFromExportOrFallback(
  basename: string,
  frameCount: number,
  fpsWalk: number,
  fpsIdle: number,
  _expectedFrameW: number,
  _expectedFrameH: number,
  buildFallback: () => Promise<SpriteClip>,
): Promise<SpriteClip> {
  const url: string | null = findExportUrlForBasename(characterExportPngUrls, basename);
  if (url === null) {
    return buildFallback();
  }
  try {
    const sheet: HTMLImageElement = await loadImageFromUrl(url);
    if (sheet.naturalWidth <= 0 || sheet.naturalHeight <= 0) {
      return buildFallback();
    }
    const fw: number = Math.floor(sheet.naturalWidth / frameCount);
    const fh: number = sheet.naturalHeight;
    if (fw <= 0 || fh <= 0) {
      return buildFallback();
    }
    return {
      sheet: sheet,
      frameWidth: fw,
      frameHeight: fh,
      frameCount: frameCount,
      fpsWalk: fpsWalk,
      fpsIdle: fpsIdle,
    };
  } catch {
    return buildFallback();
  }
}

async function loadSpriteClipFromImageUrl(
  imageUrl: string,
  frameCount: number,
  fpsWalk: number,
  fpsIdle: number,
): Promise<SpriteClip> {
  const sheet: HTMLImageElement = await loadImageFromUrl(imageUrl);
  const fw: number = Math.floor(sheet.naturalWidth / frameCount);
  const fh: number = sheet.naturalHeight;
  if (fw <= 0 || fh <= 0) {
    throw new Error("Ungültige Sprite-Strip-Abmessungen: " + imageUrl);
  }
  return {
    sheet: sheet,
    frameWidth: fw,
    frameHeight: fh,
    frameCount: frameCount,
    fpsWalk: fpsWalk,
    fpsIdle: fpsIdle,
  };
}

async function buildEnemyVariantStripFallback(variantIndex: number): Promise<SpriteClip> {
  return buildSpriteClipFromFrames(
    ENEMY_CHARACTER_STRIP_FRAME_COUNT,
    72,
    72,
    ENEMY_CHARACTER_FPS_WALK,
    ENEMY_CHARACTER_FPS_IDLE,
    (fi: number): HTMLCanvasElement =>
      drawEnemySpriteOntoCanvasVariant(72, fi, ENEMY_CHARACTER_STRIP_FRAME_COUNT, variantIndex),
  );
}

/**
 * Lädt je Variante `enemy_walk_<i>.png`, sonst gemeinsames `enemy_walk.png`, sonst prozedurale Strips.
 */
async function loadEnemyWalkVariants(): Promise<SpriteClip[]> {
  const clips: SpriteClip[] = [];
  let anyNumbered: boolean = false;
  let vi: number = 0;
  for (vi = 0; vi < ENEMY_SPRITE_VARIANT_COUNT; vi = vi + 1) {
    const bn: string = "enemy_walk_" + String(vi) + ".png";
    if (findExportUrlForBasename(characterExportPngUrls, bn) !== null) {
      anyNumbered = true;
      break;
    }
  }
  const sharedUrl: string | null = findExportUrlForBasename(characterExportPngUrls, "enemy_walk.png");
  let sharedClip: SpriteClip | null = null;
  if (!anyNumbered && sharedUrl !== null) {
    sharedClip = await loadSpriteClipFromImageUrl(
      sharedUrl,
      ENEMY_CHARACTER_STRIP_FRAME_COUNT,
      ENEMY_CHARACTER_FPS_WALK,
      ENEMY_CHARACTER_FPS_IDLE,
    );
  }
  vi = 0;
  for (; vi < ENEMY_SPRITE_VARIANT_COUNT; vi = vi + 1) {
    const numberedUrl: string | null = findExportUrlForBasename(
      characterExportPngUrls,
      "enemy_walk_" + String(vi) + ".png",
    );
    if (numberedUrl !== null) {
      const c: SpriteClip = await loadSpriteClipFromImageUrl(
        numberedUrl,
        ENEMY_CHARACTER_STRIP_FRAME_COUNT,
        ENEMY_CHARACTER_FPS_WALK,
        ENEMY_CHARACTER_FPS_IDLE,
      );
      clips.push(c);
    } else if (sharedClip !== null) {
      clips.push(sharedClip);
    } else {
      clips.push(await buildEnemyVariantStripFallback(vi));
    }
  }
  return clips;
}

/**
 * Lädt alle Spiel-Bilder parallel.
 */
export async function loadAllGameImages(): Promise<LoadedGameImages> {
  const roomPromise: Promise<HTMLImageElement> = loadImageFromUrl(roomPngUrl);
  const doorNorthPromise: Promise<HTMLImageElement> = loadImageFromUrl(doorUpPngUrl);
  const doorNorthClosedPromise: Promise<HTMLImageElement> = loadImageFromUrl(doorTopClosedPngUrl);
  const doorSouthPromise: Promise<HTMLImageElement> = loadImageFromUrl(doorBottomPngUrl);
  const doorSouthClosedPromise: Promise<HTMLImageElement> = loadImageFromUrl(doorBottomClosedPngUrl);
  const doorWestPromise: Promise<HTMLImageElement> = loadImageFromUrl(doorLeftPngUrl);
  const doorWestClosedPromise: Promise<HTMLImageElement> = loadImageFromUrl(doorLeftClosedPngUrl);
  const doorEastPromise: Promise<HTMLImageElement> = loadImageFromUrl(doorRightPngUrl);
  const doorEastClosedPromise: Promise<HTMLImageElement> = loadImageFromUrl(doorRightClosedPngUrl);

  const playerWalkPromise: Promise<SpriteClip> = loadSpriteClipFromExportOrFallback(
    "player_walk.png",
    PLAYER_CHARACTER_STRIP_FRAME_COUNT,
    PLAYER_CHARACTER_FPS_WALK,
    PLAYER_CHARACTER_FPS_IDLE,
    96,
    96,
    (): Promise<SpriteClip> =>
      buildSpriteClipFromFrames(
        PLAYER_CHARACTER_STRIP_FRAME_COUNT,
        96,
        96,
        PLAYER_CHARACTER_FPS_WALK,
        PLAYER_CHARACTER_FPS_IDLE,
        (fi: number): HTMLCanvasElement =>
          drawPlayerSpriteOntoCanvas(96, fi, PLAYER_CHARACTER_STRIP_FRAME_COUNT),
      ),
  );

  const enemyWalkVariantsPromise: Promise<SpriteClip[]> = loadEnemyWalkVariants();

  const bossWalkPromise: Promise<SpriteClip> = loadSpriteClipFromExportOrFallback(
    "boss_walk.png",
    BOSS_CHARACTER_STRIP_FRAME_COUNT,
    BOSS_CHARACTER_FPS_WALK,
    BOSS_CHARACTER_FPS_IDLE,
    128,
    128,
    (): Promise<SpriteClip> =>
      buildSpriteClipFromFrames(
        BOSS_CHARACTER_STRIP_FRAME_COUNT,
        128,
        128,
        BOSS_CHARACTER_FPS_WALK,
        BOSS_CHARACTER_FPS_IDLE,
        (fi: number): HTMLCanvasElement =>
          drawBossSpriteOntoCanvas(128, fi, BOSS_CHARACTER_STRIP_FRAME_COUNT),
      ),
  );

  const arrowCanvas: HTMLCanvasElement = drawArrowSpriteOntoCanvas(44, 16);
  const starCanvas: HTMLCanvasElement = drawStarSpriteOntoCanvas(72);

  const arrowPromise: Promise<HTMLImageElement> = createImageFromCanvas(arrowCanvas);
  const starPromise: Promise<HTMLImageElement> = createImageFromCanvas(starCanvas);
  const coinPromise: Promise<HTMLImageElement> = loadImageFromUrl(coinPngUrl);
  const keyPromise: Promise<HTMLImageElement> = loadImageFromUrl(keyPngUrl);

  const results = await Promise.all([
    roomPromise,
    doorNorthPromise,
    doorNorthClosedPromise,
    doorSouthPromise,
    doorSouthClosedPromise,
    doorWestPromise,
    doorWestClosedPromise,
    doorEastPromise,
    doorEastClosedPromise,
    playerWalkPromise,
    enemyWalkVariantsPromise,
    bossWalkPromise,
    arrowPromise,
    starPromise,
    coinPromise,
    keyPromise,
  ]);

  const loaded: LoadedGameImages = {
    roomBackground: results[0] as HTMLImageElement,
    doorNorth: results[1] as HTMLImageElement,
    doorNorthClosed: results[2] as HTMLImageElement,
    doorSouth: results[3] as HTMLImageElement,
    doorSouthClosed: results[4] as HTMLImageElement,
    doorWest: results[5] as HTMLImageElement,
    doorWestClosed: results[6] as HTMLImageElement,
    doorEast: results[7] as HTMLImageElement,
    doorEastClosed: results[8] as HTMLImageElement,
    playerWalk: results[9] as SpriteClip,
    enemyWalkVariants: results[10] as SpriteClip[],
    bossWalk: results[11] as SpriteClip,
    arrow: results[12] as HTMLImageElement,
    star: results[13] as HTMLImageElement,
    coin: results[14] as HTMLImageElement,
    key: results[15] as HTMLImageElement,
  };

  console.log("Alle Spiel-Bilder wurden geladen (Raum:", roomPngUrl, ").");
  return loaded;
}

/**
 * Einzelner Bildschirm-Raum (Isaac-Stil): Innen-Rechteck, vier Seiten-Türen, Level-Leiter am Exit.
 */

import {
  DOOR_DEPTH_PIXELS,
  PLAYFIELD_INNER_MIN_HEIGHT_PIXELS,
  PLAYFIELD_INNER_MIN_WIDTH_PIXELS,
  PLAYFIELD_INNER_SIZE_SCALE,
  PLAYFIELD_OUTER_MARGIN_HORIZONTAL_PIXELS,
  PLAYFIELD_OUTER_MARGIN_VERTICAL_PIXELS,
  ROOM_ASSET_REFERENCE_HEIGHT_PIXELS,
  ROOM_ASSET_REFERENCE_WIDTH_PIXELS,
  ROOM_WALKABLE_HEIGHT_PIXELS,
  ROOM_WALKABLE_REF_LEFT_OFFSET_PIXELS,
  ROOM_WALKABLE_REF_LEFT_PIXELS,
  ROOM_WALKABLE_REF_TOP_OFFSET_PIXELS,
  ROOM_WALKABLE_REF_TOP_PIXELS,
  ROOM_WALKABLE_WIDTH_PIXELS,
  ROOM_DOOR_ANCHOR_BOTTOM_X,
  ROOM_DOOR_ANCHOR_BOTTOM_Y,
  ROOM_DOOR_ANCHOR_LEFT_X,
  ROOM_DOOR_ANCHOR_LEFT_Y,
  ROOM_DOOR_ANCHOR_RIGHT_X,
  ROOM_DOOR_ANCHOR_RIGHT_Y,
  ROOM_DOOR_ANCHOR_TOP_X,
  ROOM_DOOR_ANCHOR_TOP_Y,
} from "./constants";
import type {
  AxisAlignedRectangle,
  DoorCardinalDirection,
  FloorLayout,
  Point2D,
  RoomSideDoorImages,
} from "./types";

/** Wie weit der Spieler in die Türen-Zone laufen darf (Raumwechsel / Leiter). */
const DOOR_ENTER_DEPTH_PIXELS = 22;

/** Leiter-Zone etwas tiefer als normale Türe. */
const STAIRS_EXTRA_DEPTH_PIXELS = 10;

/**
 * Innen-Spielbereich: skaliertes Raum.png (contain) im Viewport, zentriert.
 * Der nutzbare Bereich entspricht exakt dem skalierten Raum-Rechteck.
 * @param innerScaleMultiplier Zusätzlicher Faktor auf die Innenskala (Arena größer).
 */
export function computeInnerRoomRectangle(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  innerScaleMultiplier: number = 1,
): AxisAlignedRectangle {
  const baseMarginHorizontal: number = PLAYFIELD_OUTER_MARGIN_HORIZONTAL_PIXELS;
  const baseMarginVertical: number = PLAYFIELD_OUTER_MARGIN_VERTICAL_PIXELS;
  let effectiveBaseMarginHorizontal: number = baseMarginHorizontal;
  let effectiveBaseMarginVertical: number = baseMarginVertical;
  let nominalInnerWidth: number = canvasWidthPixel - 2 * effectiveBaseMarginHorizontal;
  let nominalInnerHeight: number = canvasHeightPixel - 2 * effectiveBaseMarginVertical;
  while (nominalInnerWidth < PLAYFIELD_INNER_MIN_WIDTH_PIXELS && effectiveBaseMarginHorizontal > 8) {
    effectiveBaseMarginHorizontal = effectiveBaseMarginHorizontal - 6;
    nominalInnerWidth = canvasWidthPixel - 2 * effectiveBaseMarginHorizontal;
  }
  while (nominalInnerHeight < PLAYFIELD_INNER_MIN_HEIGHT_PIXELS && effectiveBaseMarginVertical > 8) {
    effectiveBaseMarginVertical = effectiveBaseMarginVertical - 6;
    nominalInnerHeight = canvasHeightPixel - 2 * effectiveBaseMarginVertical;
  }
  let viewportWidth: number = nominalInnerWidth * PLAYFIELD_INNER_SIZE_SCALE * innerScaleMultiplier;
  let viewportHeight: number = nominalInnerHeight * PLAYFIELD_INNER_SIZE_SCALE * innerScaleMultiplier;
  if (viewportWidth < PLAYFIELD_INNER_MIN_WIDTH_PIXELS) {
    viewportWidth = PLAYFIELD_INNER_MIN_WIDTH_PIXELS;
  }
  if (viewportHeight < PLAYFIELD_INNER_MIN_HEIGHT_PIXELS) {
    viewportHeight = PLAYFIELD_INNER_MIN_HEIGHT_PIXELS;
  }
  const viewportLeft: number = (canvasWidthPixel - viewportWidth) / 2;
  const viewportTop: number = (canvasHeightPixel - viewportHeight) / 2;

  const scaleContain: number = Math.min(
    viewportWidth / ROOM_ASSET_REFERENCE_WIDTH_PIXELS,
    viewportHeight / ROOM_ASSET_REFERENCE_HEIGHT_PIXELS,
  );
  const roomWidth: number = ROOM_ASSET_REFERENCE_WIDTH_PIXELS * scaleContain;
  const roomHeight: number = ROOM_ASSET_REFERENCE_HEIGHT_PIXELS * scaleContain;
  const roomLeft: number = viewportLeft + (viewportWidth - roomWidth) / 2;
  const roomTop: number = viewportTop + (viewportHeight - roomHeight) / 2;
  const inner: AxisAlignedRectangle = {
    left: roomLeft,
    top: roomTop,
    right: roomLeft + roomWidth,
    bottom: roomTop + roomHeight,
  };
  return inner;
}

/**
 * Nachbar-Räume auf dem Layout (Türen nur, wenn dort ein Raum existiert).
 */
export function getRoomNeighborMask(layout: FloorLayout, gridX: number, gridY: number): {
  north: boolean;
  south: boolean;
  east: boolean;
  west: boolean;
} {
  const has: boolean[][] = layout.hasRoom;
  const north: boolean = gridY > 0 && has[gridY - 1][gridX];
  const south: boolean = gridY < layout.gridSize - 1 && has[gridY + 1][gridX];
  const west: boolean = gridX > 0 && has[gridY][gridX - 1];
  const east: boolean = gridX < layout.gridSize - 1 && has[gridY][gridX + 1];
  return { north: north, south: south, east: east, west: west };
}

/**
 * Liegt der aktuelle Raster-Raum auf der Exit-Zelle (Leiter)?
 */
export function isExitRoomCell(layout: FloorLayout, gridX: number, gridY: number): boolean {
  if (gridX === layout.exitGridX && gridY === layout.exitGridY) {
    return true;
  }
  return false;
}

/**
 * Skalierungsfaktor Raum-Assets: gleicher Faktor für Raum.png und alle Tür-PNGs.
 */
export function computeRoomAssetScale(inner: AxisAlignedRectangle): number {
  const innerWidth: number = inner.right - inner.left;
  return innerWidth / ROOM_ASSET_REFERENCE_WIDTH_PIXELS;
}

/**
 * Rechteck der begehbaren Fläche (Innenwände) in Canvas-Koordinaten — im skalierten Raum-Bild platziert
 * (zentriert + optionale Referenz-Offsets in constants).
 */
export function computeWalkableRoomRectangle(inner: AxisAlignedRectangle): AxisAlignedRectangle {
  const scale: number = computeRoomAssetScale(inner);
  const refLeft: number = ROOM_WALKABLE_REF_LEFT_PIXELS + ROOM_WALKABLE_REF_LEFT_OFFSET_PIXELS;
  const refTop: number = ROOM_WALKABLE_REF_TOP_PIXELS + ROOM_WALKABLE_REF_TOP_OFFSET_PIXELS;
  const left: number = inner.left + refLeft * scale;
  const top: number = inner.top + refTop * scale;
  const right: number = left + ROOM_WALKABLE_WIDTH_PIXELS * scale;
  const bottom: number = top + ROOM_WALKABLE_HEIGHT_PIXELS * scale;
  return { left: left, top: top, right: right, bottom: bottom };
}

function getDoorAnchorRefForSide(side: DoorCardinalDirection): { refX: number; refY: number } {
  if (side === "north") {
    return { refX: ROOM_DOOR_ANCHOR_TOP_X, refY: ROOM_DOOR_ANCHOR_TOP_Y };
  }
  if (side === "south") {
    return { refX: ROOM_DOOR_ANCHOR_BOTTOM_X, refY: ROOM_DOOR_ANCHOR_BOTTOM_Y };
  }
  if (side === "west") {
    return { refX: ROOM_DOOR_ANCHOR_LEFT_X, refY: ROOM_DOOR_ANCHOR_LEFT_Y };
  }
  return { refX: ROOM_DOOR_ANCHOR_RIGHT_X, refY: ROOM_DOOR_ANCHOR_RIGHT_Y };
}

export function pickDoorOpenImageForSide(doors: RoomSideDoorImages, side: DoorCardinalDirection): HTMLImageElement {
  if (side === "north") {
    return doors.northOpen;
  }
  if (side === "south") {
    return doors.southOpen;
  }
  if (side === "west") {
    return doors.westOpen;
  }
  return doors.eastOpen;
}

export function pickDoorClosedImageForSide(doors: RoomSideDoorImages, side: DoorCardinalDirection): HTMLImageElement {
  if (side === "north") {
    return doors.northClosed;
  }
  if (side === "south") {
    return doors.southClosed;
  }
  if (side === "west") {
    return doors.westClosed;
  }
  return doors.eastClosed;
}

/**
 * Rechteck des Tür-PNG in Canvas-Koordinaten (Mitte = Anker im Raum-Referenzbild).
 */
export function computeDoorSpriteBounds(
  inner: AxisAlignedRectangle,
  side: DoorCardinalDirection,
  doorImage: HTMLImageElement,
): AxisAlignedRectangle {
  const scale: number = computeRoomAssetScale(inner);
  const { refX, refY } = getDoorAnchorRefForSide(side);
  const centerX: number = inner.left + refX * scale;
  const centerY: number = inner.top + refY * scale;
  const drawWidth: number = doorImage.naturalWidth * scale;
  const drawHeight: number = doorImage.naturalHeight * scale;
  return {
    left: centerX - drawWidth / 2,
    top: centerY - drawHeight / 2,
    right: centerX + drawWidth / 2,
    bottom: centerY + drawHeight / 2,
  };
}

/**
 * Zone für Kollision / Raumwechsel: Tür-Sprite plus Streifen nach außen (vom Innen-Rand weg).
 */
export function computeDoorTransitionZone(
  inner: AxisAlignedRectangle,
  side: DoorCardinalDirection,
  doorImage: HTMLImageElement,
): AxisAlignedRectangle {
  const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);
  const b: AxisAlignedRectangle = computeDoorSpriteBounds(inner, side, doorImage);
  const extra: number = DOOR_ENTER_DEPTH_PIXELS;
  if (side === "north") {
    return {
      left: b.left,
      top: Math.min(b.top, walk.top) - extra,
      right: b.right,
      bottom: Math.max(b.bottom, walk.top + DOOR_DEPTH_PIXELS),
    };
  }
  if (side === "south") {
    return {
      left: b.left,
      top: Math.min(b.top, walk.bottom - DOOR_DEPTH_PIXELS),
      right: b.right,
      bottom: Math.max(b.bottom, walk.bottom) + extra,
    };
  }
  if (side === "west") {
    return {
      left: Math.min(b.left, walk.left) - extra,
      top: b.top,
      right: Math.max(b.right, walk.left + DOOR_DEPTH_PIXELS),
      bottom: b.bottom,
    };
  }
  return {
    left: Math.min(b.left, walk.right - DOOR_DEPTH_PIXELS),
    top: b.top,
    right: Math.max(b.right, walk.right) + extra,
    bottom: b.bottom,
  };
}

/**
 * Level-Leiter am Exit-Raum (gleiche Anker-Seite wie die Wand-Tür, etwas weiter nach außen).
 */
export function computeStairsZone(
  inner: AxisAlignedRectangle,
  stairsSide: DoorCardinalDirection,
  doorImage: HTMLImageElement,
): AxisAlignedRectangle {
  const base: AxisAlignedRectangle = computeDoorSpriteBounds(inner, stairsSide, doorImage);
  const extra: number = STAIRS_EXTRA_DEPTH_PIXELS;
  if (stairsSide === "north") {
    return { left: base.left, top: base.top - extra, right: base.right, bottom: base.bottom };
  }
  if (stairsSide === "south") {
    return { left: base.left, top: base.top, right: base.right, bottom: base.bottom + extra };
  }
  if (stairsSide === "west") {
    return { left: base.left - extra, top: base.top, right: base.right, bottom: base.bottom };
  }
  return { left: base.left, top: base.top, right: base.right + extra, bottom: base.bottom };
}

function clampNumber(value: number, minValue: number, maxValue: number): number {
  if (value < minValue) {
    return minValue;
  }
  if (value > maxValue) {
    return maxValue;
  }
  return value;
}

function isCircleOverlappingRectangle(
  centerX: number,
  centerY: number,
  radius: number,
  rect: AxisAlignedRectangle,
): boolean {
  const closestX: number = clampNumber(centerX, rect.left, rect.right);
  const closestY: number = clampNumber(centerY, rect.top, rect.bottom);
  const dx: number = centerX - closestX;
  const dy: number = centerY - closestY;
  return dx * dx + dy * dy < radius * radius;
}

/**
 * Begrenzt den Spieler (Kreis) auf die begehbare Fläche (Innenwände); Türen sind Lücken, wenn offen und Nachbar existiert.
 * Leiter-Seite am Exit: wenn `stairsPassable` (Spieler hat den Schlüssel), dürfen wir in die Leiter-Zone hineinrutschen.
 */
export function clampPlayerCenterToRoom(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  playerRadiusPixels: number,
  desiredPosition: Point2D,
  doors: RoomSideDoorImages,
  doorsOpen: boolean,
  neighborNorth: boolean,
  neighborSouth: boolean,
  neighborEast: boolean,
  neighborWest: boolean,
  isExitRoom: boolean,
  stairsSide: DoorCardinalDirection,
  stairsPassable: boolean,
  innerScaleMultiplier: number = 1,
): Point2D {
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    canvasWidthPixel,
    canvasHeightPixel,
    innerScaleMultiplier,
  );
  const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);

  const doorNorthOpen: boolean = doorsOpen && neighborNorth;
  const doorSouthOpen: boolean = doorsOpen && neighborSouth;
  const doorEastOpen: boolean = doorsOpen && neighborEast;
  const doorWestOpen: boolean = doorsOpen && neighborWest;

  let minY: number = walk.top + playerRadiusPixels;
  let maxY: number = walk.bottom - playerRadiusPixels;
  let minX: number = walk.left + playerRadiusPixels;
  let maxX: number = walk.right - playerRadiusPixels;

  if (doorNorthOpen) {
    const zone: AxisAlignedRectangle = computeDoorTransitionZone(inner, "north", doors.northOpen);
    if (isCircleOverlappingRectangle(desiredPosition.x, desiredPosition.y, playerRadiusPixels, zone)) {
      minY = Math.min(minY, zone.top - playerRadiusPixels);
    }
  }
  if (doorSouthOpen) {
    const zoneS: AxisAlignedRectangle = computeDoorTransitionZone(inner, "south", doors.southOpen);
    if (isCircleOverlappingRectangle(desiredPosition.x, desiredPosition.y, playerRadiusPixels, zoneS)) {
      maxY = Math.max(maxY, zoneS.bottom + playerRadiusPixels);
    }
  }
  if (doorWestOpen) {
    const zoneW: AxisAlignedRectangle = computeDoorTransitionZone(inner, "west", doors.westOpen);
    if (isCircleOverlappingRectangle(desiredPosition.x, desiredPosition.y, playerRadiusPixels, zoneW)) {
      minX = Math.min(minX, zoneW.left - playerRadiusPixels);
    }
  }
  if (doorEastOpen) {
    const zoneE: AxisAlignedRectangle = computeDoorTransitionZone(inner, "east", doors.eastOpen);
    if (isCircleOverlappingRectangle(desiredPosition.x, desiredPosition.y, playerRadiusPixels, zoneE)) {
      maxX = Math.max(maxX, zoneE.right + playerRadiusPixels);
    }
  }

  if (isExitRoom && stairsPassable) {
    const stairsDoor: HTMLImageElement = pickDoorOpenImageForSide(doors, stairsSide);
    const stairs: AxisAlignedRectangle = computeStairsZone(inner, stairsSide, stairsDoor);
    if (isCircleOverlappingRectangle(desiredPosition.x, desiredPosition.y, playerRadiusPixels, stairs)) {
      if (stairsSide === "north") {
        minY = Math.min(minY, stairs.top - playerRadiusPixels);
      } else if (stairsSide === "south") {
        maxY = Math.max(maxY, stairs.bottom + playerRadiusPixels);
      } else if (stairsSide === "west") {
        minX = Math.min(minX, stairs.left - playerRadiusPixels);
      } else {
        maxX = Math.max(maxX, stairs.right + playerRadiusPixels);
      }
    }
  }

  const x: number = clampNumber(desiredPosition.x, minX, maxX);
  const y: number = clampNumber(desiredPosition.y, minY, maxY);
  return { x: x, y: y };
}

/**
 * Zufällige Spawn-Position im Inneren (Kreis bleibt im Inner-Rechteck).
 */
export function pickRandomEnemySpawnPosition(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  playerCenterX: number,
  playerCenterY: number,
  minimumDistanceToPlayerPixels: number,
  enemyRadiusPixels: number,
  innerScaleMultiplier: number = 1,
): Point2D {
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    canvasWidthPixel,
    canvasHeightPixel,
    innerScaleMultiplier,
  );
  const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);
  const minX: number = walk.left + enemyRadiusPixels + 8;
  const maxX: number = walk.right - enemyRadiusPixels - 8;
  const minY: number = walk.top + enemyRadiusPixels + 8;
  const maxY: number = walk.bottom - enemyRadiusPixels - 8;
  let found: boolean = false;
  let candidateX: number = 0;
  let candidateY: number = 0;
  let attempt: number = 0;
  while (!found && attempt < 200) {
    attempt = attempt + 1;
    candidateX = minX + Math.random() * (maxX - minX);
    candidateY = minY + Math.random() * (maxY - minY);
    const dx: number = candidateX - playerCenterX;
    const dy: number = candidateY - playerCenterY;
    if (Math.hypot(dx, dy) >= minimumDistanceToPlayerPixels) {
      found = true;
    }
  }
  return { x: candidateX, y: candidateY };
}

/**
 * Spielerposition nach Betreten des Nachbar-Raums (gegenüberliegende Türe).
 */
export function spawnPlayerCenterOppositeDoor(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  enteredFromSide: DoorCardinalDirection,
  playerRadiusPixels: number,
  innerScaleMultiplier: number = 1,
): Point2D {
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    canvasWidthPixel,
    canvasHeightPixel,
    innerScaleMultiplier,
  );
  const scale: number = computeRoomAssetScale(inner);
  let opposite: DoorCardinalDirection = "south";
  if (enteredFromSide === "north") {
    opposite = "south";
  } else if (enteredFromSide === "south") {
    opposite = "north";
  } else if (enteredFromSide === "west") {
    opposite = "east";
  } else {
    opposite = "west";
  }
  const { refX: anchorRefX, refY: anchorRefY } = getDoorAnchorRefForSide(opposite);
  const anchorScreenX: number = inner.left + anchorRefX * scale;
  const anchorScreenY: number = inner.top + anchorRefY * scale;
  const roomMidRefX: number = ROOM_ASSET_REFERENCE_WIDTH_PIXELS / 2;
  const roomMidRefY: number = ROOM_ASSET_REFERENCE_HEIGHT_PIXELS / 2;
  const midScreenX: number = inner.left + roomMidRefX * scale;
  const midScreenY: number = inner.top + roomMidRefY * scale;
  let dirX: number = midScreenX - anchorScreenX;
  let dirY: number = midScreenY - anchorScreenY;
  const dirLen: number = Math.hypot(dirX, dirY);
  if (dirLen > 0.0001) {
    dirX = dirX / dirLen;
    dirY = dirY / dirLen;
  } else {
    dirX = 0;
    dirY = enteredFromSide === "north" ? 1 : -1;
  }
  const inset: number = playerRadiusPixels + DOOR_ENTER_DEPTH_PIXELS + 6;
  return { x: anchorScreenX + dirX * inset, y: anchorScreenY + dirY * inset };
}

/**
 * Prüft, ob der Spieler tief genug in eine offene Seiten-Türe steht (Raumwechsel).
 */
export function detectOpenRoomDoorForTransition(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  playerCenter: Point2D,
  playerRadiusPixels: number,
  doors: RoomSideDoorImages,
  doorsOpen: boolean,
  neighborNorth: boolean,
  neighborSouth: boolean,
  neighborEast: boolean,
  neighborWest: boolean,
  innerScaleMultiplier: number = 1,
): DoorCardinalDirection | null {
  if (!doorsOpen) {
    return null;
  }
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    canvasWidthPixel,
    canvasHeightPixel,
    innerScaleMultiplier,
  );
  const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);
  if (neighborNorth) {
    const zone: AxisAlignedRectangle = computeDoorTransitionZone(inner, "north", doors.northOpen);
    if (isCircleOverlappingRectangle(playerCenter.x, playerCenter.y, playerRadiusPixels, zone)) {
      if (playerCenter.y < walk.top + DOOR_ENTER_DEPTH_PIXELS) {
        return "north";
      }
    }
  }
  if (neighborSouth) {
    const zoneS: AxisAlignedRectangle = computeDoorTransitionZone(inner, "south", doors.southOpen);
    if (isCircleOverlappingRectangle(playerCenter.x, playerCenter.y, playerRadiusPixels, zoneS)) {
      if (playerCenter.y > walk.bottom - DOOR_ENTER_DEPTH_PIXELS) {
        return "south";
      }
    }
  }
  if (neighborWest) {
    const zoneW: AxisAlignedRectangle = computeDoorTransitionZone(inner, "west", doors.westOpen);
    if (isCircleOverlappingRectangle(playerCenter.x, playerCenter.y, playerRadiusPixels, zoneW)) {
      if (playerCenter.x < walk.left + DOOR_ENTER_DEPTH_PIXELS) {
        return "west";
      }
    }
  }
  if (neighborEast) {
    const zoneE: AxisAlignedRectangle = computeDoorTransitionZone(inner, "east", doors.eastOpen);
    if (isCircleOverlappingRectangle(playerCenter.x, playerCenter.y, playerRadiusPixels, zoneE)) {
      if (playerCenter.x > walk.right - DOOR_ENTER_DEPTH_PIXELS) {
        return "east";
      }
    }
  }
  return null;
}

/**
 * Berührung der Level-Leiter (Exit-Raum). `stairsPassable` = Spieler hat den Schlüssel.
 */
export function isPlayerTouchingStairsForLevelExit(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  playerCenter: Point2D,
  playerRadiusPixels: number,
  layout: FloorLayout,
  roomGridX: number,
  roomGridY: number,
  stairsPassable: boolean,
  doors: RoomSideDoorImages,
  innerScaleMultiplier: number = 1,
): boolean {
  if (!stairsPassable) {
    return false;
  }
  if (!isExitRoomCell(layout, roomGridX, roomGridY)) {
    return false;
  }
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    canvasWidthPixel,
    canvasHeightPixel,
    innerScaleMultiplier,
  );
  const stairsDoor: HTMLImageElement = pickDoorOpenImageForSide(doors, layout.stairsSide);
  const stairs: AxisAlignedRectangle = computeStairsZone(inner, layout.stairsSide, stairsDoor);
  return isCircleOverlappingRectangle(playerCenter.x, playerCenter.y, playerRadiusPixels, stairs);
}

/**
 * Gegner-Kollision: gleiche Logik wie Spieler, ohne Leiter-Durchlass.
 */
export function clampEnemyCenterToRoom(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  enemyRadiusPixels: number,
  desiredPosition: Point2D,
  doors: RoomSideDoorImages,
  doorsOpen: boolean,
  neighborNorth: boolean,
  neighborSouth: boolean,
  neighborEast: boolean,
  neighborWest: boolean,
  innerScaleMultiplier: number = 1,
): Point2D {
  return clampPlayerCenterToRoom(
    canvasWidthPixel,
    canvasHeightPixel,
    enemyRadiusPixels,
    desiredPosition,
    doors,
    doorsOpen,
    neighborNorth,
    neighborSouth,
    neighborEast,
    neighborWest,
    false,
    "north",
    false,
    innerScaleMultiplier,
  );
}

/**
 * Pfeil gegen die begehbare Innenkante (siehe ROOM_WALKABLE_* in constants), keine Türlücken.
 */
export function isArrowOutsideInnerRoom(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  arrowX: number,
  arrowY: number,
  arrowRadiusPixels: number,
  innerScaleMultiplier: number = 1,
): boolean {
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    canvasWidthPixel,
    canvasHeightPixel,
    innerScaleMultiplier,
  );
  const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);
  if (arrowX - arrowRadiusPixels < walk.left) {
    return true;
  }
  if (arrowX + arrowRadiusPixels > walk.right) {
    return true;
  }
  if (arrowY - arrowRadiusPixels < walk.top) {
    return true;
  }
  if (arrowY + arrowRadiusPixels > walk.bottom) {
    return true;
  }
  return false;
}

/**
 * Schwarze Balken um den sichtbaren Raum (überdeckt z. B. Boden-Kacheln im Außenbereich).
 * Im Screen-Space zeichnen (nach Welt-`restore`, vor HUD).
 */
export function drawBlackLetterboxBars(
  canvasWidthPixel: number,
  canvasHeightPixel: number,
  context: CanvasRenderingContext2D,
): void {
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(canvasWidthPixel, canvasHeightPixel);
  context.fillStyle = "#000000";
  context.fillRect(0, 0, canvasWidthPixel, inner.top);
  context.fillRect(0, inner.bottom, canvasWidthPixel, canvasHeightPixel - inner.bottom);
  context.fillRect(0, inner.top, inner.left, inner.bottom - inner.top);
  context.fillRect(inner.right, inner.top, canvasWidthPixel - inner.right, inner.bottom - inner.top);
}

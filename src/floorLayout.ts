/**
 * Erzeugt ein einfaches 5x5-Raum-Layout (Binding-of-Isaac-Stil, KISS).
 * Random-Walk verbindet Räume; Start = erster Schritt, Exit = Blatt mit genau einem Nachbar-Raum.
 */

import {
  DUNGEON_GRID_SIZE,
  FLOOR_RANDOM_WALK_MAX_STEPS,
  FLOOR_RANDOM_WALK_MIN_STEPS,
} from "./constants";
import type { DoorCardinalDirection, FloorLayout, FloorRoomKind } from "./types";

/**
 * Zufällige ganze Zahl in [min, max].
 */
function randomIntInclusive(minInclusive: number, maxInclusive: number): number {
  const span: number = maxInclusive - minInclusive + 1;
  return minInclusive + Math.floor(Math.random() * span);
}

/**
 * Leeres boolesches Raster.
 */
function createBooleanGrid(size: number): boolean[][] {
  const rows: boolean[][] = [];
  let y: number = 0;
  for (y = 0; y < size; y = y + 1) {
    const row: boolean[] = [];
    let x: number = 0;
    for (x = 0; x < size; x = x + 1) {
      row.push(false);
    }
    rows.push(row);
  }
  return rows;
}

/**
 * Leeres FloorRoomKind-Raster.
 */
function createKindGrid(size: number): FloorRoomKind[][] {
  const rows: FloorRoomKind[][] = [];
  let y: number = 0;
  for (y = 0; y < size; y = y + 1) {
    const row: FloorRoomKind[] = [];
    let x: number = 0;
    for (x = 0; x < size; x = x + 1) {
      row.push("empty");
    }
    rows.push(row);
  }
  return rows;
}

/**
 * Zählt Nachbar-Räume auf dem Raster (4er-Nachbarschaft).
 */
function countRoomNeighbors(hasRoom: boolean[][], gridX: number, gridY: number): number {
  let count: number = 0;
  if (gridY > 0 && hasRoom[gridY - 1][gridX]) {
    count = count + 1;
  }
  if (gridY < DUNGEON_GRID_SIZE - 1 && hasRoom[gridY + 1][gridX]) {
    count = count + 1;
  }
  if (gridX > 0 && hasRoom[gridY][gridX - 1]) {
    count = count + 1;
  }
  if (gridX < DUNGEON_GRID_SIZE - 1 && hasRoom[gridY][gridX + 1]) {
    count = count + 1;
  }
  return count;
}

/**
 * Sucht ein Blatt (Grad 1) unter allen besetzten Zellen; Fallback: erste besetzte Zelle.
 */
function findLeafRoomAsExit(hasRoom: boolean[][], startX: number, startY: number): { exitX: number; exitY: number } {
  let bestX: number = startX;
  let bestY: number = startY;
  let foundLeaf: boolean = false;
  let gy: number = 0;
  for (gy = 0; gy < DUNGEON_GRID_SIZE; gy = gy + 1) {
    let gx: number = 0;
    for (gx = 0; gx < DUNGEON_GRID_SIZE; gx = gx + 1) {
      if (!hasRoom[gy][gx]) {
        continue;
      }
      if (gx === startX && gy === startY) {
        continue;
      }
      const degree: number = countRoomNeighbors(hasRoom, gx, gy);
      if (degree === 1) {
        bestX = gx;
        bestY = gy;
        foundLeaf = true;
      }
    }
  }
  if (!foundLeaf) {
    let y2: number = 0;
    for (y2 = 0; y2 < DUNGEON_GRID_SIZE; y2 = y2 + 1) {
      let x2: number = 0;
      for (x2 = 0; x2 < DUNGEON_GRID_SIZE; x2 = x2 + 1) {
        if (hasRoom[y2][x2] && (x2 !== startX || y2 !== startY)) {
          return { exitX: x2, exitY: y2 };
        }
      }
    }
  }
  return { exitX: bestX, exitY: bestY };
}

/**
 * Wählt eine Außenwand des Exit-Raums ohne Nachbar-Raum für die Level-Leiter.
 */
function pickStairsSide(hasRoom: boolean[][], exitGridX: number, exitGridY: number): DoorCardinalDirection {
  const order: DoorCardinalDirection[] = ["south", "east", "west", "north"];
  let i: number = 0;
  for (i = 0; i < order.length; i = i + 1) {
    const side: DoorCardinalDirection = order[i];
    if (side === "north") {
      if (exitGridY === 0 || !hasRoom[exitGridY - 1][exitGridX]) {
        return "north";
      }
    } else if (side === "south") {
      if (exitGridY === DUNGEON_GRID_SIZE - 1 || !hasRoom[exitGridY + 1][exitGridX]) {
        return "south";
      }
    } else if (side === "west") {
      if (exitGridX === 0 || !hasRoom[exitGridY][exitGridX - 1]) {
        return "west";
      }
    } else if (side === "east") {
      if (exitGridX === DUNGEON_GRID_SIZE - 1 || !hasRoom[exitGridY][exitGridX + 1]) {
        return "east";
      }
    }
  }
  return "north";
}

/**
 * Ein-Raum-Layout (Level 6): nur Mitte, Kampf, Leiter nach Norden.
 */
export function buildSingleCenterRoomLayout(): FloorLayout {
  const size: number = DUNGEON_GRID_SIZE;
  const hasRoom: boolean[][] = createBooleanGrid(size);
  const roomKind: FloorRoomKind[][] = createKindGrid(size);
  const mid: number = Math.floor(size / 2);
  hasRoom[mid][mid] = true;
  roomKind[mid][mid] = "combat";
  const layout: FloorLayout = {
    gridSize: size,
    hasRoom: hasRoom,
    roomKind: roomKind,
    startGridX: mid,
    startGridY: mid,
    exitGridX: mid,
    exitGridY: mid,
    stairsSide: "north",
  };
  return layout;
}

/**
 * Erzeugt ein neues Level-Layout (Random-Walk auf dem Raster).
 * @param levelIndex 0-basiert; nur Dungeon-Level (0 … LAST_DUNGEON_LEVEL_INDEX) nutzen diese Funktion.
 */
export function generateFloorLayout(_levelIndex: number): FloorLayout {
  const size: number = DUNGEON_GRID_SIZE;
  const hasRoom: boolean[][] = createBooleanGrid(size);
  let startX: number = randomIntInclusive(1, size - 2);
  let startY: number = randomIntInclusive(1, size - 2);
  let currentX: number = startX;
  let currentY: number = startY;
  hasRoom[currentY][currentX] = true;
  const stepCount: number = randomIntInclusive(FLOOR_RANDOM_WALK_MIN_STEPS, FLOOR_RANDOM_WALK_MAX_STEPS);
  let step: number = 0;
  for (step = 0; step < stepCount; step = step + 1) {
    const directions: ReadonlyArray<{ dx: number; dy: number }> = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
    ];
    const pick: number = randomIntInclusive(0, directions.length - 1);
    const dir: { dx: number; dy: number } = directions[pick];
    const nextX: number = currentX + dir.dx;
    const nextY: number = currentY + dir.dy;
    if (nextX < 0 || nextX >= size || nextY < 0 || nextY >= size) {
      continue;
    }
    currentX = nextX;
    currentY = nextY;
    hasRoom[currentY][currentX] = true;
  }

  const exitCell: { exitX: number; exitY: number } = findLeafRoomAsExit(hasRoom, startX, startY);
  const roomKind: FloorRoomKind[][] = createKindGrid(size);
  let gy: number = 0;
  for (gy = 0; gy < size; gy = gy + 1) {
    let gx: number = 0;
    for (gx = 0; gx < size; gx = gx + 1) {
      if (!hasRoom[gy][gx]) {
        continue;
      }
      if (gx === startX && gy === startY) {
        roomKind[gy][gx] = "start";
      } else if (gx === exitCell.exitX && gy === exitCell.exitY) {
        roomKind[gy][gx] = "exit";
      } else {
        roomKind[gy][gx] = "combat";
      }
    }
  }

  const stairsSide: DoorCardinalDirection = pickStairsSide(hasRoom, exitCell.exitX, exitCell.exitY);
  const layout: FloorLayout = {
    gridSize: size,
    hasRoom: hasRoom,
    roomKind: roomKind,
    startGridX: startX,
    startGridY: startY,
    exitGridX: exitCell.exitX,
    exitGridY: exitCell.exitY,
    stairsSide: stairsSide,
  };
  return layout;
}

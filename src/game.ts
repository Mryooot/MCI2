/**
 * Zentrale Spiellogik: Zustand, Update, Zeichnen, Touch-Eingaben.
 * Absichtlich linear gehalten (Tutorial-Stil), viele kleine Hilfsfunktionen.
 */

import type { LoadedGameImages, SpriteClip } from "./assetManager";
import {
  ARENA_BOSS_CHARGE_SPEED_PIXELS_PER_SECOND,
  ARENA_BOSS_DASH_DAMAGE,
  ARENA_BOSS_MAX_HEALTH,
  ARENA_BOSS_RING_SHOT_COUNT,
  ARENA_BOSS_SLAM_DAMAGE,
  ARENA_BOSS_SLAM_RADIUS_PIXELS,
  ARENA_BOSS_TIMER_SPEED_MULTIPLIER,
  ARENA_PLAYFIELD_SCALE_MULTIPLIER,
  ARROW_DAMAGE_BASE,
  ARROW_HIT_RADIUS_PIXELS,
  ARROW_SPEED_PIXELS_PER_SECOND,
  ATTACK_BUTTON_OFFSET_X_PIXELS,
  ATTACK_BUTTON_OFFSET_Y_PIXELS,
  ATTACK_BUTTON_RADIUS_PIXELS,
  BOSS_COLLISION_RADIUS_PIXELS,
  BOSS_SPRITE_DRAW_HEIGHT_PIXELS,
  BOSS_SPEED_PIXELS_PER_SECOND,
  BOSS_SPAWN_MINION_INTERVAL_MS,
  BOW_ARROW_HIT_KNOCKBACK_SPEED,
  BOW_COOLDOWN_MS,
  CROSSBOW_ARROW_HIT_KNOCKBACK_SPEED,
  CROSSBOW_BOW_COOLDOWN_MS,
  CAMERA_PINCH_SENSITIVITY,
  CAMERA_SCALE_INITIAL,
  CAMERA_SCALE_MAX,
  CAMERA_SCALE_MIN,
  CROSSBOW_ARROW_DAMAGE_FACTOR,
  DEBUG_DRAW_ROOM_COLLISION_OUTLINES,
  DUNGEON_LEVEL_COUNT,
  ENEMY_ANIM_WALK_SPEED_THRESHOLD_PIXELS_PER_SECOND,
  ENEMY_BOLT_DAMAGE_TO_PLAYER,
  ENEMY_BOLT_HIT_RADIUS_PIXELS,
  ENEMY_BOLT_SPEED_PIXELS_PER_SECOND,
  ENEMY_DAMAGE_TO_PLAYER,
  ENEMY_HEALTH_BASE,
  ENEMY_MELEE_DAMAGE_TO_PLAYER,
  ENEMY_MELEE_HIT_DEPTH_PIXELS,
  ENEMY_MELEE_HIT_HALF_ARC_PIXELS,
  ENEMY_MELEE_SWING_RANGE_PIXELS,
  ENEMY_MELEE_WINDUP_MS,
  ENEMY_RANGED_SHOOT_COOLDOWN_MS,
  ENEMY_RANGED_STOP_RANGE_PIXELS,
  ENEMY_RANGED_WINDUP_MS,
  ENEMY_SPEED_BASE_PIXELS_PER_SECOND,
  ENEMY_SPAWN_MIN_DISTANCE_TO_PLAYER_PIXELS,
  ENEMY_SPRITE_DRAW_HEIGHT_PIXELS,
  ENEMY_SPRITE_VARIANT_COUNT,
  COMBAT_ROOM_ENEMY_COUNT_MAX,
  COMBAT_ROOM_ENEMY_PACK_SKIP_MOD,
  COIN_PICKUP_RADIUS_PIXELS,
  HEALTH_PACK_DROP_CHANCE,
  HEALTH_PACK_HEAL_AMOUNT,
  HEALTH_PICKUP_RADIUS_PIXELS,
  HEALTH_BAR_HEART_GAP_PIXELS,
  HEALTH_BAR_HEART_PIXEL_UNIT,
  HEALTH_BAR_TRACK_INNER_WIDTH_PIXELS,
  HEALTH_BAR_TRACK_OUTER_HEIGHT_PIXELS,
  KEY_MIN_MANHATTAN_DISTANCE_FROM_START,
  KEY_PICKUP_RADIUS_PIXELS,
  JOYSTICK_BASE_RADIUS_PIXELS,
  JOYSTICK_CENTER_OFFSET_X_PIXELS,
  JOYSTICK_CENTER_OFFSET_Y_PIXELS,
  JOYSTICK_KNOB_MAX_OFFSET_PIXELS,
  LAST_DUNGEON_LEVEL_INDEX,
  LEVEL_ENEMY_DAMAGE_TO_PLAYER_FACTORS,
  LEVEL_ENEMY_HEALTH_FACTORS,
  LEVEL_ENEMY_SPEED_FACTORS,
  MINION_HEALTH,
  MINION_SPEED_PIXELS_PER_SECOND,
  NORMAL_ENEMY_COLLISION_RADIUS_PIXELS,
  MINION_COLLISION_RADIUS_PIXELS,
  PLAYER_COLLISION_RADIUS_PIXELS,
  PLAYER_HITBOX_HALF_HEIGHT_PIXELS,
  PLAYER_HITBOX_HALF_WIDTH_PIXELS,
  PLAYER_HIT_KNOCKBACK_DRAG_PER_SECOND,
  PLAYER_HIT_KNOCKBACK_SPEED,
  PLAYER_INVINCIBILITY_DURATION_MS,
  PLAYER_HIT_FEEDBACK_DURATION_MS,
  PLAYER_HIT_SCREEN_SHAKE_PIXELS,
  ROOM_TRANSITION_COOLDOWN_MS,
  PLAYER_MAX_HEALTH_INITIAL,
  PLAYER_SPRITE_DRAW_HEIGHT_PIXELS,
  PLAYER_MOVE_SPEED_PIXELS_PER_SECOND,
  PICKUP_BOB_AMPLITUDE_WORLD_PIXELS,
  PICKUP_BOB_PERIOD_MS,
  ROOM_OBSTACLE_COUNT_MAX,
  ROOM_OBSTACLE_COUNT_MIN,
  ROOM_OBSTACLE_RADIUS_MAX_PIXELS,
  ROOM_OBSTACLE_RADIUS_MIN_PIXELS,
  SWORD_COOLDOWN_DAGGER_MS,
  SWORD_COOLDOWN_MS,
  SWORD_DAMAGE_BASE,
  SWORD_HIT_DISTANCE_PIXELS,
  SWORD_HIT_DISTANCE_SPEAR_PIXELS,
  SWORD_HIT_HALF_DEPTH_PIXELS,
  SWORD_HIT_HALF_WIDTH_PIXELS,
  SWORD_SWING_DURATION_MS,
  STAIRS_DOOR_TINT_COLOR,
  WEAPON_CROSSBOW_COST,
  WEAPON_DAGGER_COST,
  WEAPON_SPEAR_COST,
  WORLD_COIN_DRAW_SCALE,
  WORLD_KEY_DRAW_SCALE,
} from "./constants";
import { circleOverlapsRect, rectFromCenterHalfExtents } from "./collision";
import { playSfx } from "./audio";
import { buildSingleCenterRoomLayout, generateFloorLayout } from "./floorLayout";
import {
  clampEnemyCenterToRoom,
  clampPlayerCenterToRoom,
  computeDoorSpriteBounds,
  computeInnerRoomRectangle,
  computeWalkableRoomRectangle,
  detectOpenRoomDoorForTransition,
  drawBlackLetterboxBars,
  getRoomNeighborMask,
  isArrowOutsideInnerRoom,
  isExitRoomCell,
  isPlayerTouchingStairsForLevelExit,
  pickDoorClosedImageForSide,
  pickDoorOpenImageForSide,
  pickRandomEnemySpawnPosition,
  spawnPlayerCenterOppositeDoor,
} from "./room";
import type {
  ArrowProjectile,
  AxisAlignedRectangle,
  CharacterAnimState,
  DoorCardinalDirection,
  EnemyEntity,
  EnemyKind,
  FloorLayout,
  GamePhase,
  Point2D,
  RoomSideDoorImages,
  ShopCardId,
  ShopWeaponBuyResult,
  WorldCoinPickup,
  WorldObstacle,
} from "./types";

function getInnerScaleMultiplier(runtime: GameRuntime): number {
  if (runtime.isArenaMode) {
    return ARENA_PLAYFIELD_SCALE_MULTIPLIER;
  }
  return 1;
}

function getDungeonLevelIndexForEnemyScaling(runtime: GameRuntime): number {
  if (runtime.isArenaMode) {
    return LAST_DUNGEON_LEVEL_INDEX;
  }
  return Math.min(Math.max(0, runtime.currentLevelIndex), LAST_DUNGEON_LEVEL_INDEX);
}

function getWorldEnemyDamageToPlayerMultiplier(runtime: GameRuntime): number {
  const idx: number = getDungeonLevelIndexForEnemyScaling(runtime);
  return LEVEL_ENEMY_DAMAGE_TO_PLAYER_FACTORS[idx];
}

function getPlayerBowCooldownMs(runtime: GameRuntime): number {
  if (runtime.playerHasCrossbowWeapon) {
    return CROSSBOW_BOW_COOLDOWN_MS;
  }
  return BOW_COOLDOWN_MS;
}

/**
 * Laufzeit-Zustand des Spiels (ein Objekt, das wir in main.ts halten).
 */
export type GameRuntime = {
  images: LoadedGameImages;
  canvasWidthPixel: number;
  canvasHeightPixel: number;
  gamePhase: GamePhase;
  lastTimestampMs: number;
  playerPositionX: number;
  playerPositionY: number;
  playerFacingAngleRadians: number;
  /** Angriffsrichtung (Schwert/Bogen), unabhängig von Laufrichtung. */
  playerAttackAngleRadians: number;
  playerCurrentHealth: number;
  playerMaxHealth: number;
  playerInvincibilityRemainingMs: number;
  /** Rot-Flash + Kamera-Wackeln nach erlittenem Schaden. */
  playerHitFeedbackRemainingMs: number;
  playerMoveSpeedMultiplier: number;
  playerAttackDamageMultiplier: number;
  moveInputX: number;
  moveInputY: number;
  joystickIsActive: boolean;
  joystickFingerId: number | null;
  joystickKnobOffsetX: number;
  joystickKnobOffsetY: number;
  joystickCenterX: number;
  joystickCenterY: number;
  attackButtonCenterX: number;
  attackButtonCenterY: number;
  attackJoystickIsActive: boolean;
  attackJoystickFingerId: number | null;
  attackJoystickKnobOffsetX: number;
  attackJoystickKnobOffsetY: number;
  attackJoystickPointerStartX: number;
  attackJoystickPointerStartY: number;
  isMouseAttackJoystickActive: boolean;
  swordCooldownRemainingMs: number;
  swordSwingRemainingMs: number;
  bowCooldownRemainingMs: number;
  currentLevelIndex: number;
  enemies: EnemyEntity[];
  arrows: ArrowProjectile[];
  isDoorOpen: boolean;
  /** Boss-Arena: größeres Innenfeld, keine Leiter, kein Dungeon-Progress. */
  isArenaMode: boolean;
  /** Nach Karten- und Waffen-Shop: nächster Dungeon-Level oder Arena. */
  postShopContinueTarget: "dungeon" | "arena";
  postShopDungeonLevelIndex: number;
  shopCardOptions: [ShopCardId, ShopCardId, ShopCardId];
  playerHasDaggerWeapon: boolean;
  playerHasSpearWeapon: boolean;
  playerHasCrossbowWeapon: boolean;
  /** Gesammelte Münzen (über Level hinweg). */
  playerCoinCount: number;
  /** Schlüssel eingesammelt (aktueller Level). */
  playerHasKey: boolean;
  /** Schlüssel liegt in diesem Raster-Raum (bis Pickup). */
  keyRoomGridX: number;
  keyRoomGridY: number;
  keyNormX: number;
  keyNormY: number;
  /** Münzen auf dem Boden (pro Raum normierte Position). */
  coinPickups: WorldCoinPickup[];
  /** Kleine Hindernisse im aktuellen / besuchten Kampfraum (Kollision). */
  roomObstacles: WorldObstacle[];
  pinchHasPreviousSample: boolean;
  lastPinchDistancePixels: number;
  cameraScale: number;
  joystickPointerStartX: number;
  joystickPointerStartY: number;
  /** Laufende Nummer für Schwert-Schwünge (Schaden nur einmal pro Schwung). */
  swordSwingId: number;
  /** Tastatur: W / Pfeil-hoch gedrückt (Bewegung nach oben, negative Y-Richtung). */
  isKeyboardNorthHeld: boolean;
  /** Tastatur: S / Pfeil-runter gedrückt. */
  isKeyboardSouthHeld: boolean;
  /** Tastatur: A / Pfeil-links gedrückt. */
  isKeyboardWestHeld: boolean;
  /** Tastatur: D / Pfeil-rechts gedrückt. */
  isKeyboardEastHeld: boolean;
  /** Angriffsrichtung: I (oben), K (unten), J (links), L (rechts). */
  isKeyboardAttackNorthHeld: boolean;
  isKeyboardAttackSouthHeld: boolean;
  isKeyboardAttackWestHeld: boolean;
  isKeyboardAttackEastHeld: boolean;
  /** Maus zieht den virtuellen Joystick (linke Bildschirmhälfte). */
  isMouseJoystickActive: boolean;
  /** Aktuelles 5x5-Layout (Isaac-Stil). */
  floorLayout: FloorLayout;
  /** Raster-X des aktuell sichtbaren Raums. */
  roomGridX: number;
  /** Raster-Y des aktuell sichtbaren Raums. */
  roomGridY: number;
  /** Pro Zelle: Kampf in diesem Raum abgeschlossen (Gegner besiegt). */
  roomClearedGrid: boolean[][];
  /** Pro Zelle: Spieler war schon in diesem Raum (Minimap). */
  roomVisitedGrid: boolean[][];
  /** Nach Raumwechsel: blockiert sofortigen Rück-Wechsel (Tür-Zonen-Überlapp). */
  roomTransitionCooldownRemainingMs: number;
  /** Sprite-Strip-Zeit Spieler (ms). */
  playerAnimTimeMs: number;
  playerAnimState: CharacterAnimState;
};

function createRoomClearedGrid(gridSize: number): boolean[][] {
  const rows: boolean[][] = [];
  let y: number = 0;
  for (y = 0; y < gridSize; y = y + 1) {
    const row: boolean[] = [];
    let x: number = 0;
    for (x = 0; x < gridSize; x = x + 1) {
      row.push(false);
    }
    rows.push(row);
  }
  return rows;
}

function placeLevelKey(runtime: GameRuntime): void {
  const layout: FloorLayout = runtime.floorLayout;
  const sx: number = layout.startGridX;
  const sy: number = layout.startGridY;
  let minDist: number = KEY_MIN_MANHATTAN_DISTANCE_FROM_START;
  while (minDist >= 1) {
    const candidates: { gx: number; gy: number }[] = [];
    let gy: number = 0;
    for (; gy < layout.gridSize; gy = gy + 1) {
      let gx: number = 0;
      for (; gx < layout.gridSize; gx = gx + 1) {
        if (!layout.hasRoom[gy][gx]) {
          continue;
        }
        if (gx === sx && gy === sy) {
          continue;
        }
        const manhattan: number = Math.abs(gx - sx) + Math.abs(gy - sy);
        if (manhattan >= minDist) {
          candidates.push({ gx: gx, gy: gy });
        }
      }
    }
    if (candidates.length > 0) {
      const pick: { gx: number; gy: number } = candidates[Math.floor(Math.random() * candidates.length)];
      runtime.keyRoomGridX = pick.gx;
      runtime.keyRoomGridY = pick.gy;
      runtime.keyNormX = 0.28 + Math.random() * 0.44;
      runtime.keyNormY = 0.28 + Math.random() * 0.44;
      return;
    }
    minDist = minDist - 1;
  }
  const fallback: { gx: number; gy: number }[] = [];
  let gy2: number = 0;
  for (; gy2 < layout.gridSize; gy2 = gy2 + 1) {
    let gx2: number = 0;
    for (; gx2 < layout.gridSize; gx2 = gx2 + 1) {
      if (!layout.hasRoom[gy2][gx2]) {
        continue;
      }
      if (gx2 === sx && gy2 === sy) {
        continue;
      }
      fallback.push({ gx: gx2, gy: gy2 });
    }
  }
  if (fallback.length > 0) {
    const pick2: { gx: number; gy: number } = fallback[Math.floor(Math.random() * fallback.length)];
    runtime.keyRoomGridX = pick2.gx;
    runtime.keyRoomGridY = pick2.gy;
    runtime.keyNormX = 0.35 + Math.random() * 0.3;
    runtime.keyNormY = 0.35 + Math.random() * 0.3;
    return;
  }
  runtime.keyRoomGridX = sx;
  runtime.keyRoomGridY = sy;
  runtime.keyNormX = 0.5;
  runtime.keyNormY = 0.4;
}

function spawnCoinPickupAtEnemyDeath(runtime: GameRuntime, worldX: number, worldY: number): void {
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    getInnerScaleMultiplier(runtime),
  );
  const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);
  const ww: number = walk.right - walk.left;
  const hh: number = walk.bottom - walk.top;
  if (ww <= 1 || hh <= 1) {
    return;
  }
  let nx: number = (worldX - walk.left) / ww;
  let ny: number = (worldY - walk.top) / hh;
  if (nx < 0.06) {
    nx = 0.06;
  }
  if (nx > 0.94) {
    nx = 0.94;
  }
  if (ny < 0.06) {
    ny = 0.06;
  }
  if (ny > 0.94) {
    ny = 0.94;
  }
  const coinPickup: WorldCoinPickup = {
    roomGridX: runtime.roomGridX,
    roomGridY: runtime.roomGridY,
    normX: nx,
    normY: ny,
    isCollected: false,
    pickupKind: "coin",
  };
  runtime.coinPickups.push(coinPickup);
  if (Math.random() >= HEALTH_PACK_DROP_CHANCE) {
    return;
  }
  let hx: number = nx + 0.08;
  let hy: number = ny - 0.06;
  if (hx < 0.06) {
    hx = 0.06;
  }
  if (hx > 0.94) {
    hx = 0.94;
  }
  if (hy < 0.06) {
    hy = 0.06;
  }
  if (hy > 0.94) {
    hy = 0.94;
  }
  const healthPickup: WorldCoinPickup = {
    roomGridX: runtime.roomGridX,
    roomGridY: runtime.roomGridY,
    normX: hx,
    normY: hy,
    isCollected: false,
    pickupKind: "health",
  };
  runtime.coinPickups.push(healthPickup);
}

function getPickupScreenCenterIfCurrentRoom(
  runtime: GameRuntime,
  roomGridX: number,
  roomGridY: number,
  normX: number,
  normY: number,
): Point2D | null {
  if (roomGridX !== runtime.roomGridX || roomGridY !== runtime.roomGridY) {
    return null;
  }
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    getInnerScaleMultiplier(runtime),
  );
  const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);
  return {
    x: walk.left + normX * (walk.right - walk.left),
    y: walk.top + normY * (walk.bottom - walk.top),
  };
}

function pickupBobOffsetY(timeMs: number, amplitudePixels: number): number {
  return Math.sin((timeMs / PICKUP_BOB_PERIOD_MS) * Math.PI * 2) * amplitudePixels;
}

function drawBobbingPickupWithShadow(
  context: CanvasRenderingContext2D,
  img: HTMLImageElement,
  centerX: number,
  centerY: number,
  timeMs: number,
  worldScale: number,
  bobAmplitude: number,
  grayscale: boolean,
): void {
  const nw: number = img.naturalWidth;
  const nh: number = img.naturalHeight;
  if (nw <= 0 || nh <= 0) {
    return;
  }
  const dw: number = nw * worldScale;
  const dh: number = nh * worldScale;
  const bob: number = pickupBobOffsetY(timeMs, bobAmplitude);
  const drawX: number = centerX - dw / 2;
  const drawY: number = centerY - dh / 2 + bob;
  context.save();
  context.fillStyle = "rgba(0, 0, 0, 0.32)";
  context.beginPath();
  context.ellipse(centerX + 1, centerY + dh * 0.42 + bob * 0.12, dw * 0.38, dh * 0.11, 0, 0, Math.PI * 2);
  context.fill();
  if (grayscale) {
    context.filter = "grayscale(1) brightness(0.82)";
  }
  context.drawImage(img, drawX, drawY, dw, dh);
  context.filter = "none";
  context.restore();
}

function updateCoinAndKeyPickups(runtime: GameRuntime): void {
  if (runtime.gamePhase !== "playing") {
    return;
  }
  const t: number = runtime.lastTimestampMs;
  let i: number = 0;
  for (; i < runtime.coinPickups.length; i = i + 1) {
    const c: WorldCoinPickup = runtime.coinPickups[i];
    if (c.isCollected) {
      continue;
    }
    const p: Point2D | null = getPickupScreenCenterIfCurrentRoom(runtime, c.roomGridX, c.roomGridY, c.normX, c.normY);
    if (p === null) {
      continue;
    }
    const bob: number = pickupBobOffsetY(t, PICKUP_BOB_AMPLITUDE_WORLD_PIXELS);
    const isHealth: boolean = c.pickupKind === "health";
    const pickupRadius: number = isHealth ? HEALTH_PICKUP_RADIUS_PIXELS : COIN_PICKUP_RADIUS_PIXELS;
    const overlapsPickup: boolean = doTwoCirclesOverlap(
      runtime.playerPositionX,
      runtime.playerPositionY,
      PLAYER_COLLISION_RADIUS_PIXELS,
      p.x,
      p.y + bob,
      pickupRadius,
    );
    if (overlapsPickup) {
      c.isCollected = true;
      if (isHealth) {
        runtime.playerCurrentHealth = Math.min(
          runtime.playerMaxHealth,
          runtime.playerCurrentHealth + HEALTH_PACK_HEAL_AMOUNT,
        );
        playSfx("heal");
      } else {
        runtime.playerCoinCount = runtime.playerCoinCount + 1;
        playSfx("coin");
      }
    }
  }
  if (!runtime.playerHasKey) {
    const pk: Point2D | null = getPickupScreenCenterIfCurrentRoom(
      runtime,
      runtime.keyRoomGridX,
      runtime.keyRoomGridY,
      runtime.keyNormX,
      runtime.keyNormY,
    );
    if (pk !== null) {
      const bobK: number = pickupBobOffsetY(t, PICKUP_BOB_AMPLITUDE_WORLD_PIXELS);
      const overlapsKey: boolean = doTwoCirclesOverlap(
        runtime.playerPositionX,
        runtime.playerPositionY,
        PLAYER_COLLISION_RADIUS_PIXELS,
        pk.x,
        pk.y + bobK,
        KEY_PICKUP_RADIUS_PIXELS,
      );
      if (overlapsKey) {
        runtime.playerHasKey = true;
        playSfx("key");
      }
    }
  }
}

function drawBobbingHealthPickupWorld(
  context: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  timeMs: number,
): void {
  const bob: number = pickupBobOffsetY(timeMs, PICKUP_BOB_AMPLITUDE_WORLD_PIXELS);
  const y: number = centerY + bob;
  const w: number = 22;
  const h: number = 26;
  context.save();
  context.fillStyle = "rgba(0, 0, 0, 0.3)";
  context.beginPath();
  context.ellipse(centerX + 1, y + h * 0.42, w * 0.55, h * 0.14, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#4a3728";
  context.strokeStyle = "#2a1f16";
  context.lineWidth = 1;
  context.beginPath();
  context.rect(centerX - w / 2, y - h / 2, w, h);
  context.fill();
  context.stroke();
  context.fillStyle = "#6b5344";
  context.fillRect(centerX - w / 2 + 2, y - h / 2 + 2, w - 4, 4);
  context.fillStyle = "#8b1a1a";
  const cx: number = centerX;
  const cy: number = y - 1;
  context.fillRect(cx - 1, cy - 5, 2, 10);
  context.fillRect(cx - 4, cy - 1, 8, 2);
  context.restore();
}

function drawWorldCoinsAndKey(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  const t: number = runtime.lastTimestampMs;
  let i: number = 0;
  for (; i < runtime.coinPickups.length; i = i + 1) {
    const c: WorldCoinPickup = runtime.coinPickups[i];
    if (c.isCollected) {
      continue;
    }
    const p: Point2D | null = getPickupScreenCenterIfCurrentRoom(runtime, c.roomGridX, c.roomGridY, c.normX, c.normY);
    if (p === null) {
      continue;
    }
    if (c.pickupKind === "health") {
      drawBobbingHealthPickupWorld(context, p.x, p.y, t);
      continue;
    }
    drawBobbingPickupWithShadow(
      context,
      runtime.images.coin,
      p.x,
      p.y,
      t,
      WORLD_COIN_DRAW_SCALE,
      PICKUP_BOB_AMPLITUDE_WORLD_PIXELS,
      false,
    );
  }
  if (!runtime.playerHasKey) {
    const pk: Point2D | null = getPickupScreenCenterIfCurrentRoom(
      runtime,
      runtime.keyRoomGridX,
      runtime.keyRoomGridY,
      runtime.keyNormX,
      runtime.keyNormY,
    );
    if (pk !== null) {
      drawBobbingPickupWithShadow(
        context,
        runtime.images.key,
        pk.x,
        pk.y,
        t,
        WORLD_KEY_DRAW_SCALE,
        PICKUP_BOB_AMPLITUDE_WORLD_PIXELS,
        false,
      );
    }
  }
}

/**
 * Deterministischer Zufallszahlengenerator (0 … 1), pro Raum reproduzierbar.
 */
function makeSeededRandom01(seed: number): () => number {
  let s: number = seed >>> 0;
  if (s === 0) {
    s = 1;
  }
  return (): number => {
    s = Math.imul(48271, s) + 1;
    return (s >>> 0) / 4294967296;
  };
}

function buildObstaclesForCurrentRoom(runtime: GameRuntime): void {
  runtime.roomObstacles = [];
  const layout: FloorLayout = runtime.floorLayout;
  const gx: number = runtime.roomGridX;
  const gy: number = runtime.roomGridY;
  if (!layout.hasRoom[gy][gx] || layout.roomKind[gy][gx] !== "combat") {
    return;
  }
  const levelIdx: number = Math.min(Math.max(0, runtime.currentLevelIndex), LAST_DUNGEON_LEVEL_INDEX);
  const seed: number = gx * 3129871 + gy * 7919 + levelIdx * 104729 + 20250428;
  const rnd: () => number = makeSeededRandom01(seed);
  const inner: AxisAlignedRectangle = computeInnerRoomRectangle(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    getInnerScaleMultiplier(runtime),
  );
  const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);
  const ww: number = walk.right - walk.left;
  const hh: number = walk.bottom - walk.top;
  if (ww <= 40 || hh <= 40) {
    return;
  }
  const count: number =
    ROOM_OBSTACLE_COUNT_MIN +
    Math.floor(rnd() * (ROOM_OBSTACLE_COUNT_MAX - ROOM_OBSTACLE_COUNT_MIN + 1));
  const placed: Point2D[] = [];
  const radii: number[] = [];
  let i: number = 0;
  for (i = 0; i < count; i = i + 1) {
    let attempt: number = 0;
    let placedOne: boolean = false;
    for (attempt = 0; attempt < 70; attempt = attempt + 1) {
      const wx: number = walk.left + (14 + rnd() * (ww - 28));
      const wy: number = walk.top + (14 + rnd() * (hh - 28));
      const dxP: number = wx - runtime.playerPositionX;
      const dyP: number = wy - runtime.playerPositionY;
      if (Math.hypot(dxP, dyP) < 88) {
        continue;
      }
      const rPix: number =
        ROOM_OBSTACLE_RADIUS_MIN_PIXELS +
        Math.floor(rnd() * (ROOM_OBSTACLE_RADIUS_MAX_PIXELS - ROOM_OBSTACLE_RADIUS_MIN_PIXELS + 1));
      let j: number = 0;
      let overlapsOther: boolean = false;
      for (j = 0; j < placed.length; j = j + 1) {
        if (Math.hypot(wx - placed[j].x, wy - placed[j].y) < rPix + radii[j] + 10) {
          overlapsOther = true;
          break;
        }
      }
      if (overlapsOther) {
        continue;
      }
      const nx: number = (wx - walk.left) / ww;
      const ny: number = (wy - walk.top) / hh;
      const shapeVariant: number = Math.floor(rnd() * 3);
      runtime.roomObstacles.push({
        roomGridX: gx,
        roomGridY: gy,
        normX: nx,
        normY: ny,
        radiusPixels: rPix,
        shapeVariant: shapeVariant,
      });
      placed.push({ x: wx, y: wy });
      radii.push(rPix);
      placedOne = true;
      break;
    }
    if (!placedOne) {
      break;
    }
  }
}

function getObstacleWorldCenterIfCurrentRoom(runtime: GameRuntime, obstacle: WorldObstacle): Point2D | null {
  return getPickupScreenCenterIfCurrentRoom(
    runtime,
    obstacle.roomGridX,
    obstacle.roomGridY,
    obstacle.normX,
    obstacle.normY,
  );
}

function circleOverlapsAnyObstacleInCurrentRoom(
  runtime: GameRuntime,
  centerX: number,
  centerY: number,
  radiusPixels: number,
): boolean {
  let i: number = 0;
  for (i = 0; i < runtime.roomObstacles.length; i = i + 1) {
    const o: WorldObstacle = runtime.roomObstacles[i];
    const p: Point2D | null = getObstacleWorldCenterIfCurrentRoom(runtime, o);
    if (p === null) {
      continue;
    }
    if (doTwoCirclesOverlap(centerX, centerY, radiusPixels, p.x, p.y, o.radiusPixels)) {
      return true;
    }
  }
  return false;
}

function separatePositionFromObstacles(
  runtime: GameRuntime,
  centerX: number,
  centerY: number,
  radiusPixels: number,
): Point2D {
  let ax: number = centerX;
  let ay: number = centerY;
  let pass: number = 0;
  for (pass = 0; pass < 4; pass = pass + 1) {
    let i: number = 0;
    for (i = 0; i < runtime.roomObstacles.length; i = i + 1) {
      const o: WorldObstacle = runtime.roomObstacles[i];
      const p: Point2D | null = getObstacleWorldCenterIfCurrentRoom(runtime, o);
      if (p === null) {
        continue;
      }
      const dx: number = ax - p.x;
      const dy: number = ay - p.y;
      const d: number = Math.hypot(dx, dy);
      const minD: number = o.radiusPixels + radiusPixels;
      if (d < 0.001 || d >= minD) {
        continue;
      }
      const overlap: number = minD - d;
      ax = ax + (dx / d) * overlap;
      ay = ay + (dy / d) * overlap;
    }
  }
  return { x: ax, y: ay };
}

/**
 * Leiter-Tür (Exit-Wand): nutzbar nur mit Schlüssel — kein Zwang, alle Kampf-Räume zu leeren.
 */
function computeStairsPassable(runtime: GameRuntime): boolean {
  return runtime.playerHasKey;
}

/**
 * Spawnt Gegner für den aktuellen Raster-Raum (nur beim ersten Besuch ohne Clear-Flag).
 */
function spawnEnemiesForCurrentRoomIfNeeded(runtime: GameRuntime): void {
  const layout: FloorLayout = runtime.floorLayout;
  const gx: number = runtime.roomGridX;
  const gy: number = runtime.roomGridY;
  if (!layout.hasRoom[gy][gx]) {
    return;
  }
  if (runtime.roomClearedGrid[gy][gx]) {
    return;
  }
  if (runtime.isArenaMode) {
    spawnArenaBoss(runtime);
    console.log("Arena: Boss erscheint.");
    return;
  }
  const kind = layout.roomKind[gy][gx];
  if (kind === "start") {
    return;
  }
  if (kind === "exit") {
    return;
  }
  if (kind === "combat") {
    const levelIdx: number = Math.min(Math.max(0, runtime.currentLevelIndex), LAST_DUNGEON_LEVEL_INDEX);
    const sparseRoom: boolean =
      (runtime.roomGridX * 19 + runtime.roomGridY * 31 + levelIdx * 7) % COMBAT_ROOM_ENEMY_PACK_SKIP_MOD === 0;
    const countRoll: number =
      (runtime.roomGridX * 11 + runtime.roomGridY * 17 + levelIdx * 5) % COMBAT_ROOM_ENEMY_COUNT_MAX;
    let perRoom: number = 1 + countRoll;
    if (sparseRoom) {
      perRoom = 1;
    }
    spawnNormalEnemiesForLevel(runtime, perRoom);
  }
}

/**
 * Nach Raumwechsel: Gegnerliste leeren und neuen Raum befüllen.
 */
function enterRoomAndSetupEnemies(runtime: GameRuntime): void {
  runtime.roomVisitedGrid[runtime.roomGridY][runtime.roomGridX] = true;
  runtime.enemies = [];
  runtime.arrows = [];
  buildObstaclesForCurrentRoom(runtime);
  spawnEnemiesForCurrentRoomIfNeeded(runtime);
  refreshDoorState(runtime);
}

/**
 * Prüft, ob zwei Kreise sich überschneiden.
 * @param centerAX Mittelpunkt A X
 * @param centerAY Mittelpunkt A Y
 * @param radiusA Radius A
 * @param centerBX Mittelpunkt B X
 * @param centerBY Mittelpunkt B Y
 * @param radiusB Radius B
 */
function doTwoCirclesOverlap(
  centerAX: number,
  centerAY: number,
  radiusA: number,
  centerBX: number,
  centerBY: number,
  radiusB: number,
): boolean {
  const deltaX: number = centerAX - centerBX;
  const deltaY: number = centerAY - centerBY;
  const distanceSquared: number = deltaX * deltaX + deltaY * deltaY;
  const combinedRadius: number = radiusA + radiusB;
  const combinedRadiusSquared: number = combinedRadius * combinedRadius;
  if (distanceSquared <= combinedRadiusSquared) {
    return true;
  }
  return false;
}

/**
 * Ermittelt den Kollisionsradius eines Gegners.
 * @param enemy Der Gegner
 */
function getEnemyCollisionRadiusPixels(enemy: EnemyEntity): number {
  if (enemy.isBoss) {
    return BOSS_COLLISION_RADIUS_PIXELS;
  }
  if (enemy.isMinion) {
    return MINION_COLLISION_RADIUS_PIXELS;
  }
  return NORMAL_ENEMY_COLLISION_RADIUS_PIXELS;
}

function createLivingEnemyBase(opts: {
  positionX: number;
  positionY: number;
  maxHealth: number;
  speed: number;
  isBoss: boolean;
  isMinion: boolean;
  kind: EnemyKind;
  damageToPlayerScale?: number;
}): EnemyEntity {
  const damageToPlayerScale: number = opts.damageToPlayerScale !== undefined ? opts.damageToPlayerScale : 1;
  return {
    positionX: opts.positionX,
    positionY: opts.positionY,
    velocityX: 0,
    velocityY: 0,
    facingAngleRadians: 0,
    currentHealth: opts.maxHealth,
    maxHealth: opts.maxHealth,
    moveSpeedPixelsPerSecond: opts.speed,
    isAlive: true,
    isBoss: opts.isBoss,
    isMinion: opts.isMinion,
    timeSinceLastMinionSpawnMs: 0,
    lastHitSwordSwingId: 0,
    animTimeMs: 0,
    animState: "idle",
    spriteVariantIndex: Math.floor(Math.random() * ENEMY_SPRITE_VARIANT_COUNT),
    kind: opts.kind,
    attackTimerMs: 0,
    meleeHitActiveMs: 0,
    arenaBossPhase: 0,
    arenaBossPhaseTimerMs: 0,
    arenaBossDashAngle: 0,
    arenaBossSlamDidDamage: false,
    arenaBossDashDidDamage: false,
    knockbackVelX: 0,
    knockbackVelY: 0,
    damageToPlayerScale: damageToPlayerScale,
  };
}

function getRuntimeDoorImages(runtime: GameRuntime): RoomSideDoorImages {
  return {
    northOpen: runtime.images.doorNorth,
    northClosed: runtime.images.doorNorthClosed,
    southOpen: runtime.images.doorSouth,
    southClosed: runtime.images.doorSouthClosed,
    eastOpen: runtime.images.doorEast,
    eastClosed: runtime.images.doorEastClosed,
    westOpen: runtime.images.doorWest,
    westClosed: runtime.images.doorWestClosed,
  };
}

/**
 * Legt Joystick-Mittelpunkt und Angriffs-Button aus Canvas-Größe fest.
 * @param runtime Der Laufzeit-Zustand
 */
function recomputeUiAnchors(runtime: GameRuntime): void {
  runtime.joystickCenterX = JOYSTICK_CENTER_OFFSET_X_PIXELS;
  runtime.joystickCenterY = runtime.canvasHeightPixel - JOYSTICK_CENTER_OFFSET_Y_PIXELS;
  runtime.attackButtonCenterX = runtime.canvasWidthPixel - ATTACK_BUTTON_OFFSET_X_PIXELS;
  runtime.attackButtonCenterY = runtime.canvasHeightPixel - ATTACK_BUTTON_OFFSET_Y_PIXELS;
}

/**
 * Erzeugt den Startzustand des Spiels.
 * @param images Geladene Bilder
 * @param canvasWidthPixel Canvas-Breite
 * @param canvasHeightPixel Canvas-Höhe
 */
export function createGameRuntime(
  images: LoadedGameImages,
  canvasWidthPixel: number,
  canvasHeightPixel: number,
): GameRuntime {
  const bootLayout: FloorLayout = generateFloorLayout(0);
  const runtime: GameRuntime = {
    images: images,
    canvasWidthPixel: canvasWidthPixel,
    canvasHeightPixel: canvasHeightPixel,
    gamePhase: "playing",
    lastTimestampMs: 0,
    playerPositionX: canvasWidthPixel / 2,
    playerPositionY: canvasHeightPixel / 2,
    playerFacingAngleRadians: 0,
    playerAttackAngleRadians: 0,
    playerCurrentHealth: PLAYER_MAX_HEALTH_INITIAL,
    playerMaxHealth: PLAYER_MAX_HEALTH_INITIAL,
    playerInvincibilityRemainingMs: 0,
    playerHitFeedbackRemainingMs: 0,
    playerMoveSpeedMultiplier: 1,
    playerAttackDamageMultiplier: 1,
    moveInputX: 0,
    moveInputY: 0,
    joystickIsActive: false,
    joystickFingerId: null,
    joystickKnobOffsetX: 0,
    joystickKnobOffsetY: 0,
    joystickCenterX: 0,
    joystickCenterY: 0,
    attackButtonCenterX: 0,
    attackButtonCenterY: 0,
    attackJoystickIsActive: false,
    attackJoystickFingerId: null,
    attackJoystickKnobOffsetX: 0,
    attackJoystickKnobOffsetY: 0,
    attackJoystickPointerStartX: 0,
    attackJoystickPointerStartY: 0,
    isMouseAttackJoystickActive: false,
    swordCooldownRemainingMs: 0,
    swordSwingRemainingMs: 0,
    bowCooldownRemainingMs: 0,
    currentLevelIndex: 0,
    enemies: [],
    arrows: [],
    isDoorOpen: false,
    isArenaMode: false,
    postShopContinueTarget: "dungeon",
    postShopDungeonLevelIndex: 0,
    shopCardOptions: ["maxHp", "moveSpeed", "attackDamage"],
    playerHasDaggerWeapon: false,
    playerHasSpearWeapon: false,
    playerHasCrossbowWeapon: false,
    playerCoinCount: 0,
    playerHasKey: false,
    keyRoomGridX: 0,
    keyRoomGridY: 0,
    keyNormX: 0.5,
    keyNormY: 0.5,
    coinPickups: [],
    roomObstacles: [],
    pinchHasPreviousSample: false,
    lastPinchDistancePixels: 0,
    cameraScale: CAMERA_SCALE_INITIAL,
    joystickPointerStartX: 0,
    joystickPointerStartY: 0,
    swordSwingId: 0,
    isKeyboardNorthHeld: false,
    isKeyboardSouthHeld: false,
    isKeyboardWestHeld: false,
    isKeyboardEastHeld: false,
    isKeyboardAttackNorthHeld: false,
    isKeyboardAttackSouthHeld: false,
    isKeyboardAttackWestHeld: false,
    isKeyboardAttackEastHeld: false,
    isMouseJoystickActive: false,
    floorLayout: bootLayout,
    roomGridX: bootLayout.startGridX,
    roomGridY: bootLayout.startGridY,
    roomClearedGrid: createRoomClearedGrid(bootLayout.gridSize),
    roomVisitedGrid: createRoomClearedGrid(bootLayout.gridSize),
    roomTransitionCooldownRemainingMs: 0,
    playerAnimTimeMs: 0,
    playerAnimState: "idle",
  };
  recomputeUiAnchors(runtime);
  startLevel(runtime, 0);
  console.log("Spiel-Laufzeit wurde initialisiert. Level startet bei 1.");
  return runtime;
}

/**
 * Passt Canvas-Größe im Zustand an (Resize).
 * @param runtime Der Laufzeit-Zustand
 * @param newWidthPixel Neue Breite
 * @param newHeightPixel Neue Höhe
 */
export function resizeGameRuntime(
  runtime: GameRuntime,
  newWidthPixel: number,
  newHeightPixel: number,
): void {
  runtime.canvasWidthPixel = newWidthPixel;
  runtime.canvasHeightPixel = newHeightPixel;
  recomputeUiAnchors(runtime);
  console.log("Canvas-Größe angepasst:", newWidthPixel, "x", newHeightPixel);
}

/**
 * Startet ein Level neu: neues 5x5-Raum-Layout, Start-Raum, Gegner nach Raumtyp.
 * @param runtime Der Laufzeit-Zustand
 * @param levelIndex 0-basiert: 0 = Level 1
 */
export function startLevel(runtime: GameRuntime, levelIndex: number): void {
  if (levelIndex < 0 || levelIndex > LAST_DUNGEON_LEVEL_INDEX) {
    console.warn("startLevel: ungültiger Dungeon-Index:", levelIndex);
    return;
  }
  runtime.isArenaMode = false;
  runtime.currentLevelIndex = levelIndex;
  runtime.isDoorOpen = false;
  runtime.swordSwingRemainingMs = 0;
  runtime.swordCooldownRemainingMs = 0;
  runtime.bowCooldownRemainingMs = 0;
  runtime.isMouseJoystickActive = false;
  runtime.isMouseAttackJoystickActive = false;
  runtime.attackJoystickIsActive = false;
  runtime.attackJoystickFingerId = null;
  runtime.attackJoystickKnobOffsetX = 0;
  runtime.attackJoystickKnobOffsetY = 0;
  runtime.isKeyboardNorthHeld = false;
  runtime.isKeyboardSouthHeld = false;
  runtime.isKeyboardWestHeld = false;
  runtime.isKeyboardEastHeld = false;
  runtime.isKeyboardAttackNorthHeld = false;
  runtime.isKeyboardAttackSouthHeld = false;
  runtime.isKeyboardAttackWestHeld = false;
  runtime.isKeyboardAttackEastHeld = false;

  runtime.roomTransitionCooldownRemainingMs = 0;

  runtime.playerAnimTimeMs = 0;
  runtime.playerAnimState = "idle";
  runtime.playerHitFeedbackRemainingMs = 0;

  runtime.floorLayout = generateFloorLayout(levelIndex);
  runtime.roomGridX = runtime.floorLayout.startGridX;
  runtime.roomGridY = runtime.floorLayout.startGridY;
  runtime.roomClearedGrid = createRoomClearedGrid(runtime.floorLayout.gridSize);
  runtime.roomVisitedGrid = createRoomClearedGrid(runtime.floorLayout.gridSize);

  runtime.coinPickups = [];
  runtime.playerHasKey = false;
  placeLevelKey(runtime);

  const innerRoom: AxisAlignedRectangle = computeInnerRoomRectangle(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    getInnerScaleMultiplier(runtime),
  );
  const walkableRoom = computeWalkableRoomRectangle(innerRoom);
  const spawnPlayerX: number = (walkableRoom.left + walkableRoom.right) / 2;
  const spawnPlayerY: number = walkableRoom.bottom - PLAYER_COLLISION_RADIUS_PIXELS - 26;
  runtime.playerPositionX = spawnPlayerX;
  runtime.playerPositionY = spawnPlayerY;

  enterRoomAndSetupEnemies(runtime);
  console.log("Level neu gestartet. Index:", levelIndex, "Start-Raster:", runtime.roomGridX, runtime.roomGridY);
}

/**
 * Boss-Arena: ein großer Kampfraum, kein Dungeon-Layout-Wechsel.
 */
export function startArena(runtime: GameRuntime): void {
  runtime.isArenaMode = true;
  runtime.currentLevelIndex = DUNGEON_LEVEL_COUNT;
  runtime.gamePhase = "playing";
  runtime.isDoorOpen = false;
  runtime.swordSwingRemainingMs = 0;
  runtime.swordCooldownRemainingMs = 0;
  runtime.bowCooldownRemainingMs = 0;
  runtime.isMouseJoystickActive = false;
  runtime.isMouseAttackJoystickActive = false;
  runtime.attackJoystickIsActive = false;
  runtime.attackJoystickFingerId = null;
  runtime.attackJoystickKnobOffsetX = 0;
  runtime.attackJoystickKnobOffsetY = 0;
  runtime.isKeyboardNorthHeld = false;
  runtime.isKeyboardSouthHeld = false;
  runtime.isKeyboardWestHeld = false;
  runtime.isKeyboardEastHeld = false;
  runtime.isKeyboardAttackNorthHeld = false;
  runtime.isKeyboardAttackSouthHeld = false;
  runtime.isKeyboardAttackWestHeld = false;
  runtime.isKeyboardAttackEastHeld = false;
  runtime.roomTransitionCooldownRemainingMs = 0;
  runtime.playerAnimTimeMs = 0;
  runtime.playerAnimState = "idle";
  runtime.playerHitFeedbackRemainingMs = 0;
  runtime.floorLayout = buildSingleCenterRoomLayout();
  runtime.roomGridX = runtime.floorLayout.startGridX;
  runtime.roomGridY = runtime.floorLayout.startGridY;
  runtime.roomClearedGrid = createRoomClearedGrid(runtime.floorLayout.gridSize);
  runtime.roomVisitedGrid = createRoomClearedGrid(runtime.floorLayout.gridSize);
  runtime.coinPickups = [];
  runtime.playerHasKey = false;
  const innerRoom: AxisAlignedRectangle = computeInnerRoomRectangle(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    getInnerScaleMultiplier(runtime),
  );
  const walkableRoom = computeWalkableRoomRectangle(innerRoom);
  const spawnPlayerX: number = (walkableRoom.left + walkableRoom.right) / 2;
  const spawnPlayerY: number = walkableRoom.bottom - PLAYER_COLLISION_RADIUS_PIXELS - 26;
  runtime.playerPositionX = spawnPlayerX;
  runtime.playerPositionY = spawnPlayerY;
  enterRoomAndSetupEnemies(runtime);
  console.log("Arena gestartet.");
}

/**
 * Spawnt normale Slime-Gegner (Nah und Fern).
 * @param runtime Der Laufzeit-Zustand
 * @param enemyCount Anzahl
 */
function spawnNormalEnemiesForLevel(runtime: GameRuntime, enemyCount: number): void {
  const levelIdx: number = Math.min(Math.max(0, runtime.currentLevelIndex), LAST_DUNGEON_LEVEL_INDEX);
  const healthFactor: number = LEVEL_ENEMY_HEALTH_FACTORS[levelIdx];
  const speedFactor: number = LEVEL_ENEMY_SPEED_FACTORS[levelIdx];
  const damageScale: number = LEVEL_ENEMY_DAMAGE_TO_PLAYER_FACTORS[levelIdx];
  const innerMul: number = getInnerScaleMultiplier(runtime);
  let index: number = 0;
  for (index = 0; index < enemyCount; index = index + 1) {
    let spawnPoint: Point2D = pickRandomEnemySpawnPosition(
      runtime.canvasWidthPixel,
      runtime.canvasHeightPixel,
      runtime.playerPositionX,
      runtime.playerPositionY,
      ENEMY_SPAWN_MIN_DISTANCE_TO_PLAYER_PIXELS,
      NORMAL_ENEMY_COLLISION_RADIUS_PIXELS,
      innerMul,
    );
    let spawnAttempt: number = 0;
    for (spawnAttempt = 0; spawnAttempt < 45; spawnAttempt = spawnAttempt + 1) {
      if (
        !circleOverlapsAnyObstacleInCurrentRoom(
          runtime,
          spawnPoint.x,
          spawnPoint.y,
          NORMAL_ENEMY_COLLISION_RADIUS_PIXELS,
        )
      ) {
        break;
      }
      spawnPoint = pickRandomEnemySpawnPosition(
        runtime.canvasWidthPixel,
        runtime.canvasHeightPixel,
        runtime.playerPositionX,
        runtime.playerPositionY,
        ENEMY_SPAWN_MIN_DISTANCE_TO_PLAYER_PIXELS,
        NORMAL_ENEMY_COLLISION_RADIUS_PIXELS,
        innerMul,
      );
    }
    const maxHealthValue: number = Math.round(ENEMY_HEALTH_BASE * healthFactor);
    const kind: EnemyKind = Math.random() < 0.5 ? "ranged" : "melee";
    const enemy: EnemyEntity = createLivingEnemyBase({
      positionX: spawnPoint.x,
      positionY: spawnPoint.y,
      maxHealth: maxHealthValue,
      speed: ENEMY_SPEED_BASE_PIXELS_PER_SECOND * speedFactor,
      isBoss: false,
      isMinion: false,
      kind: kind,
      damageToPlayerScale: damageScale,
    });
    runtime.enemies.push(enemy);
  }
}

/**
 * Arena-Endboss mit Zustandsmaschine.
 */
function spawnArenaBoss(runtime: GameRuntime): void {
  const innerMul: number = getInnerScaleMultiplier(runtime);
  const spawnPoint: Point2D = pickRandomEnemySpawnPosition(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    runtime.playerPositionX,
    runtime.playerPositionY,
    ENEMY_SPAWN_MIN_DISTANCE_TO_PLAYER_PIXELS + 40,
    BOSS_COLLISION_RADIUS_PIXELS,
    innerMul,
  );
  const boss: EnemyEntity = createLivingEnemyBase({
    positionX: spawnPoint.x,
    positionY: spawnPoint.y,
    maxHealth: ARENA_BOSS_MAX_HEALTH,
    speed: BOSS_SPEED_PIXELS_PER_SECOND,
    isBoss: true,
    isMinion: false,
    kind: "melee",
    damageToPlayerScale: 1,
  });
  boss.spriteVariantIndex = 0;
  boss.arenaBossPhase = 0;
  boss.arenaBossPhaseTimerMs = 950;
  runtime.enemies.push(boss);
}

/**
 * Spawnt einen kleinen Diener beim Dungeon-Boss (nicht in der Arena).
 * @param runtime Der Laufzeit-Zustand
 * @param boss Der Boss
 */
function spawnMinionNearBoss(runtime: GameRuntime, boss: EnemyEntity): void {
  const angle: number = Math.random() * Math.PI * 2;
  const distance: number = BOSS_COLLISION_RADIUS_PIXELS + 30;
  const mask = getRoomNeighborMask(runtime.floorLayout, runtime.roomGridX, runtime.roomGridY);
  let minionX: number = boss.positionX + Math.cos(angle) * distance;
  let minionY: number = boss.positionY + Math.sin(angle) * distance;
  const clampedMinion: Point2D = clampEnemyCenterToRoom(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    MINION_COLLISION_RADIUS_PIXELS,
    { x: minionX, y: minionY },
    getRuntimeDoorImages(runtime),
    runtime.isDoorOpen,
    mask.north,
    mask.south,
    mask.east,
    mask.west,
    getInnerScaleMultiplier(runtime),
  );
  minionX = clampedMinion.x;
  minionY = clampedMinion.y;
  const levelIdx: number = Math.min(Math.max(0, runtime.currentLevelIndex), LAST_DUNGEON_LEVEL_INDEX);
  const damageScale: number = LEVEL_ENEMY_DAMAGE_TO_PLAYER_FACTORS[levelIdx];
  const minion: EnemyEntity = createLivingEnemyBase({
    positionX: minionX,
    positionY: minionY,
    maxHealth: MINION_HEALTH,
    speed: MINION_SPEED_PIXELS_PER_SECOND,
    isBoss: false,
    isMinion: true,
    kind: "melee",
    damageToPlayerScale: damageScale,
  });
  runtime.enemies.push(minion);
  console.log("Boss hat einen Diener gespawnt.");
}

/**
 * Zählt lebende Gegner.
 * @param runtime Der Laufzeit-Zustand
 */
function countLivingEnemies(runtime: GameRuntime): number {
  let count: number = 0;
  let i: number = 0;
  for (i = 0; i < runtime.enemies.length; i = i + 1) {
    if (runtime.enemies[i].isAlive) {
      count = count + 1;
    }
  }
  return count;
}

/**
 * Seitentüren: nur offen, wenn keine lebenden Gegner mehr im Raum sind.
 */
function refreshDoorState(runtime: GameRuntime): void {
  const living: number = countLivingEnemies(runtime);
  const wasOpen: boolean = runtime.isDoorOpen;
  runtime.isDoorOpen = living === 0;
  if (!wasOpen && runtime.isDoorOpen) {
    playSfx("door");
  }
  if (living === 0) {
    runtime.roomClearedGrid[runtime.roomGridY][runtime.roomGridX] = true;
    console.log("Raum frei: Kampf abgeschlossen.");
  }
}

function computeKeyboardAttackDirection(runtime: GameRuntime): Point2D {
  let axisX: number = 0;
  let axisY: number = 0;
  if (runtime.isKeyboardAttackEastHeld) {
    axisX = axisX + 1;
  }
  if (runtime.isKeyboardAttackWestHeld) {
    axisX = axisX - 1;
  }
  if (runtime.isKeyboardAttackSouthHeld) {
    axisY = axisY + 1;
  }
  if (runtime.isKeyboardAttackNorthHeld) {
    axisY = axisY - 1;
  }
  if (axisX === 0 && axisY === 0) {
    return { x: 0, y: 0 };
  }
  const length: number = Math.hypot(axisX, axisY);
  return { x: axisX / length, y: axisY / length };
}

function updatePlayerAttackAim(runtime: GameRuntime): void {
  let dedicated: boolean = false;
  const kbAttack: Point2D = computeKeyboardAttackDirection(runtime);
  if (kbAttack.x !== 0 || kbAttack.y !== 0) {
    runtime.playerAttackAngleRadians = Math.atan2(kbAttack.y, kbAttack.x);
    dedicated = true;
  } else if (runtime.attackJoystickIsActive || runtime.isMouseAttackJoystickActive) {
    const ox: number = runtime.attackJoystickKnobOffsetX;
    const oy: number = runtime.attackJoystickKnobOffsetY;
    const minMag: number = JOYSTICK_KNOB_MAX_OFFSET_PIXELS * 0.12;
    if (Math.hypot(ox, oy) > minMag) {
      runtime.playerAttackAngleRadians = Math.atan2(oy, ox);
      dedicated = true;
    }
  }
  if (!dedicated) {
    runtime.playerAttackAngleRadians = runtime.playerFacingAngleRadians;
  }
}

function playerSwordObbHitsEnemyCenter(
  playerX: number,
  playerY: number,
  attackAngleRadians: number,
  hitCenterForwardPixels: number,
  halfWidth: number,
  halfDepth: number,
  enemyX: number,
  enemyY: number,
): boolean {
  const fx: number = Math.cos(attackAngleRadians);
  const fy: number = Math.sin(attackAngleRadians);
  const cx: number = playerX + fx * hitCenterForwardPixels;
  const cy: number = playerY + fy * hitCenterForwardPixels;
  const lx: number = enemyX - cx;
  const ly: number = enemyY - cy;
  const along: number = lx * fx + ly * fy;
  const perp: number = -lx * fy + ly * fx;
  if (along < -halfDepth || along > halfDepth) {
    return false;
  }
  if (Math.abs(perp) > halfWidth) {
    return false;
  }
  return true;
}

function applyKnockbackFromPlayerToEnemy(runtime: GameRuntime, enemy: EnemyEntity): void {
  const dx: number = enemy.positionX - runtime.playerPositionX;
  const dy: number = enemy.positionY - runtime.playerPositionY;
  const d: number = Math.hypot(dx, dy);
  if (d < 0.001) {
    return;
  }
  enemy.knockbackVelX = enemy.knockbackVelX + (dx / d) * PLAYER_HIT_KNOCKBACK_SPEED;
  enemy.knockbackVelY = enemy.knockbackVelY + (dy / d) * PLAYER_HIT_KNOCKBACK_SPEED;
}

/**
 * Rückstoß in Pfeilrichtung (besonders spürbar bei der Armbrust).
 */
function applyKnockbackFromPlayerProjectileToEnemy(enemy: EnemyEntity, arrow: ArrowProjectile): void {
  const speed: number =
    arrow.playerBoltVisual === "crossbow_bolt" ? CROSSBOW_ARROW_HIT_KNOCKBACK_SPEED : BOW_ARROW_HIT_KNOCKBACK_SPEED;
  const d: number = Math.hypot(arrow.velocityX, arrow.velocityY);
  if (d < 0.001) {
    return;
  }
  const nx: number = arrow.velocityX / d;
  const ny: number = arrow.velocityY / d;
  enemy.knockbackVelX = enemy.knockbackVelX + nx * speed;
  enemy.knockbackVelY = enemy.knockbackVelY + ny * speed;
}

function getSwordHitDistancePixels(runtime: GameRuntime): number {
  if (runtime.playerHasSpearWeapon) {
    return SWORD_HIT_DISTANCE_SPEAR_PIXELS;
  }
  return SWORD_HIT_DISTANCE_PIXELS;
}

function getSwordCooldownMsForRuntime(runtime: GameRuntime): number {
  if (runtime.playerHasDaggerWeapon) {
    return SWORD_COOLDOWN_DAGGER_MS;
  }
  return SWORD_COOLDOWN_MS;
}

function damagePlayerIfVulnerable(runtime: GameRuntime, amount: number): void {
  if (runtime.playerInvincibilityRemainingMs > 0) {
    return;
  }
  runtime.playerCurrentHealth = runtime.playerCurrentHealth - amount;
  runtime.playerInvincibilityRemainingMs = PLAYER_INVINCIBILITY_DURATION_MS;
  runtime.playerHitFeedbackRemainingMs = PLAYER_HIT_FEEDBACK_DURATION_MS;
  playSfx("hurt");
  if (runtime.playerCurrentHealth <= 0) {
    runtime.playerCurrentHealth = 0;
    runtime.gamePhase = "gameOver";
  }
}

function spawnEnemyBolt(runtime: GameRuntime, fromX: number, fromY: number, dirX: number, dirY: number): void {
  const len: number = Math.hypot(dirX, dirY);
  if (len < 0.001) {
    return;
  }
  const sp: number = ENEMY_BOLT_SPEED_PIXELS_PER_SECOND;
  const nx: number = dirX / len;
  const ny: number = dirY / len;
  const bolt: ArrowProjectile = {
    positionX: fromX + nx * (BOSS_COLLISION_RADIUS_PIXELS * 0.4),
    positionY: fromY + ny * (BOSS_COLLISION_RADIUS_PIXELS * 0.4),
    velocityX: nx * sp,
    velocityY: ny * sp,
    isActive: true,
    owner: "enemy",
  };
  runtime.arrows.push(bolt);
}

/**
 * Prüft, ob der Spieler die Armbrust (Fernkampf) freigeschaltet hat.
 */
function isPlayerUsingBow(runtime: GameRuntime): boolean {
  return runtime.playerHasCrossbowWeapon;
}

/**
 * Versucht einen Angriff auszulösen (Schwert oder Bogen).
 * @param runtime Der Laufzeit-Zustand
 */
export function tryPlayerAttack(runtime: GameRuntime): void {
  if (runtime.gamePhase !== "playing") {
    return;
  }
  if (isPlayerUsingBow(runtime)) {
    if (runtime.bowCooldownRemainingMs > 0) {
      return;
    }
    shootArrow(runtime);
    runtime.bowCooldownRemainingMs = getPlayerBowCooldownMs(runtime);
    playSfx("swing");
    return;
  }
  if (runtime.swordCooldownRemainingMs > 0) {
    return;
  }
  runtime.swordSwingId = runtime.swordSwingId + 1;
  runtime.swordSwingRemainingMs = SWORD_SWING_DURATION_MS;
  runtime.swordCooldownRemainingMs = getSwordCooldownMsForRuntime(runtime);
  playSfx("swing");
}

/**
 * Erzeugt einen neuen Pfeil in Angriffsrichtung.
 * @param runtime Der Laufzeit-Zustand
 */
function shootArrow(runtime: GameRuntime): void {
  const speed: number = ARROW_SPEED_PIXELS_PER_SECOND;
  const dirX: number = Math.cos(runtime.playerAttackAngleRadians);
  const dirY: number = Math.sin(runtime.playerAttackAngleRadians);
  const startDistance: number = PLAYER_COLLISION_RADIUS_PIXELS + 16;
  const arrow: ArrowProjectile = {
    positionX: runtime.playerPositionX + dirX * startDistance,
    positionY: runtime.playerPositionY + dirY * startDistance,
    velocityX: dirX * speed,
    velocityY: dirY * speed,
    isActive: true,
    owner: "player",
    playerBoltVisual: runtime.playerHasCrossbowWeapon ? "crossbow_bolt" : "wood_arrow",
  };
  runtime.arrows.push(arrow);
}

/**
 * Wendet Schwert-Treffer auf alle Gegner an (einmal pro Frame während Swing).
 * @param runtime Der Laufzeit-Zustand
 */
function applySwordHitsIfSwinging(runtime: GameRuntime): void {
  if (runtime.swordSwingRemainingMs <= 0) {
    return;
  }
  const hitForward: number = getSwordHitDistancePixels(runtime);
  const damage: number = Math.round(SWORD_DAMAGE_BASE * runtime.playerAttackDamageMultiplier);
  let i: number = 0;
  for (i = 0; i < runtime.enemies.length; i = i + 1) {
    const enemy: EnemyEntity = runtime.enemies[i];
    if (!enemy.isAlive) {
      continue;
    }
    if (enemy.lastHitSwordSwingId === runtime.swordSwingId) {
      continue;
    }
    const hit: boolean = playerSwordObbHitsEnemyCenter(
      runtime.playerPositionX,
      runtime.playerPositionY,
      runtime.playerAttackAngleRadians,
      hitForward,
      SWORD_HIT_HALF_WIDTH_PIXELS,
      SWORD_HIT_HALF_DEPTH_PIXELS,
      enemy.positionX,
      enemy.positionY,
    );
    if (hit) {
      enemy.lastHitSwordSwingId = runtime.swordSwingId;
      enemy.currentHealth = enemy.currentHealth - damage;
      applyKnockbackFromPlayerToEnemy(runtime, enemy);
      playSfx("hit");
      if (enemy.currentHealth <= 0) {
        enemy.isAlive = false;
        spawnCoinPickupAtEnemyDeath(runtime, enemy.positionX, enemy.positionY);
        if (runtime.isArenaMode && enemy.isBoss) {
          runtime.gamePhase = "youWin";
          console.log("Arena-Boss besiegt.");
        } else {
          console.log("Gegner wurde besiegt.");
        }
      }
    }
  }
  refreshDoorState(runtime);
}

/**
 * Aktualisiert alle Pfeile (Bewegung + Kollisionen).
 * @param runtime Der Laufzeit-Zustand
 * @param deltaMs Delta-Zeit
 */
function updateArrows(runtime: GameRuntime, deltaMs: number): void {
  const deltaSeconds: number = deltaMs / 1000;
  const innerMul: number = getInnerScaleMultiplier(runtime);
  const playerBody: AxisAlignedRectangle = rectFromCenterHalfExtents(
    runtime.playerPositionX,
    runtime.playerPositionY,
    PLAYER_HITBOX_HALF_WIDTH_PIXELS,
    PLAYER_HITBOX_HALF_HEIGHT_PIXELS,
  );
  let i: number = 0;
  for (i = 0; i < runtime.arrows.length; i = i + 1) {
    const arrow: ArrowProjectile = runtime.arrows[i];
    if (!arrow.isActive) {
      continue;
    }
    arrow.positionX = arrow.positionX + arrow.velocityX * deltaSeconds;
    arrow.positionY = arrow.positionY + arrow.velocityY * deltaSeconds;
    if (
      isArrowOutsideInnerRoom(
        runtime.canvasWidthPixel,
        runtime.canvasHeightPixel,
        arrow.positionX,
        arrow.positionY,
        ARROW_HIT_RADIUS_PIXELS,
        innerMul,
      )
    ) {
      arrow.isActive = false;
      continue;
    }
    const projHitRadius: number = arrow.owner === "enemy" ? ENEMY_BOLT_HIT_RADIUS_PIXELS : ARROW_HIT_RADIUS_PIXELS;
    if (circleOverlapsAnyObstacleInCurrentRoom(runtime, arrow.positionX, arrow.positionY, projHitRadius)) {
      arrow.isActive = false;
      continue;
    }
    const owner: "player" | "enemy" = arrow.owner === "enemy" ? "enemy" : "player";
    if (owner === "enemy") {
      const hitPlayer: boolean = circleOverlapsRect(
        arrow.positionX,
        arrow.positionY,
        ENEMY_BOLT_HIT_RADIUS_PIXELS,
        playerBody,
      );
      if (hitPlayer) {
        const boltDamage: number = Math.round(
          ENEMY_BOLT_DAMAGE_TO_PLAYER * getWorldEnemyDamageToPlayerMultiplier(runtime),
        );
        damagePlayerIfVulnerable(runtime, boltDamage);
        arrow.isActive = false;
      }
      continue;
    }
    const arrowDamage: number = Math.round(
      ARROW_DAMAGE_BASE *
        runtime.playerAttackDamageMultiplier *
        (runtime.playerHasCrossbowWeapon ? CROSSBOW_ARROW_DAMAGE_FACTOR : 1),
    );
    let e: number = 0;
    for (e = 0; e < runtime.enemies.length; e = e + 1) {
      const enemy: EnemyEntity = runtime.enemies[e];
      if (!enemy.isAlive) {
        continue;
      }
      const enemyRadius: number = getEnemyCollisionRadiusPixels(enemy);
      const hitEnemy: boolean = doTwoCirclesOverlap(
        arrow.positionX,
        arrow.positionY,
        ARROW_HIT_RADIUS_PIXELS,
        enemy.positionX,
        enemy.positionY,
        enemyRadius,
      );
      if (hitEnemy) {
        enemy.currentHealth = enemy.currentHealth - arrowDamage;
        applyKnockbackFromPlayerProjectileToEnemy(enemy, arrow);
        arrow.isActive = false;
        if (enemy.currentHealth <= 0) {
          enemy.isAlive = false;
          spawnCoinPickupAtEnemyDeath(runtime, enemy.positionX, enemy.positionY);
          if (runtime.isArenaMode && enemy.isBoss) {
            runtime.gamePhase = "youWin";
          }
        }
        break;
      }
    }
  }
  refreshDoorState(runtime);
}

function enemyMeleeSwingHitsPlayer(runtime: GameRuntime, enemy: EnemyEntity): boolean {
  return playerSwordObbHitsEnemyCenter(
    enemy.positionX,
    enemy.positionY,
    enemy.facingAngleRadians,
    ENEMY_MELEE_SWING_RANGE_PIXELS * 0.52,
    ENEMY_MELEE_HIT_HALF_ARC_PIXELS,
    ENEMY_MELEE_HIT_DEPTH_PIXELS,
    runtime.playerPositionX,
    runtime.playerPositionY,
  );
}

function updateArenaBoss(runtime: GameRuntime, enemy: EnemyEntity, deltaMs: number): void {
  enemy.arenaBossPhaseTimerMs = enemy.arenaBossPhaseTimerMs - deltaMs * ARENA_BOSS_TIMER_SPEED_MULTIPLIER;
  const p: number = enemy.arenaBossPhase;
  if (p === 0) {
    const dx: number = runtime.playerPositionX - enemy.positionX;
    const dy: number = runtime.playerPositionY - enemy.positionY;
    const d: number = Math.hypot(dx, dy) || 1;
    const sp: number = enemy.moveSpeedPixelsPerSecond * 0.48;
    enemy.velocityX = (dx / d) * sp;
    enemy.velocityY = (dy / d) * sp;
    enemy.facingAngleRadians = Math.atan2(dy, dx);
    if (enemy.arenaBossPhaseTimerMs <= 0) {
      enemy.arenaBossPhase = 1;
      enemy.arenaBossPhaseTimerMs = 480;
      const dx2: number = runtime.playerPositionX - enemy.positionX;
      const dy2: number = runtime.playerPositionY - enemy.positionY;
      enemy.arenaBossDashAngle = Math.atan2(dy2, dx2);
      enemy.arenaBossDashDidDamage = false;
    }
    return;
  }
  if (p === 1) {
    enemy.velocityX = 0;
    enemy.velocityY = 0;
    if (enemy.arenaBossPhaseTimerMs <= 0) {
      enemy.arenaBossPhase = 2;
      enemy.arenaBossPhaseTimerMs = 320;
    }
    return;
  }
  if (p === 2) {
    const dashSpeed: number = ARENA_BOSS_CHARGE_SPEED_PIXELS_PER_SECOND;
    enemy.velocityX = Math.cos(enemy.arenaBossDashAngle) * dashSpeed;
    enemy.velocityY = Math.sin(enemy.arenaBossDashAngle) * dashSpeed;
    if (!enemy.arenaBossDashDidDamage) {
      const hit: boolean = doTwoCirclesOverlap(
        enemy.positionX,
        enemy.positionY,
        BOSS_COLLISION_RADIUS_PIXELS * 0.72,
        runtime.playerPositionX,
        runtime.playerPositionY,
        PLAYER_COLLISION_RADIUS_PIXELS,
      );
      if (hit) {
        damagePlayerIfVulnerable(runtime, ARENA_BOSS_DASH_DAMAGE);
        enemy.arenaBossDashDidDamage = true;
      }
    }
    if (enemy.arenaBossPhaseTimerMs <= 0) {
      enemy.arenaBossPhase = 3;
      enemy.arenaBossPhaseTimerMs = 420;
    }
    return;
  }
  if (p === 3) {
    enemy.velocityX = 0;
    enemy.velocityY = 0;
    if (enemy.arenaBossPhaseTimerMs <= 0) {
      enemy.arenaBossPhase = 4;
      enemy.arenaBossPhaseTimerMs = 380;
    }
    return;
  }
  if (p === 4) {
    enemy.velocityX = 0;
    enemy.velocityY = 0;
    if (enemy.arenaBossPhaseTimerMs <= 0) {
      let k: number = 0;
      for (; k < ARENA_BOSS_RING_SHOT_COUNT; k = k + 1) {
        const ang: number = (k / ARENA_BOSS_RING_SHOT_COUNT) * Math.PI * 2;
        spawnEnemyBolt(runtime, enemy.positionX, enemy.positionY, Math.cos(ang), Math.sin(ang));
      }
      enemy.arenaBossPhase = 5;
      enemy.arenaBossPhaseTimerMs = 520;
    }
    return;
  }
  if (p === 5) {
    enemy.velocityX = 0;
    enemy.velocityY = 0;
    if (enemy.arenaBossPhaseTimerMs <= 0) {
      enemy.arenaBossPhase = 6;
      enemy.arenaBossPhaseTimerMs = 620;
      enemy.arenaBossSlamDidDamage = false;
    }
    return;
  }
  if (p === 6) {
    const dx: number = runtime.playerPositionX - enemy.positionX;
    const dy: number = runtime.playerPositionY - enemy.positionY;
    const d: number = Math.hypot(dx, dy) || 1;
    const sp: number = enemy.moveSpeedPixelsPerSecond * 0.32;
    enemy.velocityX = (dx / d) * sp;
    enemy.velocityY = (dy / d) * sp;
    if (enemy.arenaBossPhaseTimerMs <= 0) {
      enemy.arenaBossPhase = 7;
      enemy.arenaBossPhaseTimerMs = 140;
    }
    return;
  }
  if (p === 7) {
    enemy.velocityX = 0;
    enemy.velocityY = 0;
    if (!enemy.arenaBossSlamDidDamage) {
      const slamHit: boolean = doTwoCirclesOverlap(
        enemy.positionX,
        enemy.positionY,
        ARENA_BOSS_SLAM_RADIUS_PIXELS,
        runtime.playerPositionX,
        runtime.playerPositionY,
        PLAYER_COLLISION_RADIUS_PIXELS,
      );
      if (slamHit) {
        damagePlayerIfVulnerable(runtime, ARENA_BOSS_SLAM_DAMAGE);
      }
      enemy.arenaBossSlamDidDamage = true;
    }
    if (enemy.arenaBossPhaseTimerMs <= 0) {
      enemy.arenaBossPhase = 8;
      enemy.arenaBossPhaseTimerMs = 720;
    }
    return;
  }
  enemy.velocityX = 0;
  enemy.velocityY = 0;
  if (enemy.arenaBossPhaseTimerMs <= 0) {
    enemy.arenaBossPhase = 0;
    enemy.arenaBossPhaseTimerMs = 920;
  }
}

/**
 * Aktualisiert Gegner-KI (Richtung Spieler).
 * @param runtime Der Laufzeit-Zustand
 * @param deltaMs Delta-Zeit
 */
function updateEnemies(runtime: GameRuntime, deltaMs: number): void {
  const deltaSeconds: number = deltaMs / 1000;
  const innerMul: number = getInnerScaleMultiplier(runtime);
  const mask = getRoomNeighborMask(runtime.floorLayout, runtime.roomGridX, runtime.roomGridY);
  const dragKb: number = Math.exp(-PLAYER_HIT_KNOCKBACK_DRAG_PER_SECOND * deltaSeconds);
  let i: number = 0;
  for (i = 0; i < runtime.enemies.length; i = i + 1) {
    const enemy: EnemyEntity = runtime.enemies[i];
    if (!enemy.isAlive) {
      continue;
    }
    enemy.knockbackVelX = enemy.knockbackVelX * dragKb;
    enemy.knockbackVelY = enemy.knockbackVelY * dragKb;
    if (Math.abs(enemy.knockbackVelX) < 2) {
      enemy.knockbackVelX = 0;
    }
    if (Math.abs(enemy.knockbackVelY) < 2) {
      enemy.knockbackVelY = 0;
    }

    if (enemy.isBoss && runtime.isArenaMode) {
      updateArenaBoss(runtime, enemy, deltaMs);
    } else if (enemy.isMinion) {
      const deltaX: number = runtime.playerPositionX - enemy.positionX;
      const deltaY: number = runtime.playerPositionY - enemy.positionY;
      const distance: number = Math.hypot(deltaX, deltaY);
      if (distance > 0.0001) {
        enemy.velocityX = (deltaX / distance) * enemy.moveSpeedPixelsPerSecond;
        enemy.velocityY = (deltaY / distance) * enemy.moveSpeedPixelsPerSecond;
        enemy.facingAngleRadians = Math.atan2(deltaY, deltaX);
      } else {
        enemy.velocityX = 0;
        enemy.velocityY = 0;
      }
    } else {
      const deltaX: number = runtime.playerPositionX - enemy.positionX;
      const deltaY: number = runtime.playerPositionY - enemy.positionY;
      const distance: number = Math.hypot(deltaX, deltaY);
      const len: number = distance > 0.0001 ? distance : 1;
      enemy.facingAngleRadians = Math.atan2(deltaY, deltaX);
      if (enemy.kind === "ranged") {
        if (distance > ENEMY_RANGED_STOP_RANGE_PIXELS + 20) {
          enemy.velocityX = (deltaX / len) * enemy.moveSpeedPixelsPerSecond;
          enemy.velocityY = (deltaY / len) * enemy.moveSpeedPixelsPerSecond;
          if (enemy.attackTimerMs < 0) {
            enemy.attackTimerMs = 0;
          }
        } else {
          enemy.velocityX = 0;
          enemy.velocityY = 0;
          if (enemy.attackTimerMs === 0) {
            enemy.attackTimerMs = -ENEMY_RANGED_WINDUP_MS;
          } else if (enemy.attackTimerMs < 0) {
            enemy.attackTimerMs = enemy.attackTimerMs + deltaMs;
            if (enemy.attackTimerMs >= 0) {
              spawnEnemyBolt(runtime, enemy.positionX, enemy.positionY, deltaX / len, deltaY / len);
              enemy.attackTimerMs = ENEMY_RANGED_SHOOT_COOLDOWN_MS;
            }
          } else {
            enemy.attackTimerMs = enemy.attackTimerMs - deltaMs;
            if (enemy.attackTimerMs < 0) {
              enemy.attackTimerMs = 0;
            }
          }
        }
      } else {
        if (enemy.meleeHitActiveMs > 0) {
          enemy.meleeHitActiveMs = enemy.meleeHitActiveMs - deltaMs;
          enemy.velocityX = 0;
          enemy.velocityY = 0;
          if (enemy.meleeHitActiveMs <= 0) {
            enemy.animState = "idle";
          }
        } else if (enemy.attackTimerMs > 0) {
          enemy.attackTimerMs = enemy.attackTimerMs - deltaMs;
          enemy.velocityX = 0;
          enemy.velocityY = 0;
          if (enemy.attackTimerMs <= 0) {
            enemy.meleeHitActiveMs = 170;
          }
        } else if (distance < ENEMY_MELEE_SWING_RANGE_PIXELS && distance > 12) {
          enemy.attackTimerMs = ENEMY_MELEE_WINDUP_MS;
          enemy.animState = "attack";
          enemy.velocityX = 0;
          enemy.velocityY = 0;
        } else if (distance > 10) {
          enemy.velocityX = (deltaX / len) * enemy.moveSpeedPixelsPerSecond;
          enemy.velocityY = (deltaY / len) * enemy.moveSpeedPixelsPerSecond;
        } else {
          enemy.velocityX = 0;
          enemy.velocityY = 0;
        }
      }
    }

    enemy.positionX = enemy.positionX + (enemy.velocityX + enemy.knockbackVelX) * deltaSeconds;
    enemy.positionY = enemy.positionY + (enemy.velocityY + enemy.knockbackVelY) * deltaSeconds;
    const clampedEnemyPosition: Point2D = clampEnemyCenterToRoom(
      runtime.canvasWidthPixel,
      runtime.canvasHeightPixel,
      getEnemyCollisionRadiusPixels(enemy),
      { x: enemy.positionX, y: enemy.positionY },
      getRuntimeDoorImages(runtime),
      runtime.isDoorOpen,
      mask.north,
      mask.south,
      mask.east,
      mask.west,
      innerMul,
    );
    enemy.positionX = clampedEnemyPosition.x;
    enemy.positionY = clampedEnemyPosition.y;
    const enemyRadiusPx: number = getEnemyCollisionRadiusPixels(enemy);
    const separatedEnemy: Point2D = separatePositionFromObstacles(
      runtime,
      enemy.positionX,
      enemy.positionY,
      enemyRadiusPx,
    );
    enemy.positionX = separatedEnemy.x;
    enemy.positionY = separatedEnemy.y;
    const clampedEnemyAfterObs: Point2D = clampEnemyCenterToRoom(
      runtime.canvasWidthPixel,
      runtime.canvasHeightPixel,
      enemyRadiusPx,
      { x: enemy.positionX, y: enemy.positionY },
      getRuntimeDoorImages(runtime),
      runtime.isDoorOpen,
      mask.north,
      mask.south,
      mask.east,
      mask.west,
      innerMul,
    );
    enemy.positionX = clampedEnemyAfterObs.x;
    enemy.positionY = clampedEnemyAfterObs.y;

    if (enemy.isBoss && enemy.isAlive && !runtime.isArenaMode) {
      enemy.timeSinceLastMinionSpawnMs = enemy.timeSinceLastMinionSpawnMs + deltaMs;
      if (enemy.timeSinceLastMinionSpawnMs >= BOSS_SPAWN_MINION_INTERVAL_MS) {
        enemy.timeSinceLastMinionSpawnMs = 0;
        spawnMinionNearBoss(runtime, enemy);
      }
    }
  }
}

/**
 * Kollision Gegner -> Spieler (Schaden + Invuln).
 * @param runtime Der Laufzeit-Zustand
 */
function updateEnemyPlayerCollisions(runtime: GameRuntime): void {
  let i: number = 0;
  for (i = 0; i < runtime.enemies.length; i = i + 1) {
    const enemy: EnemyEntity = runtime.enemies[i];
    if (!enemy.isAlive) {
      continue;
    }
    if (enemy.isBoss && runtime.isArenaMode) {
      continue;
    }
    if (enemy.kind === "ranged") {
      continue;
    }
    if (enemy.meleeHitActiveMs > 0 && enemyMeleeSwingHitsPlayer(runtime, enemy)) {
      const meleeDamage: number = Math.round(ENEMY_MELEE_DAMAGE_TO_PLAYER * enemy.damageToPlayerScale);
      damagePlayerIfVulnerable(runtime, meleeDamage);
      return;
    }
    if (enemy.isMinion) {
      const enemyRadius: number = getEnemyCollisionRadiusPixels(enemy);
      const overlapsPlayer: boolean = doTwoCirclesOverlap(
        enemy.positionX,
        enemy.positionY,
        enemyRadius,
        runtime.playerPositionX,
        runtime.playerPositionY,
        PLAYER_COLLISION_RADIUS_PIXELS,
      );
      if (overlapsPlayer) {
        const touchDamage: number = Math.round(ENEMY_DAMAGE_TO_PLAYER * enemy.damageToPlayerScale);
        damagePlayerIfVulnerable(runtime, touchDamage);
        return;
      }
    }
  }
}

/**
 * Wechselt über eine offene Seiten-Türe in den Nachbar-Raum (Isaac-Stil).
 * @returns true wenn ein Wechsel stattfand
 */
function tryApplyRoomTransition(runtime: GameRuntime): boolean {
  if (runtime.isArenaMode) {
    return false;
  }
  if (runtime.roomTransitionCooldownRemainingMs > 0) {
    return false;
  }
  const innerMul: number = getInnerScaleMultiplier(runtime);
  const mask = getRoomNeighborMask(runtime.floorLayout, runtime.roomGridX, runtime.roomGridY);
  const playerPoint: Point2D = { x: runtime.playerPositionX, y: runtime.playerPositionY };
  const doorSide: DoorCardinalDirection | null = detectOpenRoomDoorForTransition(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    playerPoint,
    PLAYER_COLLISION_RADIUS_PIXELS,
    getRuntimeDoorImages(runtime),
    runtime.isDoorOpen,
    mask.north,
    mask.south,
    mask.east,
    mask.west,
    innerMul,
  );
  if (doorSide === null) {
    return false;
  }
  let nextGridX: number = runtime.roomGridX;
  let nextGridY: number = runtime.roomGridY;
  if (doorSide === "north") {
    nextGridY = nextGridY - 1;
  } else if (doorSide === "south") {
    nextGridY = nextGridY + 1;
  } else if (doorSide === "west") {
    nextGridX = nextGridX - 1;
  } else if (doorSide === "east") {
    nextGridX = nextGridX + 1;
  }
  runtime.roomGridX = nextGridX;
  runtime.roomGridY = nextGridY;
  const spawnPoint: Point2D = spawnPlayerCenterOppositeDoor(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    doorSide,
    PLAYER_COLLISION_RADIUS_PIXELS,
    innerMul,
  );
  runtime.playerPositionX = spawnPoint.x;
  runtime.playerPositionY = spawnPoint.y;
  enterRoomAndSetupEnemies(runtime);
  runtime.roomTransitionCooldownRemainingMs = ROOM_TRANSITION_COOLDOWN_MS;
  console.log("Raumwechsel. Neues Raster:", nextGridX, nextGridY);
  return true;
}

function rollShopCardOptions(runtime: GameRuntime): void {
  const pool: ShopCardId[] = ["maxHp", "moveSpeed", "attackDamage", "coinBonus"];
  let i: number = pool.length - 1;
  for (; i > 0; i = i - 1) {
    const j: number = Math.floor(Math.random() * (i + 1));
    const tmp: ShopCardId = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  runtime.shopCardOptions = [pool[0], pool[1], pool[2]];
}

function beginPostDungeonShopAfterStairs(runtime: GameRuntime): void {
  rollShopCardOptions(runtime);
  runtime.gamePhase = "shopCards";
  playSfx("shop");
}

/**
 * Prüft Level-Wechsel über Leiter (Exit-Raum) oder Raum-Türen.
 * @param runtime Der Laufzeit-Zustand
 */
function updateDoorLevelTransition(runtime: GameRuntime): void {
  if (runtime.isArenaMode) {
    return;
  }
  if (tryApplyRoomTransition(runtime)) {
    return;
  }
  const innerMul: number = getInnerScaleMultiplier(runtime);
  const stairsPassable: boolean = computeStairsPassable(runtime);
  const playerPoint: Point2D = { x: runtime.playerPositionX, y: runtime.playerPositionY };
  const touchingStairs: boolean = isPlayerTouchingStairsForLevelExit(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    playerPoint,
    PLAYER_COLLISION_RADIUS_PIXELS,
    runtime.floorLayout,
    runtime.roomGridX,
    runtime.roomGridY,
    stairsPassable,
    getRuntimeDoorImages(runtime),
    innerMul,
  );
  if (!touchingStairs) {
    return;
  }
  if (runtime.currentLevelIndex === LAST_DUNGEON_LEVEL_INDEX) {
    runtime.postShopContinueTarget = "arena";
  } else {
    runtime.postShopContinueTarget = "dungeon";
    runtime.postShopDungeonLevelIndex = runtime.currentLevelIndex + 1;
  }
  beginPostDungeonShopAfterStairs(runtime);
}

/**
 * Liefert normalisierte Bewegungsrichtung aus den vier Tastenrichtungen.
 * @param runtime Der Laufzeit-Zustand
 */
function computeKeyboardMovementDirection(runtime: GameRuntime): Point2D {
  let axisX: number = 0;
  let axisY: number = 0;
  if (runtime.isKeyboardEastHeld) {
    axisX = axisX + 1;
  }
  if (runtime.isKeyboardWestHeld) {
    axisX = axisX - 1;
  }
  if (runtime.isKeyboardSouthHeld) {
    axisY = axisY + 1;
  }
  if (runtime.isKeyboardNorthHeld) {
    axisY = axisY - 1;
  }
  if (axisX === 0 && axisY === 0) {
    return { x: 0, y: 0 };
  }
  const length: number = Math.hypot(axisX, axisY);
  const normalized: Point2D = { x: axisX / length, y: axisY / length };
  return normalized;
}

/**
 * Setzt eine Tastatur-Richtung (für keydown/keyup).
 * @param runtime Der Laufzeit-Zustand
 * @param browserKey event.key vom Browser
 * @param isPressed true bei keydown, false bei keyup
 */
function applyKeyboardDirectionKey(runtime: GameRuntime, browserKey: string, isPressed: boolean): void {
  if (browserKey === "w" || browserKey === "W" || browserKey === "ArrowUp") {
    runtime.isKeyboardNorthHeld = isPressed;
    return;
  }
  if (browserKey === "s" || browserKey === "S" || browserKey === "ArrowDown") {
    runtime.isKeyboardSouthHeld = isPressed;
    return;
  }
  if (browserKey === "a" || browserKey === "A" || browserKey === "ArrowLeft") {
    runtime.isKeyboardWestHeld = isPressed;
    return;
  }
  if (browserKey === "d" || browserKey === "D" || browserKey === "ArrowRight") {
    runtime.isKeyboardEastHeld = isPressed;
    return;
  }
}

function applyKeyboardAttackKey(runtime: GameRuntime, browserKey: string, isPressed: boolean): void {
  if (browserKey === "i" || browserKey === "I") {
    runtime.isKeyboardAttackNorthHeld = isPressed;
    return;
  }
  if (browserKey === "k" || browserKey === "K") {
    runtime.isKeyboardAttackSouthHeld = isPressed;
    return;
  }
  if (browserKey === "j" || browserKey === "J") {
    runtime.isKeyboardAttackWestHeld = isPressed;
    return;
  }
  if (browserKey === "l" || browserKey === "L") {
    runtime.isKeyboardAttackEastHeld = isPressed;
    return;
  }
}

/**
 * Reagiert auf Tastendruck (Desktop-Steuerung).
 * @param runtime Der Laufzeit-Zustand
 * @param browserEvent Das Keyboard-Event
 */
export function handleBrowserKeyDown(runtime: GameRuntime, browserEvent: KeyboardEvent): void {
  applyKeyboardAttackKey(runtime, browserEvent.key, true);
  if (runtime.gamePhase !== "playing") {
    return;
  }
  applyKeyboardDirectionKey(runtime, browserEvent.key, true);
  if (browserEvent.key === "ArrowUp" || browserEvent.key === "ArrowDown" || browserEvent.key === "ArrowLeft" || browserEvent.key === "ArrowRight") {
    browserEvent.preventDefault();
  }
  if (browserEvent.key === " " || browserEvent.code === "Space") {
    if (browserEvent.repeat) {
      return;
    }
    browserEvent.preventDefault();
    tryPlayerAttack(runtime);
    console.log("Angriff per Leertaste.");
    return;
  }
}

/**
 * Setzt Tastatur- und Maus-Joystick zurück (z. B. Fenster verliert Fokus).
 * @param runtime Der Laufzeit-Zustand
 */
export function resetDesktopInputState(runtime: GameRuntime): void {
  runtime.isKeyboardNorthHeld = false;
  runtime.isKeyboardSouthHeld = false;
  runtime.isKeyboardWestHeld = false;
  runtime.isKeyboardEastHeld = false;
  runtime.isKeyboardAttackNorthHeld = false;
  runtime.isKeyboardAttackSouthHeld = false;
  runtime.isKeyboardAttackWestHeld = false;
  runtime.isKeyboardAttackEastHeld = false;
  runtime.isMouseJoystickActive = false;
  runtime.isMouseAttackJoystickActive = false;
  runtime.joystickKnobOffsetX = 0;
  runtime.joystickKnobOffsetY = 0;
  runtime.moveInputX = 0;
  runtime.moveInputY = 0;
  runtime.attackJoystickKnobOffsetX = 0;
  runtime.attackJoystickKnobOffsetY = 0;
}

/**
 * Reagiert auf Loslassen einer Taste.
 * @param runtime Der Laufzeit-Zustand
 * @param browserEvent Das Keyboard-Event
 */
export function handleBrowserKeyUp(runtime: GameRuntime, browserEvent: KeyboardEvent): void {
  applyKeyboardAttackKey(runtime, browserEvent.key, false);
  applyKeyboardDirectionKey(runtime, browserEvent.key, false);
}

/**
 * Maus-Down: linke Hälfte = Joystick, rechts / Angriffs-Button = Angriff (wie Touch).
 * Rechtsklick löst ebenfalls einen Angriff aus.
 * @param runtime Der Laufzeit-Zustand
 * @param canvasX X in Canvas-Pixeln
 * @param canvasY Y in Canvas-Pixeln
 * @param mouseButtonNumber 0 = links, 2 = rechts (Browser-Konvention)
 */
export function handleCanvasMouseDownForDesktop(
  runtime: GameRuntime,
  canvasX: number,
  canvasY: number,
  mouseButtonNumber: number,
): void {
  if (runtime.gamePhase !== "playing") {
    return;
  }
  if (mouseButtonNumber === 2) {
    tryPlayerAttack(runtime);
    console.log("Angriff per rechter Maustaste.");
    return;
  }
  if (mouseButtonNumber !== 0) {
    return;
  }
  if (isPointInsideAttackButton(runtime, canvasX, canvasY)) {
    runtime.isMouseAttackJoystickActive = true;
    updateAttackJoystickKnobFromTouchPosition(runtime, canvasX, canvasY);
    return;
  }
  if (isPointInLeftScreenHalf(runtime, canvasX)) {
    runtime.isMouseJoystickActive = true;
    updateJoystickKnobFromTouchPosition(runtime, canvasX, canvasY);
    console.log("Maus-Joystick aktiv (linke Hälfte).");
    return;
  }
  const dx: number = canvasX - runtime.playerPositionX;
  const dy: number = canvasY - runtime.playerPositionY;
  if (Math.hypot(dx, dy) > 8) {
    runtime.playerAttackAngleRadians = Math.atan2(dy, dx);
  }
  tryPlayerAttack(runtime);
}

/**
 * Maus bewegen während gedrückter linker Taste (Joystick).
 * @param runtime Der Laufzeit-Zustand
 * @param canvasX X in Canvas-Pixeln
 * @param canvasY Y in Canvas-Pixeln
 */
export function handleCanvasMouseMoveForDesktop(runtime: GameRuntime, canvasX: number, canvasY: number): void {
  if (runtime.gamePhase !== "playing") {
    return;
  }
  if (runtime.isMouseJoystickActive) {
    updateJoystickKnobFromTouchPosition(runtime, canvasX, canvasY);
  }
  if (runtime.isMouseAttackJoystickActive) {
    updateAttackJoystickKnobFromTouchPosition(runtime, canvasX, canvasY);
  }
}

/**
 * Maus loslassen: Joystick der Maus beenden.
 * @param runtime Der Laufzeit-Zustand
 */
export function handleCanvasMouseUpForDesktop(runtime: GameRuntime): void {
  if (runtime.isMouseAttackJoystickActive) {
    const mag: number = Math.hypot(runtime.attackJoystickKnobOffsetX, runtime.attackJoystickKnobOffsetY);
    if (mag < JOYSTICK_KNOB_MAX_OFFSET_PIXELS * 0.18) {
      tryPlayerAttack(runtime);
    }
    runtime.isMouseAttackJoystickActive = false;
    runtime.attackJoystickKnobOffsetX = 0;
    runtime.attackJoystickKnobOffsetY = 0;
  }
  if (!runtime.isMouseJoystickActive) {
    return;
  }
  runtime.isMouseJoystickActive = false;
  if (!runtime.joystickIsActive) {
    runtime.joystickKnobOffsetX = 0;
    runtime.joystickKnobOffsetY = 0;
    runtime.moveInputX = 0;
    runtime.moveInputY = 0;
  }
  console.log("Maus-Joystick beendet.");
}

/**
 * Haupt-Update für die Spielwelt.
 * @param runtime Der Laufzeit-Zustand
 * @param timestampMs Zeitstempel von requestAnimationFrame
 */
export function updateGameRuntime(runtime: GameRuntime, timestampMs: number): void {
  if (runtime.lastTimestampMs === 0) {
    runtime.lastTimestampMs = timestampMs;
    return;
  }
  const deltaMs: number = timestampMs - runtime.lastTimestampMs;
  runtime.lastTimestampMs = timestampMs;

  if (runtime.playerHitFeedbackRemainingMs > 0) {
    runtime.playerHitFeedbackRemainingMs = runtime.playerHitFeedbackRemainingMs - deltaMs;
    if (runtime.playerHitFeedbackRemainingMs < 0) {
      runtime.playerHitFeedbackRemainingMs = 0;
    }
  }

  if (runtime.gamePhase !== "playing") {
    return;
  }

  if (runtime.playerInvincibilityRemainingMs > 0) {
    runtime.playerInvincibilityRemainingMs = runtime.playerInvincibilityRemainingMs - deltaMs;
    if (runtime.playerInvincibilityRemainingMs < 0) {
      runtime.playerInvincibilityRemainingMs = 0;
    }
  }
  if (runtime.swordCooldownRemainingMs > 0) {
    runtime.swordCooldownRemainingMs = runtime.swordCooldownRemainingMs - deltaMs;
    if (runtime.swordCooldownRemainingMs < 0) {
      runtime.swordCooldownRemainingMs = 0;
    }
  }
  if (runtime.bowCooldownRemainingMs > 0) {
    runtime.bowCooldownRemainingMs = runtime.bowCooldownRemainingMs - deltaMs;
    if (runtime.bowCooldownRemainingMs < 0) {
      runtime.bowCooldownRemainingMs = 0;
    }
  }
  if (runtime.swordSwingRemainingMs > 0) {
    runtime.swordSwingRemainingMs = runtime.swordSwingRemainingMs - deltaMs;
    if (runtime.swordSwingRemainingMs < 0) {
      runtime.swordSwingRemainingMs = 0;
    }
  }

  if (runtime.roomTransitionCooldownRemainingMs > 0) {
    runtime.roomTransitionCooldownRemainingMs = runtime.roomTransitionCooldownRemainingMs - deltaMs;
    if (runtime.roomTransitionCooldownRemainingMs < 0) {
      runtime.roomTransitionCooldownRemainingMs = 0;
    }
  }

  const moveSpeed: number =
    PLAYER_MOVE_SPEED_PIXELS_PER_SECOND * runtime.playerMoveSpeedMultiplier * (deltaMs / 1000);
  const keyboardDirection: Point2D = computeKeyboardMovementDirection(runtime);
  let moveDirectionX: number = 0;
  let moveDirectionY: number = 0;
  const hasKeyboardMovement: boolean =
    keyboardDirection.x !== 0 || keyboardDirection.y !== 0;
  if (hasKeyboardMovement) {
    moveDirectionX = keyboardDirection.x;
    moveDirectionY = keyboardDirection.y;
  } else {
    if (runtime.joystickIsActive || runtime.isMouseJoystickActive) {
      moveDirectionX = runtime.moveInputX;
      moveDirectionY = runtime.moveInputY;
    }
  }
  const movementVectorLength: number = Math.hypot(moveDirectionX, moveDirectionY);
  if (movementVectorLength > 0.0001) {
    const normalizedX: number = moveDirectionX / movementVectorLength;
    const normalizedY: number = moveDirectionY / movementVectorLength;
    runtime.playerPositionX = runtime.playerPositionX + normalizedX * moveSpeed;
    runtime.playerPositionY = runtime.playerPositionY + normalizedY * moveSpeed;
    runtime.playerFacingAngleRadians = Math.atan2(normalizedY, normalizedX);
  }

  const neighborMask = getRoomNeighborMask(runtime.floorLayout, runtime.roomGridX, runtime.roomGridY);
  const innerMul: number = getInnerScaleMultiplier(runtime);
  const clampedPlayer: Point2D = clampPlayerCenterToRoom(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    PLAYER_COLLISION_RADIUS_PIXELS,
    { x: runtime.playerPositionX, y: runtime.playerPositionY },
    getRuntimeDoorImages(runtime),
    runtime.isDoorOpen,
    neighborMask.north,
    neighborMask.south,
    neighborMask.east,
    neighborMask.west,
    isExitRoomCell(runtime.floorLayout, runtime.roomGridX, runtime.roomGridY),
    runtime.floorLayout.stairsSide,
    computeStairsPassable(runtime),
    innerMul,
  );
  runtime.playerPositionX = clampedPlayer.x;
  runtime.playerPositionY = clampedPlayer.y;
  const separatedPlayer: Point2D = separatePositionFromObstacles(
    runtime,
    runtime.playerPositionX,
    runtime.playerPositionY,
    PLAYER_COLLISION_RADIUS_PIXELS,
  );
  runtime.playerPositionX = separatedPlayer.x;
  runtime.playerPositionY = separatedPlayer.y;
  const clampedAfterObstacles: Point2D = clampPlayerCenterToRoom(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    PLAYER_COLLISION_RADIUS_PIXELS,
    { x: runtime.playerPositionX, y: runtime.playerPositionY },
    getRuntimeDoorImages(runtime),
    runtime.isDoorOpen,
    neighborMask.north,
    neighborMask.south,
    neighborMask.east,
    neighborMask.west,
    isExitRoomCell(runtime.floorLayout, runtime.roomGridX, runtime.roomGridY),
    runtime.floorLayout.stairsSide,
    computeStairsPassable(runtime),
    innerMul,
  );
  runtime.playerPositionX = clampedAfterObstacles.x;
  runtime.playerPositionY = clampedAfterObstacles.y;

  updatePlayerAttackAim(runtime);

  applySwordHitsIfSwinging(runtime);
  updateEnemies(runtime, deltaMs);
  updateArrows(runtime, deltaMs);
  updateEnemyPlayerCollisions(runtime);
  updateCoinAndKeyPickups(runtime);
  updateCharacterAnimations(runtime, deltaMs);
  updateDoorLevelTransition(runtime);
}

/**
 * Level-Leiter-Tür: gleiche Sprite-Geometrie wie normale Türen, mit warmer Tönung (Multiply),
 * damit sie als Schlüssel-/Exit-Tür erkennbar ist.
 */
function drawExitStairsDoorWithTint(
  context: CanvasRenderingContext2D,
  img: HTMLImageElement,
  bounds: AxisAlignedRectangle,
): void {
  const bw: number = bounds.right - bounds.left;
  const bh: number = bounds.bottom - bounds.top;
  context.save();
  context.drawImage(img, bounds.left, bounds.top, bw, bh);
  context.globalCompositeOperation = "multiply";
  context.fillStyle = STAIRS_DOOR_TINT_COLOR;
  context.fillRect(bounds.left, bounds.top, bw, bh);
  context.restore();
}

/**
 * Raum-Hintergrund (room.png) und Türen mit gleichem Skalierungsfaktor wie in {@link computeInnerRoomRectangle}.
 */
function drawIsaacRoomBackgroundAndDoors(
  runtime: GameRuntime,
  context: CanvasRenderingContext2D,
  inner: AxisAlignedRectangle,
): void {
  const roomImg: HTMLImageElement = runtime.images.roomBackground;
  const rw: number = roomImg.naturalWidth;
  const rh: number = roomImg.naturalHeight;
  if (rw > 0 && rh > 0) {
    context.drawImage(roomImg, inner.left, inner.top, inner.right - inner.left, inner.bottom - inner.top);
  } else {
    context.fillStyle = "#0f172a";
    context.fillRect(inner.left, inner.top, inner.right - inner.left, inner.bottom - inner.top);
  }

  const doors: RoomSideDoorImages = getRuntimeDoorImages(runtime);
  const mask = getRoomNeighborMask(runtime.floorLayout, runtime.roomGridX, runtime.roomGridY);

  function drawNeighborDoor(
    side: DoorCardinalDirection,
    neighborExists: boolean,
    openImage: HTMLImageElement,
    closedImage: HTMLImageElement,
  ): void {
    if (!neighborExists) {
      return;
    }
    const doorImage: HTMLImageElement = runtime.isDoorOpen ? openImage : closedImage;
    const bounds: AxisAlignedRectangle = computeDoorSpriteBounds(inner, side, doorImage);
    context.drawImage(doorImage, bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
  }

  drawNeighborDoor("north", mask.north, doors.northOpen, doors.northClosed);
  drawNeighborDoor("south", mask.south, doors.southOpen, doors.southClosed);
  drawNeighborDoor("west", mask.west, doors.westOpen, doors.westClosed);
  drawNeighborDoor("east", mask.east, doors.eastOpen, doors.eastClosed);

  if (!runtime.isArenaMode && isExitRoomCell(runtime.floorLayout, runtime.roomGridX, runtime.roomGridY)) {
    const stairsSide: DoorCardinalDirection = runtime.floorLayout.stairsSide;
    const stairsPassable: boolean = computeStairsPassable(runtime);
    const stairsOpenImage: HTMLImageElement = pickDoorOpenImageForSide(doors, stairsSide);
    const stairsClosedImage: HTMLImageElement = pickDoorClosedImageForSide(doors, stairsSide);
    const stairsDoorImage: HTMLImageElement = stairsPassable ? stairsOpenImage : stairsClosedImage;
    const stairsBounds: AxisAlignedRectangle = computeDoorSpriteBounds(inner, stairsSide, stairsDoorImage);
    drawExitStairsDoorWithTint(context, stairsDoorImage, stairsBounds);
  }

  if (DEBUG_DRAW_ROOM_COLLISION_OUTLINES) {
    const walk: AxisAlignedRectangle = computeWalkableRoomRectangle(inner);
    context.save();
    context.lineWidth = 2;
    context.strokeStyle = "#00e5ff";
    context.setLineDash([10, 8]);
    context.strokeRect(inner.left, inner.top, inner.right - inner.left, inner.bottom - inner.top);
    context.setLineDash([]);
    context.lineWidth = 4;
    context.strokeStyle = "#ff00cc";
    context.strokeRect(walk.left, walk.top, walk.right - walk.left, walk.bottom - walk.top);
    context.restore();
  }
}

/**
 * Minimap: nur besuchte Räume, Brücken zwischen Nachbarn (Isaac-artig).
 * @param mapZoom Pinch-Zoom-Faktor (wird intern begrenzt).
 */
export function drawDungeonMiniMap(
  runtime: GameRuntime,
  context: CanvasRenderingContext2D,
  widthPixel: number,
  heightPixel: number,
  mapZoom: number,
): void {
  const layout: FloorLayout = runtime.floorLayout;
  const gs: number = layout.gridSize;
  let z: number = mapZoom;
  if (z < 0.45) {
    z = 0.45;
  }
  if (z > 4.5) {
    z = 4.5;
  }

  const isCellVisited: (gx: number, gy: number) => boolean = (gx: number, gy: number): boolean => {
    if (gy < 0 || gy >= gs || gx < 0 || gx >= gs) {
      return false;
    }
    if (!layout.hasRoom[gy][gx]) {
      return false;
    }
    return runtime.roomVisitedGrid[gy][gx];
  };

  let minGx: number = gs;
  let maxGx: number = -1;
  let minGy: number = gs;
  let maxGy: number = -1;
  let gyScan: number = 0;
  for (gyScan = 0; gyScan < gs; gyScan = gyScan + 1) {
    let gxScan: number = 0;
    for (gxScan = 0; gxScan < gs; gxScan = gxScan + 1) {
      if (isCellVisited(gxScan, gyScan)) {
        if (gxScan < minGx) {
          minGx = gxScan;
        }
        if (gxScan > maxGx) {
          maxGx = gxScan;
        }
        if (gyScan < minGy) {
          minGy = gyScan;
        }
        if (gyScan > maxGy) {
          maxGy = gyScan;
        }
      }
    }
  }

  context.save();
  context.fillStyle = "#050608";
  context.fillRect(0, 0, widthPixel, heightPixel);
  context.fillStyle = "#7a6e5e";
  context.font = "600 14px Segoe UI, Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("Karte", widthPixel / 2, 24);

  if (maxGx < 0) {
    context.fillStyle = "rgba(160, 150, 135, 0.55)";
    context.font = "13px Segoe UI, Arial";
    context.fillText("Noch keine besuchten Räume.", widthPixel / 2, heightPixel / 2);
    context.restore();
    return;
  }

  const nx: number = maxGx - minGx + 1;
  const ny: number = maxGy - minGy + 1;
  const margin: number = 52;
  const fit: number = Math.min(widthPixel - margin, heightPixel - margin * 1.35);
  let cell: number = (fit / Math.max(nx, ny)) * 0.72 * z;
  if (cell < 14) {
    cell = 14;
  }
  let gap: number = Math.max(6, Math.round(cell * 0.17));
  let totalW: number = nx * cell + (nx - 1) * gap;
  let totalH: number = ny * cell + (ny - 1) * gap;
  const maxDim: number = Math.max(totalW, totalH);
  if (maxDim > fit && maxDim > 0.001) {
    const shrink: number = fit / maxDim;
    cell = cell * shrink;
    gap = Math.max(5, Math.round(cell * 0.17));
    totalW = nx * cell + (nx - 1) * gap;
    totalH = ny * cell + (ny - 1) * gap;
  }

  const ox: number = (widthPixel - totalW) / 2;
  const oy: number = (heightPixel - totalH) / 2 + 16;

  const cellLeft: (gx: number) => number = (gx: number): number => {
    return ox + (gx - minGx) * (cell + gap);
  };
  const cellTop: (gy: number) => number = (gy: number): number => {
    return oy + (gy - minGy) * (cell + gap);
  };

  const bridgeColor: string = "#252018";
  const bridgeEdge: string = "#151210";
  const inset: number = Math.max(2, cell * 0.07);

  let gy: number = 0;
  for (gy = minGy; gy <= maxGy; gy = gy + 1) {
    let gx: number = 0;
    for (gx = minGx; gx < maxGx; gx = gx + 1) {
      if (!isCellVisited(gx, gy) || !isCellVisited(gx + 1, gy)) {
        continue;
      }
      if (!layout.hasRoom[gy][gx + 1]) {
        continue;
      }
      const x0: number = cellLeft(gx) + cell;
      const y0: number = cellTop(gy) + inset;
      context.fillStyle = bridgeColor;
      context.fillRect(x0, y0, gap, cell - 2 * inset);
      context.strokeStyle = bridgeEdge;
      context.lineWidth = 1;
      context.strokeRect(x0 + 0.5, y0 + 0.5, gap - 1, cell - 2 * inset - 1);
    }
  }
  let gx2: number = 0;
  for (gx2 = minGx; gx2 <= maxGx; gx2 = gx2 + 1) {
    let gy: number = 0;
    for (gy = minGy; gy < maxGy; gy = gy + 1) {
      if (!isCellVisited(gx2, gy) || !isCellVisited(gx2, gy + 1)) {
        continue;
      }
      if (!layout.hasRoom[gy + 1][gx2]) {
        continue;
      }
      const x0: number = cellLeft(gx2) + inset;
      const y0: number = cellTop(gy) + cell;
      context.fillStyle = bridgeColor;
      context.fillRect(x0, y0, cell - 2 * inset, gap);
      context.strokeStyle = bridgeEdge;
      context.lineWidth = 1;
      context.strokeRect(x0 + 0.5, y0 + 0.5, cell - 2 * inset - 1, gap - 1);
    }
  }

  for (gy = minGy; gy <= maxGy; gy = gy + 1) {
    let gx: number = 0;
    for (gx = minGx; gx <= maxGx; gx = gx + 1) {
      if (!isCellVisited(gx, gy)) {
        continue;
      }
      const x: number = cellLeft(gx);
      const y: number = cellTop(gy);
      const rk = layout.roomKind[gy][gx];
      let fill: string = "#343c44";
      if (rk === "start") {
        fill = "#2a4834";
      } else if (rk === "exit") {
        fill = "#4a3224";
      } else if (rk === "combat") {
        fill = "#384450";
      }
      context.fillStyle = fill;
      context.fillRect(x + 2, y + 2, cell - 4, cell - 4);
      if (runtime.roomClearedGrid[gy][gx]) {
        context.fillStyle = "rgba(0, 0, 0, 0.18)";
        context.fillRect(x + 2, y + 2, cell - 4, cell - 4);
      }
      context.strokeStyle = "#0c0e12";
      context.lineWidth = 1;
      context.strokeRect(x + 0.5, y + 0.5, cell - 1, cell - 1);
    }
  }

  const px: number = cellLeft(runtime.roomGridX);
  const py: number = cellTop(runtime.roomGridY);
  if (isCellVisited(runtime.roomGridX, runtime.roomGridY)) {
    const curStroke: number = Math.max(2.2, Math.min(5.5, cell * 0.1));
    context.strokeStyle = "#d8b870";
    context.lineWidth = curStroke;
    context.strokeRect(px - 1, py - 1, cell + 2, cell + 2);
  }

  context.fillStyle = "rgba(175, 165, 150, 0.6)";
  context.font = "11px Segoe UI, Arial";
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  context.fillText("Nur besuchte Räume · Zwei Finger: zoomen", widthPixel / 2, heightPixel - 18);
  context.restore();
}

/**
 * Roter Blitz + Vignette nach Spieler-Schaden (nach Welt-Transform, Vollbild).
 */
function drawPlayerHitFeedbackOverlay(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  const rem: number = runtime.playerHitFeedbackRemainingMs;
  if (rem <= 0) {
    return;
  }
  const w: number = runtime.canvasWidthPixel;
  const h: number = runtime.canvasHeightPixel;
  const t: number = rem / PLAYER_HIT_FEEDBACK_DURATION_MS;
  const pulse: number = 0.28 * t * t;
  context.save();
  const g: CanvasGradient = context.createRadialGradient(
    w * 0.5,
    h * 0.42,
    Math.min(w, h) * 0.12,
    w * 0.5,
    h * 0.5,
    Math.max(w, h) * 0.72,
  );
  g.addColorStop(0, `rgba(255, 55, 45, ${pulse * 0.55})`);
  g.addColorStop(0.55, `rgba(180, 20, 30, ${pulse * 0.45})`);
  g.addColorStop(1, `rgba(40, 0, 10, ${pulse * 0.35})`);
  context.fillStyle = g;
  context.fillRect(0, 0, w, h);
  context.restore();
}

/**
 * Zeichnet das komplette Spiel.
 * @param runtime Der Laufzeit-Zustand
 * @param context Der 2D-Context des sichtbaren Canvas
 */
export function drawGameRuntime(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  context.save();
  context.fillStyle = "#000000";
  context.fillRect(0, 0, runtime.canvasWidthPixel, runtime.canvasHeightPixel);

  context.save();
  const centerX: number = runtime.canvasWidthPixel / 2;
  const centerY: number = runtime.canvasHeightPixel / 2;
  let shakeX: number = 0;
  let shakeY: number = 0;
  if (runtime.playerHitFeedbackRemainingMs > 0) {
    const fb: number = runtime.playerHitFeedbackRemainingMs / PLAYER_HIT_FEEDBACK_DURATION_MS;
    const phase: number = runtime.lastTimestampMs * 0.11;
    const amp: number = PLAYER_HIT_SCREEN_SHAKE_PIXELS * fb;
    shakeX = Math.cos(phase) * amp;
    shakeY = Math.sin(phase * 1.37) * amp;
  }
  /** MVP3: kein scrollender Raum — Zoom nur um die Raummitte (Pinch MVP4). */
  context.translate(shakeX, shakeY);
  context.translate(centerX, centerY);
  context.scale(runtime.cameraScale, runtime.cameraScale);
  context.translate(-centerX, -centerY);

  const innerForRoom: AxisAlignedRectangle = computeInnerRoomRectangle(
    runtime.canvasWidthPixel,
    runtime.canvasHeightPixel,
    getInnerScaleMultiplier(runtime),
  );
  drawIsaacRoomBackgroundAndDoors(runtime, context, innerForRoom);

  drawRoomObstacles(runtime, context);
  drawEnemies(runtime, context);
  drawArrows(runtime, context);
  drawPlayer(runtime, context);
  drawSwordSwing(runtime, context);
  drawWorldCoinsAndKey(runtime, context);
  context.restore();

  drawPlayerHitFeedbackOverlay(runtime, context);

  drawBlackLetterboxBars(runtime.canvasWidthPixel, runtime.canvasHeightPixel, context);

  drawHud(runtime, context);
  drawJoystick(runtime, context);
  drawAttackButton(runtime, context);

  context.restore();
}

/**
 * Aktualisiert Sprite-Strip-Zeit und Idle/Walk-Zustand für Spieler und Gegner.
 */
function updateCharacterAnimations(runtime: GameRuntime, deltaMs: number): void {
  runtime.playerAnimTimeMs = runtime.playerAnimTimeMs + deltaMs;
  runtime.playerAnimState = computePlayerHasWalkIntent(runtime) ? "walk" : "idle";
  if (runtime.swordSwingRemainingMs > 0 && !isPlayerUsingBow(runtime)) {
    runtime.playerAnimState = "attack";
  }
  let i: number = 0;
  for (; i < runtime.enemies.length; i = i + 1) {
    const enemy: EnemyEntity = runtime.enemies[i];
    if (!enemy.isAlive) {
      continue;
    }
    enemy.animTimeMs = enemy.animTimeMs + deltaMs;
    const rangedWindup: boolean = enemy.kind === "ranged" && enemy.attackTimerMs < 0;
    if (enemy.meleeHitActiveMs > 0 || enemy.attackTimerMs > 0 || rangedWindup) {
      enemy.animState = "attack";
      continue;
    }
    const speed: number = Math.hypot(enemy.velocityX, enemy.velocityY);
    enemy.animState =
      speed >= ENEMY_ANIM_WALK_SPEED_THRESHOLD_PIXELS_PER_SECOND ? "walk" : "idle";
  }
}

function computePlayerHasWalkIntent(runtime: GameRuntime): boolean {
  const kb: Point2D = computeKeyboardMovementDirection(runtime);
  if (kb.x !== 0 || kb.y !== 0) {
    return true;
  }
  if (runtime.joystickIsActive || runtime.isMouseJoystickActive) {
    return Math.hypot(runtime.moveInputX, runtime.moveInputY) > 0.12;
  }
  return false;
}

/**
 * Zeichnet einen horizontalen Sprite-Strip (eine Kachel), gedreht um die Blickrichtung.
 */
function drawSpriteClipWorld(
  context: CanvasRenderingContext2D,
  clip: SpriteClip,
  animTimeMs: number,
  animState: CharacterAnimState,
  centerX: number,
  centerY: number,
  facingAngleRadians: number,
  drawHeightPx: number,
  uniformScale: number,
): void {
  const fps: number = animState === "walk" ? clip.fpsWalk : clip.fpsIdle;
  const frameIndex: number = Math.floor((animTimeMs / 1000) * fps) % clip.frameCount;
  const sx: number = frameIndex * clip.frameWidth;
  const aspect: number = clip.frameWidth / clip.frameHeight;
  const dh: number = drawHeightPx * uniformScale;
  const dw: number = dh * aspect;
  context.save();
  context.translate(centerX, centerY);
  context.rotate(facingAngleRadians);
  context.drawImage(
    clip.sheet,
    sx,
    0,
    clip.frameWidth,
    clip.frameHeight,
    -dw / 2,
    -dh / 2,
    dw,
    dh,
  );
  context.restore();
}

/**
 * Zeichnet den Spieler.
 * @param runtime Der Laufzeit-Zustand
 * @param context Der Context
 */
function drawPlayer(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  drawSpriteClipWorld(
    context,
    runtime.images.playerWalk,
    runtime.playerAnimTimeMs,
    runtime.playerAnimState,
    runtime.playerPositionX,
    runtime.playerPositionY,
    runtime.playerFacingAngleRadians,
    PLAYER_SPRITE_DRAW_HEIGHT_PIXELS,
    1,
  );
}

/**
 * Kleine Hindernisse (Fels, Kiste, Trümmer).
 */
function drawRoomObstacles(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  let i: number = 0;
  for (i = 0; i < runtime.roomObstacles.length; i = i + 1) {
    const o: WorldObstacle = runtime.roomObstacles[i];
    const p: Point2D | null = getObstacleWorldCenterIfCurrentRoom(runtime, o);
    if (p === null) {
      continue;
    }
    const x: number = p.x;
    const y: number = p.y;
    const r: number = o.radiusPixels;
    context.save();
    if (o.shapeVariant === 0) {
      context.fillStyle = "#4a4338";
      context.strokeStyle = "#2a241c";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(x, y, r * 0.85, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    } else if (o.shapeVariant === 1) {
      const w: number = r * 1.35;
      const h: number = r * 1.05;
      context.fillStyle = "#5c4632";
      context.strokeStyle = "#2e2418";
      context.lineWidth = 1;
      context.fillRect(x - w / 2, y - h / 2, w, h);
      context.strokeRect(x - w / 2 + 0.5, y - h / 2 + 0.5, w - 1, h - 1);
    } else {
      context.fillStyle = "#3a3834";
      context.strokeStyle = "#1c1a18";
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(x, y - r);
      context.lineTo(x + r * 0.78, y + r * 0.52);
      context.lineTo(x - r * 0.78, y + r * 0.52);
      context.closePath();
      context.fill();
      context.stroke();
    }
    context.restore();
  }
}

/**
 * Zeichnet Gegner.
 * @param runtime Der Laufzeit-Zustand
 * @param context Der Context
 */
function drawEnemies(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  let i: number = 0;
  for (i = 0; i < runtime.enemies.length; i = i + 1) {
    const enemy: EnemyEntity = runtime.enemies[i];
    if (!enemy.isAlive) {
      continue;
    }
    let clip: SpriteClip = runtime.images.bossWalk;
    if (!enemy.isBoss) {
      const variants: SpriteClip[] = runtime.images.enemyWalkVariants;
      const idx: number =
        ((enemy.spriteVariantIndex % variants.length) + variants.length) % variants.length;
      clip = variants[idx];
    }
    let scale: number = 1;
    if (enemy.isMinion) {
      scale = 0.72;
    }
    if (enemy.isBoss) {
      scale = 1.05;
    }
    const baseH: number = enemy.isBoss ? BOSS_SPRITE_DRAW_HEIGHT_PIXELS : ENEMY_SPRITE_DRAW_HEIGHT_PIXELS;
    drawSpriteClipWorld(
      context,
      clip,
      enemy.animTimeMs,
      enemy.animState,
      enemy.positionX,
      enemy.positionY,
      enemy.facingAngleRadians,
      baseH,
      scale,
    );
  }
}

/**
 * Zeichnet einen kurzen eisernen Gegner-Bolzen (kein Spieler-Sprite).
 */
function drawEnemyBoltCanvasShape(context: CanvasRenderingContext2D): void {
  context.fillStyle = "#15100d";
  context.beginPath();
  context.moveTo(15, 0);
  context.lineTo(-10, 3.2);
  context.lineTo(-12, 0);
  context.lineTo(-10, -3.2);
  context.closePath();
  context.fill();
  context.fillStyle = "#2a221c";
  context.fillRect(-11, -2, 12, 4);
}

/**
 * Zeichnet einen wuchtigen Armbrust-Bolzen (Querholz + kurze Spitze), passend zum Dungeon-Look.
 */
function drawPlayerCrossbowBoltCanvasShape(context: CanvasRenderingContext2D): void {
  context.fillStyle = "#3d2e22";
  context.fillRect(-17, -3, 14, 6);
  context.fillStyle = "#1a1512";
  context.beginPath();
  context.moveTo(13, 0);
  context.lineTo(-3, 3.5);
  context.lineTo(-7, 0);
  context.lineTo(-3, -3.5);
  context.closePath();
  context.fill();
  context.fillStyle = "#5c4a3a";
  context.fillRect(-16, -4.5, 6, 9);
  context.fillRect(-8, -4.5, 6, 9);
}

/**
 * Zeichnet Pfeile.
 * @param runtime Der Laufzeit-Zustand
 * @param context Der Context
 */
function drawArrows(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  let i: number = 0;
  for (i = 0; i < runtime.arrows.length; i = i + 1) {
    const arrow: ArrowProjectile = runtime.arrows[i];
    if (!arrow.isActive) {
      continue;
    }
    const angle: number = Math.atan2(arrow.velocityY, arrow.velocityX);
    context.save();
    context.translate(arrow.positionX, arrow.positionY);
    context.rotate(angle);
    if (arrow.owner === "enemy") {
      context.scale(1.38, 1.38);
      drawEnemyBoltCanvasShape(context);
    } else if (arrow.playerBoltVisual === "crossbow_bolt") {
      context.scale(1.42, 1.42);
      drawPlayerCrossbowBoltCanvasShape(context);
    } else {
      context.scale(1.24, 1.24);
      const img: HTMLImageElement = runtime.images.arrow;
      context.drawImage(img, -img.width / 2, -img.height / 2);
    }
    context.restore();
  }
}

/**
 * Zeichnet den Schwert-Sweep: animierter Bogen mit Leuchtschicht und Funken (rein visuell).
 * @param runtime Der Laufzeit-Zustand
 * @param context Der Context
 */
function drawSwordSwing(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  if (runtime.swordSwingRemainingMs <= 0) {
    return;
  }
  if (isPlayerUsingBow(runtime)) {
    return;
  }
  const tRaw: number = 1 - runtime.swordSwingRemainingMs / SWORD_SWING_DURATION_MS;
  const t: number = tRaw < 0 ? 0 : tRaw > 1 ? 1 : tRaw;
  const e: number = t * t * (3 - 2 * t);
  const halfSpread: number = Math.PI / 14 + e * (Math.PI / 2.35);
  const mid: number = -Math.PI / 28 + e * (Math.PI / 4.2);
  const a0: number = mid - halfSpread;
  const a1: number = mid + halfSpread;
  const R: number = getSwordHitDistancePixels(runtime);
  const px: number = runtime.playerPositionX;
  const py: number = runtime.playerPositionY;
  const face: number = runtime.playerAttackAngleRadians;

  context.save();
  context.translate(px, py);
  context.rotate(face);
  context.lineCap = "round";

  context.strokeStyle = "rgba(6, 182, 212, 0.22)";
  context.lineWidth = 16;
  context.beginPath();
  context.arc(0, 0, R, a0, a1);
  context.stroke();

  context.strokeStyle = "rgba(253, 224, 71, 0.55)";
  context.lineWidth = 8;
  context.beginPath();
  context.arc(0, 0, R, a0, a1);
  context.stroke();

  context.strokeStyle = "rgba(255, 251, 235, 0.92)";
  context.lineWidth = 2.5;
  context.beginPath();
  context.arc(0, 0, R + 1, a0, a1);
  context.stroke();

  const bladeLen: number = R + 10;
  const bladeTipX: number = Math.cos(mid + halfSpread * 0.35) * bladeLen;
  const bladeTipY: number = Math.sin(mid + halfSpread * 0.35) * bladeLen;
  const bladeBaseX: number = Math.cos(mid - halfSpread * 0.5) * (R * 0.22);
  const bladeBaseY: number = Math.sin(mid - halfSpread * 0.5) * (R * 0.22);
  context.strokeStyle = "rgba(254, 249, 195, 0.88)";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(bladeBaseX, bladeBaseY);
  context.lineTo(bladeTipX, bladeTipY);
  context.stroke();

  let si: number = 0;
  for (; si < 8; si = si + 1) {
    const u: number = si / 7;
    const ang: number = a0 + u * (a1 - a0);
    const rad: number = R - 2 + (si % 3) * 2;
    const sx: number = Math.cos(ang) * rad;
    const sy: number = Math.sin(ang) * rad;
    const sparkA: number = 0.35 + e * 0.55;
    context.fillStyle = "rgba(255, 255, 255, " + String(sparkA) + ")";
    context.beginPath();
    context.arc(sx, sy, 1.2 + (si % 2), 0, Math.PI * 2);
    context.fill();
  }

  context.restore();
}

/**
 * Zeichnet HUD (Leben, Level, Münze/Schlüssel). Lebensanzeige links; Level mittig oben; Münze und Schlüssel oben rechts (ohne Wackeln).
 * @param runtime Der Laufzeit-Zustand
 * @param context Der Context (Screen-Space)
 */
function drawHud(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  const originX: number = 18;
  const originY: number = 18;
  const heartUnit: number = HEALTH_BAR_HEART_PIXEL_UNIT;
  const heartPattern: number[][] = [
    [0, 1, 1, 0, 1, 1, 0],
    [1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1],
    [0, 1, 1, 1, 1, 1, 0],
    [0, 0, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 0, 0, 0],
  ];
  const heartCols: number = heartPattern[0].length;
  const heartRows: number = heartPattern.length;
  const heartPixW: number = heartCols * heartUnit;
  const heartPixH: number = heartRows * heartUnit;
  const trackOuterH: number = HEALTH_BAR_TRACK_OUTER_HEIGHT_PIXELS;
  const heartY: number = originY + Math.floor((trackOuterH - heartPixH) / 2);

  context.save();
  const prevSmoothing: boolean = context.imageSmoothingEnabled;
  context.imageSmoothingEnabled = false;

  let ry: number = 0;
  for (; ry < heartRows; ry = ry + 1) {
    let rx: number = 0;
    for (; rx < heartCols; rx = rx + 1) {
      if (heartPattern[ry][rx] === 1) {
        const bx: number = originX + rx * heartUnit;
        const by: number = heartY + ry * heartUnit;
        context.fillStyle = "#000000";
        context.fillRect(bx - 1, by - 1, heartUnit + 2, heartUnit + 2);
      }
    }
  }
  for (ry = 0; ry < heartRows; ry = ry + 1) {
    let rx2: number = 0;
    for (; rx2 < heartCols; rx2 = rx2 + 1) {
      if (heartPattern[ry][rx2] === 1) {
        const bx: number = originX + rx2 * heartUnit;
        const by: number = heartY + ry * heartUnit;
        context.fillStyle = "#d01010";
        context.fillRect(bx, by, heartUnit, heartUnit);
      }
    }
  }
  context.fillStyle = "#ff9a9a";
  context.fillRect(originX + 2 * heartUnit, heartY + 1 * heartUnit, heartUnit, heartUnit);

  const barX: number = originX + heartPixW + HEALTH_BAR_HEART_GAP_PIXELS;
  const barY: number = originY;
  const innerW: number = HEALTH_BAR_TRACK_INNER_WIDTH_PIXELS;
  const outerBorderPx: number = 2;
  const innerStrokePx: number = 1;
  const barOuterW: number = innerW + 2 * outerBorderPx + 2 * innerStrokePx;
  const barOuterH: number = trackOuterH;

  context.fillStyle = "#404040";
  context.fillRect(barX, barY, barOuterW, barOuterH);
  const ix: number = barX + outerBorderPx;
  const iy: number = barY + outerBorderPx;
  const iw: number = barOuterW - 2 * outerBorderPx;
  const ih: number = barOuterH - 2 * outerBorderPx;
  context.fillStyle = "#606060";
  context.fillRect(ix, iy, iw, ih);
  const trackX: number = ix + innerStrokePx;
  const trackY: number = iy + innerStrokePx;
  const trackW: number = iw - 2 * innerStrokePx;
  const trackH: number = ih - 2 * innerStrokePx;
  context.fillStyle = "#2a2a2a";
  context.fillRect(trackX, trackY, trackW, trackH);

  const healthRatio: number = runtime.playerCurrentHealth / runtime.playerMaxHealth;
  let fillWidth: number = Math.round(trackW * healthRatio);
  if (fillWidth < 0) {
    fillWidth = 0;
  }
  if (fillWidth > trackW) {
    fillWidth = trackW;
  }
  context.fillStyle = "#d01010";
  context.fillRect(trackX, trackY, fillWidth, trackH);

  context.imageSmoothingEnabled = prevSmoothing;
  context.restore();

  const topHudY: number = originY + trackOuterH / 2;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = "#facc15";
  context.font = "bold 16px Segoe UI, Arial";
  let levelText: string;
  if (runtime.isArenaMode) {
    levelText = "Boss-Arena";
  } else {
    const levelNumber: number = Math.min(runtime.currentLevelIndex, LAST_DUNGEON_LEVEL_INDEX) + 1;
    levelText = "Level " + String(levelNumber);
  }
  context.fillText(levelText, runtime.canvasWidthPixel / 2, topHudY);

  const hudBobAmplitude: number = 0;
  const marginRight: number = 18;
  const coinImg: HTMLImageElement = runtime.images.coin;
  const keyImg: HTMLImageElement = runtime.images.key;
  const coinHudScale: number = 26 / Math.max(coinImg.naturalWidth, 1);
  const keyHudScale: number = 26 / Math.max(keyImg.naturalWidth, 1);
  const coinDw: number = coinImg.naturalWidth * coinHudScale;
  const keyDw: number = keyImg.naturalWidth * keyHudScale;
  context.textAlign = "right";
  context.font = "bold 15px monospace";
  context.fillStyle = "#fde68a";
  const coinLabel: string = "× " + String(runtime.playerCoinCount);
  const coinLabelWidth: number = context.measureText(coinLabel).width;
  const gapIconText: number = 8;
  const gapTextKey: number = 12;
  const groupRight: number = runtime.canvasWidthPixel - marginRight;
  const keyCenterX: number = groupRight - keyDw / 2;
  drawBobbingPickupWithShadow(
    context,
    keyImg,
    keyCenterX,
    topHudY,
    runtime.lastTimestampMs,
    keyHudScale,
    hudBobAmplitude,
    !runtime.playerHasKey,
  );
  const labelRightX: number = groupRight - keyDw - gapTextKey;
  context.fillText(coinLabel, labelRightX, topHudY);
  const coinIconRightX: number = labelRightX - coinLabelWidth - gapIconText;
  const coinCenterX: number = coinIconRightX - coinDw / 2;
  drawBobbingPickupWithShadow(
    context,
    coinImg,
    coinCenterX,
    topHudY,
    runtime.lastTimestampMs,
    coinHudScale,
    hudBobAmplitude,
    false,
  );

  context.textAlign = "left";
  context.textBaseline = "alphabetic";
}

/**
 * Zeichnet den virtuellen Joystick (Screen-Space): grauer Ring, Pfeile, dunkelblauer Knauf (Retro-UI).
 * @param runtime Der Laufzeit-Zustand
 * @param context Der Context
 */
function drawJoystick(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  const cx: number = runtime.joystickCenterX;
  const cy: number = runtime.joystickCenterY;
  const baseR: number = JOYSTICK_BASE_RADIUS_PIXELS;
  context.save();
  context.lineJoin = "round";
  context.lineCap = "round";

  context.beginPath();
  context.arc(cx, cy, baseR, 0, Math.PI * 2);
  context.fillStyle = "#a8b0b8";
  context.fill();
  context.strokeStyle = "#3d4f60";
  context.lineWidth = 2;
  context.stroke();

  const ringR: number = baseR * 0.62;
  const arrowLen: number = baseR * 0.22;
  const arrowW: number = baseR * 0.16;
  const cardinalAngles: number[] = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  let i: number = 0;
  for (i = 0; i < 4; i = i + 1) {
    const ang: number = cardinalAngles[i];
    const ax: number = cx + Math.cos(ang) * ringR;
    const ay: number = cy + Math.sin(ang) * ringR;
    context.save();
    context.translate(ax, ay);
    context.rotate(ang + Math.PI / 2);
    context.beginPath();
    context.moveTo(0, -arrowLen);
    context.lineTo(-arrowW, arrowLen * 0.38);
    context.lineTo(arrowW, arrowLen * 0.38);
    context.closePath();
    context.fillStyle = "#93c5fd";
    context.fill();
    context.strokeStyle = "#1e3a5f";
    context.lineWidth = 2;
    context.stroke();
    context.restore();
  }

  const knobR: number = Math.max(16, Math.round(baseR * 0.35));
  const knobX: number = cx + runtime.joystickKnobOffsetX;
  const knobY: number = cy + runtime.joystickKnobOffsetY;
  context.beginPath();
  context.arc(knobX, knobY, knobR, 0, Math.PI * 2);
  context.fillStyle = "#1e4a7a";
  context.fill();
  context.strokeStyle = "#0f172a";
  context.lineWidth = 2;
  context.stroke();

  context.restore();
}

/**
 * Zeichnet den Angriffs-Button (Screen-Space).
 * @param runtime Der Laufzeit-Zustand
 * @param context Der Context
 */
function drawAttackButton(runtime: GameRuntime, context: CanvasRenderingContext2D): void {
  const cx: number = runtime.attackButtonCenterX;
  const cy: number = runtime.attackButtonCenterY;
  const r: number = ATTACK_BUTTON_RADIUS_PIXELS;
  const g: CanvasGradient = context.createRadialGradient(cx - r * 0.35, cy - r * 0.35, 2, cx, cy, r);
  g.addColorStop(0, "rgba(254, 226, 226, 0.55)");
  g.addColorStop(0.55, "rgba(248, 113, 113, 0.38)");
  g.addColorStop(1, "rgba(127, 29, 29, 0.45)");
  context.beginPath();
  context.arc(cx, cy, r, 0, Math.PI * 2);
  context.fillStyle = g;
  context.fill();
  context.strokeStyle = "rgba(254, 202, 202, 0.95)";
  context.lineWidth = 2.5;
  context.stroke();

  const cdDenom: number = getSwordCooldownMsForRuntime(runtime);
  if (!isPlayerUsingBow(runtime) && runtime.swordCooldownRemainingMs > 0 && cdDenom > 0) {
    const frac: number = runtime.swordCooldownRemainingMs / cdDenom;
    context.beginPath();
    context.arc(cx, cy, r + 5, -Math.PI / 2, -Math.PI / 2 + (1 - frac) * Math.PI * 2);
    context.strokeStyle = "rgba(148, 163, 184, 0.85)";
    context.lineWidth = 3;
    context.stroke();
  }

  const innerRingR: number = r * 0.72;
  context.beginPath();
  context.arc(cx, cy, innerRingR, 0, Math.PI * 2);
  context.strokeStyle = "rgba(30, 41, 59, 0.45)";
  context.lineWidth = 2;
  context.stroke();

  const akx: number = cx + runtime.attackJoystickKnobOffsetX;
  const aky: number = cy + runtime.attackJoystickKnobOffsetY;
  const knobR: number = Math.max(12, Math.round(r * 0.32));
  context.beginPath();
  context.arc(akx, aky, knobR, 0, Math.PI * 2);
  context.fillStyle = "rgba(30, 58, 95, 0.92)";
  context.fill();
  context.strokeStyle = "rgba(15, 23, 42, 0.95)";
  context.lineWidth = 2;
  context.stroke();

  context.save();
  context.translate(cx, cy);
  if (isPlayerUsingBow(runtime)) {
    context.strokeStyle = "rgba(255, 255, 255, 0.95)";
    context.lineWidth = 2.2;
    context.beginPath();
    context.arc(-4, 1, 11, -0.45, Math.PI + 0.45);
    context.stroke();
    context.beginPath();
    context.moveTo(9, -8);
    context.lineTo(9, 10);
    context.stroke();
  } else {
    context.strokeStyle = "rgba(255, 255, 255, 0.95)";
    context.lineWidth = 2.8;
    context.beginPath();
    context.moveTo(-7, 9);
    context.lineTo(9, -9);
    context.stroke();
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(-10, -2);
    context.lineTo(0, -12);
    context.stroke();
  }
  context.restore();

  context.fillStyle = "rgba(255, 255, 255, 0.92)";
  context.font = "600 11px Segoe UI, Arial";
  context.textAlign = "center";
  const label: string = isPlayerUsingBow(runtime) ? "Bogen" : "Angriff";
  context.fillText(label, cx, cy + r - 6);
  context.textAlign = "left";
}

/**
 * Prüft, ob ein Punkt im Angriffs-Button liegt.
 * @param runtime Der Laufzeit-Zustand
 * @param x X in Canvas-Pixeln
 * @param y Y in Canvas-Pixeln
 */
function isPointInsideAttackButton(runtime: GameRuntime, x: number, y: number): boolean {
  const dx: number = x - runtime.attackButtonCenterX;
  const dy: number = y - runtime.attackButtonCenterY;
  const distance: number = Math.hypot(dx, dy);
  if (distance <= ATTACK_BUTTON_RADIUS_PIXELS) {
    return true;
  }
  return false;
}

/**
 * Prüft, ob ein Punkt in der linken Bildschirmhälfte liegt (Joystick-Bereich grob).
 * @param runtime Der Laufzeit-Zustand
 * @param x X
 */
function isPointInLeftScreenHalf(runtime: GameRuntime, x: number): boolean {
  if (x < runtime.canvasWidthPixel / 2) {
    return true;
  }
  return false;
}

/**
 * Begrenzt den Joystick-Knauf auf den maximalen Offset.
 * @param offsetX Offset X
 * @param offsetY Offset Y
 */
function clampJoystickKnob(offsetX: number, offsetY: number): Point2D {
  const distance: number = Math.hypot(offsetX, offsetY);
  if (distance <= JOYSTICK_KNOB_MAX_OFFSET_PIXELS) {
    return { x: offsetX, y: offsetY };
  }
  const scale: number = JOYSTICK_KNOB_MAX_OFFSET_PIXELS / distance;
  return { x: offsetX * scale, y: offsetY * scale };
}

/**
 * Touch start / move: Joystick aktualisieren, wenn Finger der Joystick-Finger ist.
 * @param runtime Der Laufzeit-Zustand
 * @param touchX X
 * @param touchY Y
 */
function updateJoystickKnobFromTouchPosition(runtime: GameRuntime, touchX: number, touchY: number): void {
  const rawOffsetX: number = touchX - runtime.joystickCenterX;
  const rawOffsetY: number = touchY - runtime.joystickCenterY;
  const clamped: Point2D = clampJoystickKnob(rawOffsetX, rawOffsetY);
  runtime.joystickKnobOffsetX = clamped.x;
  runtime.joystickKnobOffsetY = clamped.y;
  const max: number = JOYSTICK_KNOB_MAX_OFFSET_PIXELS;
  runtime.moveInputX = clamped.x / max;
  runtime.moveInputY = clamped.y / max;
}

function updateAttackJoystickKnobFromTouchPosition(runtime: GameRuntime, touchX: number, touchY: number): void {
  const rawOffsetX: number = touchX - runtime.attackButtonCenterX;
  const rawOffsetY: number = touchY - runtime.attackButtonCenterY;
  const clamped: Point2D = clampJoystickKnob(rawOffsetX, rawOffsetY);
  runtime.attackJoystickKnobOffsetX = clamped.x;
  runtime.attackJoystickKnobOffsetY = clamped.y;
}

/**
 * Öffentliche Touch-Verarbeitung: touchstart.
 * @param runtime Der Laufzeit-Zustand
 * @param touchIdentifier Touch-ID (wird für Joystick-Bindung genutzt)
 * @param touchX X des neuen Fingers
 * @param touchY Y des neuen Fingers
 * @param allTouches Alle aktuellen Touches in Canvas-Koordinaten
 */
export function handleCanvasTouchStart(
  runtime: GameRuntime,
  touchIdentifier: number,
  touchX: number,
  touchY: number,
  allTouches: ReadonlyArray<{ identifier: number; x: number; y: number }>,
): void {
  if (runtime.gamePhase !== "playing") {
    return;
  }
  if (allTouches.length >= 2) {
    const firstTouch: { identifier: number; x: number; y: number } = allTouches[0];
    const secondTouch: { identifier: number; x: number; y: number } = allTouches[1];
    const deltaX: number = firstTouch.x - secondTouch.x;
    const deltaY: number = firstTouch.y - secondTouch.y;
    const distancePixels: number = Math.hypot(deltaX, deltaY);
    runtime.lastPinchDistancePixels = distancePixels;
    runtime.pinchHasPreviousSample = true;
    runtime.joystickIsActive = false;
    runtime.joystickFingerId = null;
    runtime.attackJoystickIsActive = false;
    runtime.attackJoystickFingerId = null;
    console.log("Zwei Finger: Pinch-Baseline gesetzt. Distanz:", distancePixels);
    return;
  }
  if (isPointInsideAttackButton(runtime, touchX, touchY)) {
    runtime.attackJoystickIsActive = true;
    runtime.attackJoystickFingerId = touchIdentifier;
    runtime.attackJoystickPointerStartX = touchX;
    runtime.attackJoystickPointerStartY = touchY;
    updateAttackJoystickKnobFromTouchPosition(runtime, touchX, touchY);
    return;
  }
  if (isPointInLeftScreenHalf(runtime, touchX)) {
    runtime.joystickIsActive = true;
    runtime.joystickFingerId = touchIdentifier;
    updateJoystickKnobFromTouchPosition(runtime, touchX, touchY);
    return;
  }
  if (!isPointInLeftScreenHalf(runtime, touchX)) {
    const dx: number = touchX - runtime.playerPositionX;
    const dy: number = touchY - runtime.playerPositionY;
    if (Math.hypot(dx, dy) > 8) {
      runtime.playerAttackAngleRadians = Math.atan2(dy, dx);
    }
    tryPlayerAttack(runtime);
  }
}

/**
 * Touch move.
 * @param runtime Der Laufzeit-Zustand
 * @param touchIdentifier Touch-ID
 * @param touchX X
 * @param touchY Y
 * @param allTouches Liste aller Touch-Punkte (clientX/clientY bereits in Canvas umgerechnet)
 */
export function handleCanvasTouchMove(
  runtime: GameRuntime,
  touchIdentifier: number,
  touchX: number,
  touchY: number,
  allTouches: ReadonlyArray<{ identifier: number; x: number; y: number }>,
): void {
  if (runtime.gamePhase !== "playing") {
    return;
  }
  if (allTouches.length >= 2) {
    const first: { identifier: number; x: number; y: number } = allTouches[0];
    const second: { identifier: number; x: number; y: number } = allTouches[1];
    const dx: number = first.x - second.x;
    const dy: number = first.y - second.y;
    const distance: number = Math.hypot(dx, dy);
    if (!runtime.pinchHasPreviousSample) {
      runtime.lastPinchDistancePixels = distance;
      runtime.pinchHasPreviousSample = true;
      return;
    }
    const deltaDistance: number = distance - runtime.lastPinchDistancePixels;
    runtime.lastPinchDistancePixels = distance;
    // MVP4: Finger auseinander (delta positiv) = hereinzoomen (Scale größer)
    runtime.cameraScale = runtime.cameraScale + deltaDistance * CAMERA_PINCH_SENSITIVITY;
    if (runtime.cameraScale < CAMERA_SCALE_MIN) {
      runtime.cameraScale = CAMERA_SCALE_MIN;
    }
    if (runtime.cameraScale > CAMERA_SCALE_MAX) {
      runtime.cameraScale = CAMERA_SCALE_MAX;
    }
    return;
  }
  if (runtime.joystickFingerId === touchIdentifier && runtime.joystickIsActive) {
    updateJoystickKnobFromTouchPosition(runtime, touchX, touchY);
  }
  if (runtime.attackJoystickFingerId === touchIdentifier && runtime.attackJoystickIsActive) {
    updateAttackJoystickKnobFromTouchPosition(runtime, touchX, touchY);
  }
}

/**
 * Touch end.
 * @param runtime Der Laufzeit-Zustand
 * @param touchIdentifier Touch-ID
 * @param remainingTouchCount verbleibende Touches
 */
export function handleCanvasTouchEnd(
  runtime: GameRuntime,
  touchIdentifier: number,
  remainingTouchCount: number,
): void {
  if (runtime.joystickFingerId === touchIdentifier) {
    runtime.joystickIsActive = false;
    runtime.joystickFingerId = null;
    runtime.joystickKnobOffsetX = 0;
    runtime.joystickKnobOffsetY = 0;
    runtime.moveInputX = 0;
    runtime.moveInputY = 0;
  }
  if (runtime.attackJoystickFingerId === touchIdentifier) {
    const mag: number = Math.hypot(runtime.attackJoystickKnobOffsetX, runtime.attackJoystickKnobOffsetY);
    if (mag < JOYSTICK_KNOB_MAX_OFFSET_PIXELS * 0.18) {
      tryPlayerAttack(runtime);
    }
    runtime.attackJoystickIsActive = false;
    runtime.attackJoystickFingerId = null;
    runtime.attackJoystickKnobOffsetX = 0;
    runtime.attackJoystickKnobOffsetY = 0;
  }
  if (remainingTouchCount < 2) {
    runtime.pinchHasPreviousSample = false;
  }
}

/**
 * Shop: eine der drei Karten wählen.
 */
export function pickShopCard(runtime: GameRuntime, slotIndex: number): void {
  if (runtime.gamePhase !== "shopCards") {
    return;
  }
  if (slotIndex < 0 || slotIndex > 2) {
    return;
  }
  const card: ShopCardId = runtime.shopCardOptions[slotIndex];
  if (card === "maxHp") {
    runtime.playerMaxHealth = runtime.playerMaxHealth + 22;
    runtime.playerCurrentHealth = Math.min(runtime.playerCurrentHealth + 22, runtime.playerMaxHealth);
  } else if (card === "moveSpeed") {
    runtime.playerMoveSpeedMultiplier = runtime.playerMoveSpeedMultiplier + 0.12;
  } else if (card === "attackDamage") {
    runtime.playerAttackDamageMultiplier = runtime.playerAttackDamageMultiplier + 0.15;
  } else if (card === "coinBonus") {
    runtime.playerCoinCount = runtime.playerCoinCount + 10;
  }
  runtime.gamePhase = "shopWeapons";
}

/**
 * Shop: Waffe kaufen (falls bezahlbar und noch nicht besessen).
 */
export function buyShopWeapon(
  runtime: GameRuntime,
  weaponId: "dagger" | "spear" | "crossbow",
): ShopWeaponBuyResult {
  if (runtime.gamePhase !== "shopWeapons") {
    return "wrong_phase";
  }
  let cost: number = 0;
  if (weaponId === "dagger") {
    if (runtime.playerHasDaggerWeapon) {
      return "already_owned";
    }
    cost = WEAPON_DAGGER_COST;
  } else if (weaponId === "spear") {
    if (runtime.playerHasSpearWeapon) {
      return "already_owned";
    }
    cost = WEAPON_SPEAR_COST;
  } else {
    if (runtime.playerHasCrossbowWeapon) {
      return "already_owned";
    }
    cost = WEAPON_CROSSBOW_COST;
  }
  if (runtime.playerCoinCount < cost) {
    return "not_enough_coins";
  }
  runtime.playerCoinCount = runtime.playerCoinCount - cost;
  if (weaponId === "dagger") {
    runtime.playerHasDaggerWeapon = true;
  } else if (weaponId === "spear") {
    runtime.playerHasSpearWeapon = true;
  } else {
    runtime.playerHasCrossbowWeapon = true;
  }
  playSfx("shop");
  return "purchased";
}

/**
 * Shop schließen und Run fortsetzen (nächstes Dungeon-Level oder Arena).
 */
export function closeShopAndContinueRun(runtime: GameRuntime): void {
  if (runtime.gamePhase !== "shopWeapons") {
    return;
  }
  runtime.gamePhase = "playing";
  if (runtime.postShopContinueTarget === "arena") {
    playSfx("boss");
    startArena(runtime);
  } else {
    startLevel(runtime, runtime.postShopDungeonLevelIndex);
  }
}

/**
 * Gemeinsame Typen für das Spiel (lesbar, ohne „clevere“ Union-Kunststücke).
 */

/** Ein einfacher 2D-Punkt in Canvas-Koordinaten. */
export type Point2D = {
  x: number;
  y: number;
};

/** Achsenparalleles Rechteck (für Tür-Zone und Wände). */
export type AxisAlignedRectangle = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

/** Lauf-, Stand- oder Angriffs-Animation. */
export type CharacterAnimState = "idle" | "walk" | "attack";

/** Nah- oder Fernkampf (normale Gegner). */
export type EnemyKind = "melee" | "ranged";

/** Ein normaler Gegner (Slime), Boss oder kleiner Diener. */
export type EnemyEntity = {
  positionX: number;
  positionY: number;
  velocityX: number;
  velocityY: number;
  facingAngleRadians: number;
  currentHealth: number;
  maxHealth: number;
  moveSpeedPixelsPerSecond: number;
  isAlive: boolean;
  /** Wenn true: Boss mit extra Logik (Arena-Muster oder Diener). */
  isBoss: boolean;
  /** Wenn true: kleiner Diener des Bosses. */
  isMinion: boolean;
  /** Nur für Boss: Timer seit letztem Diener-Spawn. */
  timeSinceLastMinionSpawnMs: number;
  /** Verhindert mehrfachen Schwert-Schaden innerhalb desselben Schwungs. */
  lastHitSwordSwingId: number;
  /** Aufsummierte Zeit für Sprite-Strip (Millisekunden). */
  animTimeMs: number;
  /** Idle vs. Walk vs. Attack. */
  animState: CharacterAnimState;
  /** Index in `LoadedGameImages.enemyWalkVariants` (nur normaler Gegner + Diener; Boss ignoriert). */
  spriteVariantIndex: number;
  kind: EnemyKind;
  /** Nahkampf: Wind-up bis Trefferfenster; Fernkampf: Abklingzeit bis nächster Schuss. */
  attackTimerMs: number;
  /** Nahkampf: Dauer des aktiven Schlags (Hitbox). */
  meleeHitActiveMs: number;
  /** Arena-Endboss: Zustandsmaschine (0…n). */
  arenaBossPhase: number;
  /** Arena-Endboss: Timer für Unterphasen. */
  arenaBossPhaseTimerMs: number;
  /** Arena-Endboss: Zielrichtung für Ansturm (Radiant). */
  arenaBossDashAngle: number;
  /** Einmaliger Schaden im Slam-Frame. */
  arenaBossSlamDidDamage: boolean;
  /** Arena: während Ansturm-Phase nur einmal Treffer zählen. */
  arenaBossDashDidDamage: boolean;
  /** Knockback vom Spieler (wird gedämpft). */
  knockbackVelX: number;
  knockbackVelY: number;
  /** Multiplikator für Nahkampf-/Berührungs-Schaden an den Spieler (Dungeon-Level). */
  damageToPlayerScale: number;
};

/** Fliegendes Projektil (Spieler-Pfeil oder Gegner-Bolzen). */
export type ArrowProjectile = {
  positionX: number;
  positionY: number;
  velocityX: number;
  velocityY: number;
  isActive: boolean;
  owner: "player" | "enemy";
  /** Nur Spieler: Darstellung (Bogen-Pfeil vs. schwere Armbrust-Bolzen). */
  playerBoltVisual?: "wood_arrow" | "crossbow_bolt";
};

/** Münze auf dem Boden (Raster-Raum + normierte Position in der begehbaren Fläche). */
export type WorldCoinPickup = {
  roomGridX: number;
  roomGridY: number;
  normX: number;
  normY: number;
  isCollected: boolean;
  /** Standard: Münze; optional kleines Heil-Kit. */
  pickupKind?: "coin" | "health";
};

/** Kleines Hindernis im Raum (Kreis-Kollision, normierte Lage wie Pickups). */
export type WorldObstacle = {
  roomGridX: number;
  roomGridY: number;
  normX: number;
  normY: number;
  radiusPixels: number;
  /** 0 Fels, 1 Kiste, 2 Trümmer. */
  shapeVariant: number;
};

/** Zustände des gesamten Spiels (einfaches State-Modell). */
export type GamePhase =
  | "loading"
  | "playing"
  | "gameOver"
  | "upgradeMenu"
  | "shopCards"
  | "shopWeapons"
  | "youWin";

/** Himmelsrichtung einer Türe am Raumrand. */
export type DoorCardinalDirection = "north" | "south" | "east" | "west";

/** Tür-PNGs je Seite: offen + geschlossen (Nord = oben, Ost = rechts). Kollisionszonen nutzen die offenen Grafiken. */
export type RoomSideDoorImages = {
  northOpen: HTMLImageElement;
  northClosed: HTMLImageElement;
  southOpen: HTMLImageElement;
  southClosed: HTMLImageElement;
  westOpen: HTMLImageElement;
  westClosed: HTMLImageElement;
  eastOpen: HTMLImageElement;
  eastClosed: HTMLImageElement;
};

/** Art eines Feldes im 5x5-Dungeon-Raster. */
export type FloorRoomKind = "empty" | "start" | "combat" | "exit";

/**
 * Layout eines Levels: welche Raster-Zellen Räume sind, Start/Exit, Leiter-Seite am Exit-Raum.
 * Siehe docs/specs/mvp3_dungeon.md (Isaac-Stil).
 */
export type FloorLayout = {
  gridSize: number;
  /** true = Raum existiert an (x,y). */
  hasRoom: boolean[][];
  /** Rolle pro Zelle (nur relevant wenn hasRoom). */
  roomKind: FloorRoomKind[][];
  /** Start-Raster (Spieler zu Levelbeginn). */
  startGridX: number;
  startGridY: number;
  /** Exit-Raum (Leiter zum nächsten Level bzw. Boss-Raum). */
  exitGridX: number;
  exitGridY: number;
  /** Außenwand des Exit-Raums, an der die Level-Leiter sitzt (kein Nachbar-Raum in diese Richtung). */
  stairsSide: DoorCardinalDirection;
};

/** Shop-Karten-IDs (Upgrade-Pool). */
export type ShopCardId = "maxHp" | "moveSpeed" | "attackDamage" | "coinBonus";

/** Ergebnis eines Waffen-Kaufs im Shop (für UI-Feedback). */
export type ShopWeaponBuyResult = "purchased" | "already_owned" | "not_enough_coins" | "wrong_phase";

/**
 * Zentrale Spielkonstanten (keine „magischen Zahlen“ im restlichen Code).
 * Werte sind absichtlich einfach gehalten und können hier feinjustiert werden.
 */

/** Mindest-Skalierung der Kamera (Pinch-Zoom, herausgezoomt). */
export const CAMERA_SCALE_MIN = 0.65;

/** Maximal-Skalierung der Kamera (Pinch-Zoom, hereingezoomt). */
export const CAMERA_SCALE_MAX = 1.45;

/** Start-Skalierung der Kamera (1 = normale Größe). */
export const CAMERA_SCALE_INITIAL = 1;

/** Wie stark sich die Kamera pro Pinch-Bewegung ändert (Faktor). */
export const CAMERA_PINCH_SENSITIVITY = 0.004;

/** Innere Breite des Lebensbalken-Füllbereichs (Pixel, ohne Rahmen). */
export const HEALTH_BAR_TRACK_INNER_WIDTH_PIXELS = 144;

/** Außen-Höhe des Lebensbalkens inkl. Rahmen. */
export const HEALTH_BAR_TRACK_OUTER_HEIGHT_PIXELS = 14;

/** Abstand Herz → Balken. */
export const HEALTH_BAR_HEART_GAP_PIXELS = 6;

/** Größe eines „Pixelblocks“ im HUD-Herz (Canvas-Pixel). */
export const HEALTH_BAR_HEART_PIXEL_UNIT = 2;

/** Abstand des inneren Spielfelds vom linken Canvas-Rand (Wanddicke / Rand). */
export const ROOM_WALL_INSET_PIXELS = 18;

/**
 * Zusätzlicher Abstand vom Canvas-Rand bis zur Außenkante des sichtbaren Raums (Letterboxing).
 * Der Bereich außerhalb bleibt schwarz; Wände/Türen liegen an diesem Rechteck.
 */
export const PLAYFIELD_OUTER_MARGIN_HORIZONTAL_PIXELS = 72;

/** Vertikaler Außenrand (oben/unten), schwarz außerhalb. */
export const PLAYFIELD_OUTER_MARGIN_VERTICAL_PIXELS = 96;

/**
 * Skalierung des Innenraums relativ zum „Nominal“-Rechteck (Canvas minus obige Ränder).
 * 0,7 ≈ 30 % kleiner in Breite und Höhe; zentriert, Außenbereich schwarz.
 */
export const PLAYFIELD_INNER_SIZE_SCALE = 0.7;

/** Arena: größerer sichtbarer Innenraum (Multiplikator auf die skalierte Innengröße). */
export const ARENA_PLAYFIELD_SCALE_MULTIPLIER = 1.22;

/** Mindestbreite/Höhe des inneren Raums (bei sehr kleinem Canvas werden Ränder verkleinert). */
export const PLAYFIELD_INNER_MIN_WIDTH_PIXELS = 220;

export const PLAYFIELD_INNER_MIN_HEIGHT_PIXELS = 280;

/** Breite der Tür-Öffnung oben in der Mitte. */
export const DOOR_WIDTH_PIXELS = 56;

/** Tiefe der Tür-Zone (Rechteck), in das der Spieler laufen muss. */
export const DOOR_DEPTH_PIXELS = 28;

/** Nach Raumwechsel: keine sofortige Gegen-Tür (verhindert Ost/West-Ping-Pong bei geleerten Räumen). */
export const ROOM_TRANSITION_COOLDOWN_MS = 380;

/** Referenzgröße des Raum-Hintergrundbildes (Raum.png), Pixel. */
export const ROOM_ASSET_REFERENCE_WIDTH_PIXELS = 1402;

export const ROOM_ASSET_REFERENCE_HEIGHT_PIXELS = 1122;

/**
 * Begehbare Fläche innerhalb des Raum-Bildes (Kollision mit den „echten“ Innenwänden).
 * Horizontale/vertikale Lage: zentriert im Referenzbild 1402×1122, plus optionale Offsets (siehe unten).
 */
export const ROOM_WALKABLE_WIDTH_PIXELS = 1030;

export const ROOM_WALKABLE_HEIGHT_PIXELS = 671;

export const ROOM_WALKABLE_REF_LEFT_PIXELS =
  (ROOM_ASSET_REFERENCE_WIDTH_PIXELS - ROOM_WALKABLE_WIDTH_PIXELS) / 2;

export const ROOM_WALKABLE_REF_TOP_PIXELS =
  (ROOM_ASSET_REFERENCE_HEIGHT_PIXELS - ROOM_WALKABLE_HEIGHT_PIXELS) / 2;

/**
 * Feintuning in Referenzpixeln (vor Skalierung): positiv schiebt die Kollisionsbox nach rechts bzw. unten.
 * Nötig, wenn die Innenwände im PNG nicht exakt symmetrisch zum Bildrand liegen (reine Zentrierung trifft dann nicht).
 */
export const ROOM_WALKABLE_REF_LEFT_OFFSET_PIXELS = 0;

export const ROOM_WALKABLE_REF_TOP_OFFSET_PIXELS = 10;

/**
 * Debug: zeichnet farbige Rahmen um Raum-Bild (cyan, gestrichelt) und Kollisions-Innenrechteck (magenta).
 * Auf false setzen, wenn alles passt.
 */
export const DEBUG_DRAW_ROOM_COLLISION_OUTLINES = false;

/**
 * Tür-Anker in Raum-Pixelkoordinaten (Mitte des Tür-PNG).
 * Right / Top / Left / Bottom entsprechen Ost / Nord / West / Süd im Spiel.
 */
export const ROOM_DOOR_ANCHOR_RIGHT_X = 1280;

export const ROOM_DOOR_ANCHOR_RIGHT_Y = 560;

export const ROOM_DOOR_ANCHOR_TOP_X = 698;

export const ROOM_DOOR_ANCHOR_TOP_Y = 159;

export const ROOM_DOOR_ANCHOR_LEFT_X = 116;

export const ROOM_DOOR_ANCHOR_LEFT_Y = 560;

export const ROOM_DOOR_ANCHOR_BOTTOM_X = 697;

export const ROOM_DOOR_ANCHOR_BOTTOM_Y = 976;

/** Standard-Geschwindigkeit des Spielers (Pixel pro Sekunde). */
export const PLAYER_MOVE_SPEED_PIXELS_PER_SECOND = 220;

/** Halbe Breite des Spieler-Sprites (für Kollision als Kreisradius genutzt). */
export const PLAYER_COLLISION_RADIUS_PIXELS = 22;

/** Zielhöhe beim Zeichnen des Spieler-Strips (Breite proportional zum Frame-Seitenverhältnis). */
export const PLAYER_SPRITE_DRAW_HEIGHT_PIXELS = 96;

/** Zielhöhe normaler Gegner (Strip). */
export const ENEMY_SPRITE_DRAW_HEIGHT_PIXELS = 72;

/** Anzahl Gegner-Sprite-Varianten (PNG `enemy_walk_0` … oder prozedural). */
export const ENEMY_SPRITE_VARIANT_COUNT = 5;

/** Zielhöhe Boss (Strip, zusätzlich leichter Scale in drawEnemies). */
export const BOSS_SPRITE_DRAW_HEIGHT_PIXELS = 128;

/** Horizontaler Sprite-Strip: Anzahl Kacheln (Export oder Fallback). */
export const PLAYER_CHARACTER_STRIP_FRAME_COUNT = 4;

export const ENEMY_CHARACTER_STRIP_FRAME_COUNT = 4;

export const BOSS_CHARACTER_STRIP_FRAME_COUNT = 4;

export const PLAYER_CHARACTER_FPS_WALK = 10;

export const PLAYER_CHARACTER_FPS_IDLE = 3;

export const ENEMY_CHARACTER_FPS_WALK = 8;

export const ENEMY_CHARACTER_FPS_IDLE = 2;

export const BOSS_CHARACTER_FPS_WALK = 9;

export const BOSS_CHARACTER_FPS_IDLE = 2;

/** Gegner: ab dieser Geschwindigkeit (px/s) „Walk“-Animation. */
export const ENEMY_ANIM_WALK_SPEED_THRESHOLD_PIXELS_PER_SECOND = 18;

/** Maximales Leben des Spielers zu Spielbeginn. */
export const PLAYER_MAX_HEALTH_INITIAL = 100;

/** Schaden pro Schwerttreffer (Basis, wird durch Upgrades multipliziert). */
export const SWORD_DAMAGE_BASE = 34;

/** Dauer des sichtbaren Schwert-Sweeps in Millisekunden. */
export const SWORD_SWING_DURATION_MS = 140;

/** Reichweite des Nahkampf-Hits vor dem Spieler (Abstand Spieler-Mitte zu Hit-Mitte). */
export const SWORD_HIT_DISTANCE_PIXELS = 46;

/** Radius des Nahkampf-Hit-Kreises (einfache Treffer-Logik). */
export const SWORD_HIT_DETECTION_RADIUS_PIXELS = 40;

/** Abklingzeit zwischen zwei Nahkampf-Angriffen in Millisekunden. */
export const SWORD_COOLDOWN_MS = 380;

/** Schaden pro Pfeiltreffer (Basis). */
export const ARROW_DAMAGE_BASE = 28;

/** Fluggeschwindigkeit des Pfeils (Pixel pro Sekunde). */
export const ARROW_SPEED_PIXELS_PER_SECOND = 420;

/** Halbe „Dicke“ des Pfeils für Treffer (einfacher Kreis). */
export const ARROW_HIT_RADIUS_PIXELS = 11;

/** Gegner-Projektil (Fernkampf / Boss). */
export const ENEMY_BOLT_SPEED_PIXELS_PER_SECOND = 260;

export const ENEMY_BOLT_HIT_RADIUS_PIXELS = 10;

export const ENEMY_BOLT_DAMAGE_TO_PLAYER = 16;

/** Nahkampf-Gegner: Reichweite bis Wind-up startet. */
export const ENEMY_MELEE_AGGRO_RANGE_PIXELS = 120;

export const ENEMY_MELEE_WINDUP_MS = 380;

export const ENEMY_MELEE_SWING_RANGE_PIXELS = 44;

export const ENEMY_MELEE_HIT_HALF_ARC_PIXELS = 38;

export const ENEMY_MELEE_HIT_DEPTH_PIXELS = 22;

export const ENEMY_MELEE_DAMAGE_TO_PLAYER = 22;

/** Fernkampf-Gegner. */
export const ENEMY_RANGED_STOP_RANGE_PIXELS = 220;

export const ENEMY_RANGED_SHOOT_COOLDOWN_MS = 1600;

export const ENEMY_RANGED_WINDUP_MS = 320;

/** Abklingzeit zwischen zwei Pfeilschüssen in Millisekunden (Bogen / ohne Armbrust). */
export const BOW_COOLDOWN_MS = 320;

/** Armbrust: längere Nachladezeit als normaler Bogen. */
export const CROSSBOW_BOW_COOLDOWN_MS = 540;

/** Dauer der Unverwundbarkeit nach einem Treffer (Millisekunden). */
export const PLAYER_INVINCIBILITY_DURATION_MS = 900;

/** Rot-Flash + Bildschirm-Wackeln nach Spieler-Schaden (Millisekunden). */
export const PLAYER_HIT_FEEDBACK_DURATION_MS = 420;

/** Maximale Wackel-Stärke in Bildschirm-Pixeln (am Anfang des Treffer-Feedbacks). */
export const PLAYER_HIT_SCREEN_SHAKE_PIXELS = 8;

/** Kollisionsradius normaler Slime-Gegner (vereinfacht als Kreis). */
export const NORMAL_ENEMY_COLLISION_RADIUS_PIXELS = 16;

/** Kollisionsradius kleiner Boss-Diener. */
export const MINION_COLLISION_RADIUS_PIXELS = 12;

/** Schaden, den ein normaler Gegner dem Spieler zufügt. */
export const ENEMY_DAMAGE_TO_PLAYER = 18;

/** Basis-Leben eines Slimes. */
export const ENEMY_HEALTH_BASE = 40;

/** Basis-Bewegungsgeschwindigkeit eines Slimes (Pixel pro Sekunde). */
export const ENEMY_SPEED_BASE_PIXELS_PER_SECOND = 95;

/** Mindestabstand beim Spawn zum Spieler (Pixel). */
export const ENEMY_SPAWN_MIN_DISTANCE_TO_PLAYER_PIXELS = 120;

/** Boss: maximales Leben. */
export const BOSS_MAX_HEALTH = 320;

/** Boss: Bewegung (etwas langsamer als Slime-Basis). */
export const BOSS_SPEED_PIXELS_PER_SECOND = 72;

/** Boss: visueller Radius (Kollision). */
export const BOSS_COLLISION_RADIUS_PIXELS = 44;

/** Boss: alle wie viele Millisekunden ein Diener gespawnt wird (nur Dungeon-Boss, nicht Arena). */
export const BOSS_SPAWN_MINION_INTERVAL_MS = 3500;

/** Arena-Endboss: Leben und Schaden. */
export const ARENA_BOSS_MAX_HEALTH = 520;

export const ARENA_BOSS_CHARGE_SPEED_PIXELS_PER_SECOND = 320;

export const ARENA_BOSS_SLAM_RADIUS_PIXELS = 95;

export const ARENA_BOSS_SLAM_DAMAGE = 42;

export const ARENA_BOSS_DASH_DAMAGE = 36;

export const ARENA_BOSS_RING_SHOT_COUNT = 10;

/** Kleiner Diener des Bosses: Leben. */
export const MINION_HEALTH = 18;

/** Kleiner Diener: Geschwindigkeit. */
export const MINION_SPEED_PIXELS_PER_SECOND = 110;

/** Münz-/Schlüssel-Pickup (Kreis), an Sprite-Größe in der Welt angepasst. */
export const COIN_PICKUP_RADIUS_PIXELS = 15;

/** Heil-Kit auf dem Boden (Einsammel-Radius). */
export const HEALTH_PICKUP_RADIUS_PIXELS = 22;

/** Wie viele Lebenspunkte ein Heil-Kit gibt. */
export const HEALTH_PACK_HEAL_AMOUNT = 20;

/** Chance pro besiegten Gegner, zusätzlich ein Heil-Kit fallen zu lassen. */
export const HEALTH_PACK_DROP_CHANCE = 0.24;

export const KEY_PICKUP_RADIUS_PIXELS = 16;

/** Schlüssel-Raum: mindestens so viele Manhattan-Felder vom Start entfernt (Fallback verringert sich). */
export const KEY_MIN_MANHATTAN_DISTANCE_FROM_START = 3;

/** Schweb-Animation (HUD + Welt-Pickups): Periode und Amplitude. */
export const PICKUP_BOB_PERIOD_MS = 900;

export const PICKUP_BOB_AMPLITUDE_WORLD_PIXELS = 6;

export const PICKUP_BOB_AMPLITUDE_HUD_PIXELS = 3;

/** Welt: Münz-/Schlüssel-Sprite Skalierung relativ naturalWidth (kleiner als HUD). */
export const WORLD_COIN_DRAW_SCALE = 0.48;

export const WORLD_KEY_DRAW_SCALE = 0.5;

/**
 * Level-Leiter (Exit-Wand): Multiply-Tönung, damit die Tür von normalen Seitentüren unterscheidbar ist.
 */
export const STAIRS_DOOR_TINT_COLOR = "#9d6b2e";
/** Globale UI-/Touch-Vergrößerung (Joysticks, Angriffszone, HUD-Zahlen). */
export const UI_SCALE = 1.3;

export const JOYSTICK_BASE_RADIUS_PIXELS = Math.round(62 * UI_SCALE);

/** Joystick: maximaler Knauf-Offset vom Mittelpunkt. */
export const JOYSTICK_KNOB_MAX_OFFSET_PIXELS = Math.round(44 * UI_SCALE);

/** Joystick: feste Position unten links (Abstand vom Rand). */
export const JOYSTICK_CENTER_OFFSET_X_PIXELS = Math.round(96 * UI_SCALE);

export const JOYSTICK_CENTER_OFFSET_Y_PIXELS = Math.round(96 * UI_SCALE);

/** Angriffs-Joystick unten rechts: Mittelpunkt-Abstand vom Rand. */
export const ATTACK_BUTTON_OFFSET_X_PIXELS = Math.round(88 * UI_SCALE);

export const ATTACK_BUTTON_OFFSET_Y_PIXELS = Math.round(88 * UI_SCALE);

/** Radius des Angriffs-Joysticks (= Touch-Ziel). */
export const ATTACK_BUTTON_RADIUS_PIXELS = Math.round(44 * UI_SCALE);

/** Anzahl Dungeon-Level vor der Arena (Indizes 0 … DUNGEON_LEVEL_COUNT - 1). */
export const DUNGEON_LEVEL_COUNT = 4;

/** Letzter Dungeon-Level-Index (0-basiert). */
export const LAST_DUNGEON_LEVEL_INDEX = DUNGEON_LEVEL_COUNT - 1;

/** Kampfraum: ~50 % „leicht“ nur 1 Gegner (Hash % SKIP_MOD === 0), sonst 1 … MAX. */
export const COMBAT_ROOM_ENEMY_PACK_SKIP_MOD = 2;

/** Max. normale Gegner pro Kampfraum (wenn ein Pack spawnt). */
export const COMBAT_ROOM_ENEMY_COUNT_MAX = 4;

/** Kleine Hindernisse: Anzahl pro Kampfraum (min … max, per Seed). */
export const ROOM_OBSTACLE_COUNT_MIN = 2;

export const ROOM_OBSTACLE_COUNT_MAX = 6;

/** Kollisionsradius Hindernis (Pixel). */
export const ROOM_OBSTACLE_RADIUS_MIN_PIXELS = 20;

export const ROOM_OBSTACLE_RADIUS_MAX_PIXELS = 34;

/**
 * Pro Dungeon-Level: Faktor für Gegner-Leben (multipliziert mit ENEMY_HEALTH_BASE).
 */
export const LEVEL_ENEMY_HEALTH_FACTORS: readonly number[] = [1, 1.12, 1.28, 1.45];

/**
 * Pro Dungeon-Level: Faktor für Gegner-Geschwindigkeit (multipliziert mit Basis-Speed).
 */
export const LEVEL_ENEMY_SPEED_FACTORS: readonly number[] = [1, 1.06, 1.12, 1.18];

/**
 * Pro Dungeon-Level: Faktor für Schaden an den Spieler (Nahkampf, Berührung, Gegner-Bolzen).
 * Arena nutzt den Faktor des letzten Dungeon-Levels.
 */
export const LEVEL_ENEMY_DAMAGE_TO_PLAYER_FACTORS: readonly number[] = [1, 1.1, 1.22, 1.36];

/** Knockback-Impuls auf Gegner bei Spieler-Treffer (Geschwindigkeits-Boost, wird gedämpft). */
export const PLAYER_HIT_KNOCKBACK_SPEED = 240;

export const PLAYER_HIT_KNOCKBACK_DRAG_PER_SECOND = 2.4;

/** AABB-Hitbox Spieler (Halbmaße, Körper). */
export const PLAYER_HITBOX_HALF_WIDTH_PIXELS = 20;

export const PLAYER_HITBOX_HALF_HEIGHT_PIXELS = 18;

/** Schwert-Hit als Rechteck in Angriffsrichtung (Halb-Breite quer, Halb-Tiefe vor dem Spieler). */
export const SWORD_HIT_HALF_WIDTH_PIXELS = 42;

export const SWORD_HIT_HALF_DEPTH_PIXELS = 28;

/** Waffen-Shop (Münzen): kurzer Run (~20 Münzen); Armbrust am teuersten. */
export const WEAPON_DAGGER_COST = 4;

export const WEAPON_SPEAR_COST = 6;

export const WEAPON_CROSSBOW_COST = 10;

/** Dolch: schnelleres Schwert. */
export const SWORD_COOLDOWN_DAGGER_MS = 280;

/** Speer: größere Reichweite (Hit-Mitte). */
export const SWORD_HIT_DISTANCE_SPEAR_PIXELS = 58;

/** Armbrust: mehr Pfeilschaden (Faktor). */
export const CROSSBOW_ARROW_DAMAGE_FACTOR = 1.35;

/**
 * Knockback entlang der Flugbahn bei Spieler-Pfeiltreffer (leichter als Armbrust).
 */
export const BOW_ARROW_HIT_KNOCKBACK_SPEED = 230;

/** Stärkerer Rückstoß für Armbrust-Bolzen. */
export const CROSSBOW_ARROW_HIT_KNOCKBACK_SPEED = 440;

/**
 * Arena-Endboss: Phasen-Timer laufen schneller ab → häufiger Angriffe (1 = normal).
 */
export const ARENA_BOSS_TIMER_SPEED_MULTIPLIER = 1.62;

/** Raum-Raster pro Level (Binding-of-Isaac-Stil). */
export const DUNGEON_GRID_SIZE = 5;

/** Mindestanzahl besetzter Kacheln beim zufälligen Raum-Walk (inkl. Start). */
export const FLOOR_RANDOM_WALK_MIN_STEPS = 7;

/** Maximal-Schritte für den Raum-Walk. */
export const FLOOR_RANDOM_WALK_MAX_STEPS = 12;

/**
 * Ungefährer Radius um den Raum-Mittelpunkt, in dem Boden-Kacheln gezeichnet werden.
 * Muss groß genug sein, damit beim Pinch-Zoomen kein Rand sichtbar wird.
 */
export const FLOOR_TILED_DRAW_HALF_SPAN_PIXELS = 4200;


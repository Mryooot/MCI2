/**
 * Einstieg: Canvas einrichten, Bilder laden, Spiel starten, Touch anbinden.
 */

import { initAudioContext, startMusicLoopIfAvailable } from "./audio";
import { loadAllGameImages } from "./assetManager";
import {
  WEAPON_CROSSBOW_COST,
  WEAPON_DAGGER_COST,
  WEAPON_SPEAR_COST,
} from "./constants";
import {
  buyShopWeapon,
  closeShopAndContinueRun,
  createGameRuntime,
  drawDungeonMiniMap,
  drawGameRuntime,
  handleBrowserKeyDown,
  handleBrowserKeyUp,
  handleCanvasMouseDownForDesktop,
  handleCanvasMouseMoveForDesktop,
  handleCanvasMouseUpForDesktop,
  handleCanvasTouchEnd,
  handleCanvasTouchMove,
  handleCanvasTouchStart,
  pickShopCard,
  resetDesktopInputState,
  resizeGameRuntime,
  updateGameRuntime,
  type GameRuntime,
} from "./game";
import type { ShopWeaponBuyResult } from "./types";

let gameRuntime: GameRuntime | null = null;
let shopCardsOverlayWasShown: boolean = false;
let shopWeaponsOverlayWasShown: boolean = false;
let audioBootstrapped: boolean = false;
let dungeonMapOpen: boolean = false;
let mapPinchScale: number = 1;
let mapPinchLastDistance: number | null = null;

/**
 * Wandelt Browser-Touch-Koordinaten in Canvas-interne Pixel um.
 * @param clientX clientX vom Touch
 * @param clientY clientY vom Touch
 * @param canvas Das Spielfeld-Canvas
 */
function convertClientPointToCanvasPoint(
  clientX: number,
  clientY: number,
  canvas: HTMLCanvasElement,
): { x: number; y: number } {
  const rectangle: DOMRect = canvas.getBoundingClientRect();
  const scaleX: number = canvas.width / rectangle.width;
  const scaleY: number = canvas.height / rectangle.height;
  const canvasX: number = (clientX - rectangle.left) * scaleX;
  const canvasY: number = (clientY - rectangle.top) * scaleY;
  return { x: canvasX, y: canvasY };
}

/**
 * Baut eine Liste aller aktiven Touches in Canvas-Koordinaten.
 * @param touchList Die Touch-Liste aus dem Event
 * @param canvas Das Canvas
 */
function mapTouchListToCanvasCoordinates(
  touchList: TouchList,
  canvas: HTMLCanvasElement,
): Array<{ identifier: number; x: number; y: number }> {
  const result: Array<{ identifier: number; x: number; y: number }> = [];
  let index: number = 0;
  for (index = 0; index < touchList.length; index = index + 1) {
    const touch: Touch = touchList[index];
    const point = convertClientPointToCanvasPoint(touch.clientX, touch.clientY, canvas);
    result.push({ identifier: touch.identifier, x: point.x, y: point.y });
  }
  return result;
}

function clampDungeonMapScale(value: number): number {
  if (value < 0.45) {
    return 0.45;
  }
  if (value > 4.5) {
    return 4.5;
  }
  return value;
}

function resizeDungeonMapCanvasToWindow(): void {
  const mapCanvas: HTMLCanvasElement | null = document.getElementById("dungeonMapCanvas") as HTMLCanvasElement | null;
  if (mapCanvas === null) {
    return;
  }
  mapCanvas.width = window.innerWidth;
  mapCanvas.height = window.innerHeight;
}

function drawDungeonMapFrame(): void {
  const mapCanvas: HTMLCanvasElement | null = document.getElementById("dungeonMapCanvas") as HTMLCanvasElement | null;
  if (mapCanvas === null || gameRuntime === null) {
    return;
  }
  const ctx: CanvasRenderingContext2D | null = mapCanvas.getContext("2d");
  if (ctx === null) {
    return;
  }
  drawDungeonMiniMap(gameRuntime, ctx, mapCanvas.width, mapCanvas.height, mapPinchScale);
}

function openDungeonMap(): void {
  dungeonMapOpen = true;
  mapPinchScale = 1;
  mapPinchLastDistance = null;
  const overlay: HTMLElement | null = document.getElementById("dungeonMapOverlay");
  if (overlay !== null) {
    overlay.classList.add("isVisible");
    overlay.setAttribute("aria-hidden", "false");
  }
  resizeDungeonMapCanvasToWindow();
  drawDungeonMapFrame();
}

function closeDungeonMap(): void {
  dungeonMapOpen = false;
  mapPinchLastDistance = null;
  const overlay: HTMLElement | null = document.getElementById("dungeonMapOverlay");
  if (overlay !== null) {
    overlay.classList.remove("isVisible");
    overlay.setAttribute("aria-hidden", "true");
  }
}

function syncDungeonMapOpenButton(): void {
  const btn: HTMLElement | null = document.getElementById("dungeonMapOpenButton");
  if (btn === null) {
    return;
  }
  const ok: boolean =
    gameRuntime !== null && gameRuntime.gamePhase === "playing" && !dungeonMapOpen;
  btn.style.visibility = ok ? "visible" : "hidden";
}

function touchDistanceOnCanvas(canvas: HTMLCanvasElement, touches: TouchList): number | null {
  if (touches.length < 2) {
    return null;
  }
  const rect: DOMRect = canvas.getBoundingClientRect();
  const scaleX: number = canvas.width / rect.width;
  const scaleY: number = canvas.height / rect.height;
  const a: Touch = touches[0];
  const b: Touch = touches[1];
  const x0: number = (a.clientX - rect.left) * scaleX;
  const y0: number = (a.clientY - rect.top) * scaleY;
  const x1: number = (b.clientX - rect.left) * scaleX;
  const y1: number = (b.clientY - rect.top) * scaleY;
  return Math.hypot(x1 - x0, y1 - y0);
}

function registerDungeonMapUi(): void {
  const openBtn: HTMLElement | null = document.getElementById("dungeonMapOpenButton");
  const closeBtn: HTMLElement | null = document.getElementById("dungeonMapCloseButton");
  const mapCanvas: HTMLCanvasElement | null = document.getElementById("dungeonMapCanvas") as HTMLCanvasElement | null;
  if (openBtn !== null) {
    openBtn.addEventListener("click", (): void => {
      openDungeonMap();
    });
  }
  if (closeBtn !== null) {
    closeBtn.addEventListener("click", (): void => {
      closeDungeonMap();
    });
  }
  if (mapCanvas === null) {
    return;
  }
  mapCanvas.addEventListener(
    "touchstart",
    (event: TouchEvent): void => {
      if (!dungeonMapOpen) {
        return;
      }
      if (event.touches.length === 2) {
        mapPinchLastDistance = touchDistanceOnCanvas(mapCanvas, event.touches);
      }
    },
    { passive: true },
  );
  mapCanvas.addEventListener(
    "touchmove",
    (event: TouchEvent): void => {
      if (!dungeonMapOpen) {
        return;
      }
      if (event.touches.length >= 2) {
        event.preventDefault();
        const dist: number | null = touchDistanceOnCanvas(mapCanvas, event.touches);
        if (dist !== null && mapPinchLastDistance !== null && mapPinchLastDistance > 0.001) {
          const ratio: number = dist / mapPinchLastDistance;
          mapPinchScale = clampDungeonMapScale(mapPinchScale * ratio);
          mapPinchLastDistance = dist;
          drawDungeonMapFrame();
        } else if (dist !== null) {
          mapPinchLastDistance = dist;
        }
      }
    },
    { passive: false },
  );
  mapCanvas.addEventListener(
    "touchend",
    (event: TouchEvent): void => {
      if (!dungeonMapOpen) {
        return;
      }
      if (event.touches.length < 2) {
        mapPinchLastDistance = null;
      }
    },
    { passive: true },
  );
  mapCanvas.addEventListener(
    "touchcancel",
    (): void => {
      mapPinchLastDistance = null;
    },
    { passive: true },
  );
  mapCanvas.addEventListener(
    "wheel",
    (event: WheelEvent): void => {
      if (!dungeonMapOpen) {
        return;
      }
      event.preventDefault();
      const factor: number = event.deltaY < 0 ? 1.06 : 0.94;
      mapPinchScale = clampDungeonMapScale(mapPinchScale * factor);
      drawDungeonMapFrame();
    },
    { passive: false },
  );
}

/**
 * Passt die Canvas-Auflösung an die Fenstergröße an.
 * @param canvas Das Canvas-Element
 */
function resizeCanvasToWindow(canvas: HTMLCanvasElement): void {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (gameRuntime !== null) {
    resizeGameRuntime(gameRuntime, canvas.width, canvas.height);
  }
  if (dungeonMapOpen) {
    resizeDungeonMapCanvasToWindow();
    drawDungeonMapFrame();
  }
  console.log("Fenster-Resize: Canvas auf", canvas.width, "x", canvas.height, "gesetzt.");
}

function showShopCardsOverlay(): void {
  const overlay: HTMLElement | null = document.getElementById("shopCardsOverlay");
  if (overlay === null) {
    return;
  }
  overlay.classList.add("isVisible");
  overlay.setAttribute("aria-hidden", "false");
}

function hideShopCardsOverlay(): void {
  const overlay: HTMLElement | null = document.getElementById("shopCardsOverlay");
  if (overlay === null) {
    return;
  }
  overlay.classList.remove("isVisible");
  overlay.setAttribute("aria-hidden", "true");
}

function showShopWeaponsOverlay(): void {
  const overlay: HTMLElement | null = document.getElementById("shopWeaponsOverlay");
  if (overlay === null) {
    return;
  }
  overlay.classList.add("isVisible");
  overlay.setAttribute("aria-hidden", "false");
}

function hideShopWeaponsOverlay(): void {
  const overlay: HTMLElement | null = document.getElementById("shopWeaponsOverlay");
  if (overlay === null) {
    return;
  }
  overlay.classList.remove("isVisible");
  overlay.setAttribute("aria-hidden", "true");
}

function clearShopWeaponsFeedback(): void {
  const el: HTMLElement | null = document.getElementById("shopWeaponsFeedback");
  if (el === null) {
    return;
  }
  el.textContent = "";
  el.classList.remove("isOk", "isErr");
}

function setShopWeaponsFeedback(result: ShopWeaponBuyResult): void {
  const el: HTMLElement | null = document.getElementById("shopWeaponsFeedback");
  if (el === null) {
    return;
  }
  el.classList.remove("isOk", "isErr");
  if (result === "wrong_phase") {
    return;
  }
  if (result === "purchased") {
    el.textContent = "Gekauft.";
    el.classList.add("isOk");
    return;
  }
  if (result === "already_owned") {
    el.textContent = "Hast du schon.";
    el.classList.add("isErr");
    return;
  }
  if (result === "not_enough_coins") {
    el.textContent = "Zu wenig Münzen.";
    el.classList.add("isErr");
  }
}

function syncShopWeaponButtons(): void {
  if (gameRuntime === null) {
    return;
  }
  const coins: number = gameRuntime.playerCoinCount;
  const setWeapon: (id: string, shortLabel: string, cost: number, owned: boolean) => void = (
    id: string,
    shortLabel: string,
    cost: number,
    owned: boolean,
  ): void => {
    const btn: HTMLButtonElement | null = document.getElementById(id) as HTMLButtonElement | null;
    if (btn === null) {
      return;
    }
    if (owned) {
      btn.textContent = shortLabel + " (besessen)";
      btn.disabled = true;
    } else {
      btn.textContent = shortLabel + " · " + String(cost) + " Münzen";
      btn.disabled = coins < cost;
    }
  };
  setWeapon("shopWeaponDagger", "Dolch", WEAPON_DAGGER_COST, gameRuntime.playerHasDaggerWeapon);
  setWeapon("shopWeaponSpear", "Speer", WEAPON_SPEAR_COST, gameRuntime.playerHasSpearWeapon);
  setWeapon(
    "shopWeaponCrossbow",
    "Armbrust",
    WEAPON_CROSSBOW_COST,
    gameRuntime.playerHasCrossbowWeapon,
  );
}

function syncGameEndOverlay(): void {
  const overlay: HTMLElement | null = document.getElementById("gameEndOverlay");
  if (overlay === null || gameRuntime === null) {
    return;
  }
  const phase = gameRuntime.gamePhase;
  if (phase === "gameOver" || phase === "youWin") {
    overlay.classList.add("isVisible");
    overlay.setAttribute("aria-hidden", "false");
    const titleEl: HTMLElement | null = document.getElementById("gameEndTitle");
    const subEl: HTMLElement | null = document.getElementById("gameEndSubtitle");
    if (phase === "youWin") {
      if (titleEl !== null) {
        titleEl.textContent = "Run geschafft";
      }
      if (subEl !== null) {
        subEl.textContent = "Boss besiegt.";
      }
    } else {
      if (titleEl !== null) {
        titleEl.textContent = "Runde vorbei";
      }
      if (subEl !== null) {
        subEl.textContent = "Du bist gefallen.";
      }
    }
  } else {
    overlay.classList.remove("isVisible");
    overlay.setAttribute("aria-hidden", "true");
  }
}

function syncShopCardButtonLabels(): void {
  if (gameRuntime === null) {
    return;
  }
  const labels: string[] = ["Karte A", "Karte B", "Karte C"];
  let i: number = 0;
  for (i = 0; i < 3; i = i + 1) {
    const btn: HTMLElement | null = document.getElementById("shopCard" + String(i));
    if (btn === null) {
      continue;
    }
    const id = gameRuntime.shopCardOptions[i];
    let name: string = labels[i];
    if (id === "maxHp") {
      name = "Max-Leben +22";
    } else if (id === "moveSpeed") {
      name = "Tempo +12 %";
    } else if (id === "attackDamage") {
      name = "Schaden +15 %";
    } else if (id === "coinBonus") {
      name = "+10 Münzen";
    }
    btn.textContent = name;
  }
}

/**
 * requestAnimationFrame-Schleife.
 * @param timestampMs Zeitstempel
 */
function gameAnimationFrameLoop(timestampMs: number): void {
  const canvas: HTMLCanvasElement | null = document.getElementById("gameCanvas") as HTMLCanvasElement | null;
  if (canvas === null || gameRuntime === null) {
    return;
  }
  const context: CanvasRenderingContext2D | null = canvas.getContext("2d");
  if (context === null) {
    return;
  }

  syncDungeonMapOpenButton();

  if (dungeonMapOpen && gameRuntime.gamePhase !== "playing") {
    closeDungeonMap();
  }

  if (!dungeonMapOpen) {
    updateGameRuntime(gameRuntime, timestampMs);
  }

  if (gameRuntime.gamePhase === "shopCards" && !shopCardsOverlayWasShown) {
    syncShopCardButtonLabels();
    showShopCardsOverlay();
    hideShopWeaponsOverlay();
    shopCardsOverlayWasShown = true;
    shopWeaponsOverlayWasShown = false;
  }
  if (gameRuntime.gamePhase === "shopWeapons" && !shopWeaponsOverlayWasShown) {
    hideShopCardsOverlay();
    showShopWeaponsOverlay();
    shopWeaponsOverlayWasShown = true;
    shopCardsOverlayWasShown = false;
    clearShopWeaponsFeedback();
    syncShopWeaponButtons();
  }
  if (gameRuntime.gamePhase === "shopWeapons") {
    syncShopWeaponButtons();
  }
  if (gameRuntime.gamePhase === "playing") {
    if (shopCardsOverlayWasShown) {
      hideShopCardsOverlay();
      shopCardsOverlayWasShown = false;
    }
    if (shopWeaponsOverlayWasShown) {
      hideShopWeaponsOverlay();
      shopWeaponsOverlayWasShown = false;
      clearShopWeaponsFeedback();
    }
  }

  syncGameEndOverlay();

  drawGameRuntime(gameRuntime, context);
  if (dungeonMapOpen) {
    drawDungeonMapFrame();
  }
  window.requestAnimationFrame(gameAnimationFrameLoop);
}

/**
 * Startet die Schleife nach erfolgreichem Laden.
 * @param canvas Das Canvas
 */
async function bootstrapGame(canvas: HTMLCanvasElement): Promise<void> {
  try {
    const images = await loadAllGameImages();
    resizeCanvasToWindow(canvas);
    gameRuntime = createGameRuntime(images, canvas.width, canvas.height);
    window.requestAnimationFrame(gameAnimationFrameLoop);
    console.log("Spiel gestartet (Game-Loop läuft).");
  } catch (error) {
    console.log("Fehler beim Starten:", error);
  }
}

/**
 * Registriert Maus- und Tastatur-Steuerung für den Desktop.
 * @param canvas Das Spielfeld-Canvas
 */
function registerDesktopControls(canvas: HTMLCanvasElement): void {
  window.addEventListener(
    "keydown",
    (browserEvent: KeyboardEvent): void => {
      if (gameRuntime === null) {
        return;
      }
      handleBrowserKeyDown(gameRuntime, browserEvent);
    },
    true,
  );

  window.addEventListener(
    "keyup",
    (browserEvent: KeyboardEvent): void => {
      if (gameRuntime === null) {
        return;
      }
      handleBrowserKeyUp(gameRuntime, browserEvent);
    },
    true,
  );

  window.addEventListener("blur", (): void => {
    if (gameRuntime === null) {
      return;
    }
    resetDesktopInputState(gameRuntime);
  });

  canvas.addEventListener("contextmenu", (browserEvent: MouseEvent): void => {
    browserEvent.preventDefault();
  });

  canvas.addEventListener("mousedown", (browserEvent: MouseEvent): void => {
    if (gameRuntime === null) {
      return;
    }
    const point = convertClientPointToCanvasPoint(browserEvent.clientX, browserEvent.clientY, canvas);
    handleCanvasMouseDownForDesktop(gameRuntime, point.x, point.y, browserEvent.button);
    canvas.focus();
  });

  window.addEventListener("mousemove", (browserEvent: MouseEvent): void => {
    if (gameRuntime === null) {
      return;
    }
    if (!gameRuntime.isMouseJoystickActive && !gameRuntime.isMouseAttackJoystickActive) {
      return;
    }
    const point = convertClientPointToCanvasPoint(browserEvent.clientX, browserEvent.clientY, canvas);
    handleCanvasMouseMoveForDesktop(gameRuntime, point.x, point.y);
  });

  window.addEventListener("mouseup", (): void => {
    if (gameRuntime === null) {
      return;
    }
    handleCanvasMouseUpForDesktop(gameRuntime);
  });
}

/**
 * Registriert alle Touch-Events auf dem Canvas.
 * @param canvas Das Canvas
 */
function registerCanvasTouchHandlers(canvas: HTMLCanvasElement): void {
  canvas.addEventListener(
    "touchstart",
    (event: TouchEvent): void => {
      event.preventDefault();
      if (gameRuntime === null) {
        return;
      }
      const allTouches: Array<{ identifier: number; x: number; y: number }> = mapTouchListToCanvasCoordinates(
        event.touches,
        canvas,
      );
      if (allTouches.length >= 2) {
        const first: { identifier: number; x: number; y: number } = allTouches[0];
        handleCanvasTouchStart(gameRuntime, first.identifier, first.x, first.y, allTouches);
        return;
      }
      let index: number = 0;
      for (index = 0; index < event.changedTouches.length; index = index + 1) {
        const touch: Touch = event.changedTouches[index];
        const point = convertClientPointToCanvasPoint(touch.clientX, touch.clientY, canvas);
        handleCanvasTouchStart(gameRuntime, touch.identifier, point.x, point.y, allTouches);
      }
    },
    { passive: false },
  );

  canvas.addEventListener(
    "touchmove",
    (event: TouchEvent): void => {
      event.preventDefault();
      if (gameRuntime === null) {
        return;
      }
      const allTouches: Array<{ identifier: number; x: number; y: number }> = mapTouchListToCanvasCoordinates(
        event.touches,
        canvas,
      );
      if (allTouches.length >= 2) {
        const first: { identifier: number; x: number; y: number } = allTouches[0];
        handleCanvasTouchMove(gameRuntime, first.identifier, first.x, first.y, allTouches);
        return;
      }
      let index: number = 0;
      for (index = 0; index < event.changedTouches.length; index = index + 1) {
        const touch: Touch = event.changedTouches[index];
        const point = convertClientPointToCanvasPoint(touch.clientX, touch.clientY, canvas);
        handleCanvasTouchMove(gameRuntime, touch.identifier, point.x, point.y, allTouches);
      }
    },
    { passive: false },
  );

  canvas.addEventListener(
    "touchend",
    (event: TouchEvent): void => {
      event.preventDefault();
      if (gameRuntime === null) {
        return;
      }
      const remainingCount: number = event.touches.length;
      let index: number = 0;
      for (index = 0; index < event.changedTouches.length; index = index + 1) {
        const touch: Touch = event.changedTouches[index];
        handleCanvasTouchEnd(gameRuntime, touch.identifier, remainingCount);
      }
    },
    { passive: false },
  );

  canvas.addEventListener(
    "touchcancel",
    (event: TouchEvent): void => {
      event.preventDefault();
      if (gameRuntime === null) {
        return;
      }
      const remainingCount: number = event.touches.length;
      let index: number = 0;
      for (index = 0; index < event.changedTouches.length; index = index + 1) {
        const touch: Touch = event.changedTouches[index];
        handleCanvasTouchEnd(gameRuntime, touch.identifier, remainingCount);
      }
    },
    { passive: false },
  );
}

function ensureAudioFromUserGesture(): void {
  if (audioBootstrapped) {
    return;
  }
  audioBootstrapped = true;
  initAudioContext();
  void startMusicLoopIfAvailable();
}

function registerShopDom(): void {
  let i: number = 0;
  for (i = 0; i < 3; i = i + 1) {
    const btn: HTMLElement | null = document.getElementById("shopCard" + String(i));
    if (btn === null) {
      continue;
    }
    const slot: number = i;
    btn.addEventListener("click", (): void => {
      if (gameRuntime !== null) {
        pickShopCard(gameRuntime, slot);
      }
    });
  }
  const daggerBtn: HTMLElement | null = document.getElementById("shopWeaponDagger");
  const spearBtn: HTMLElement | null = document.getElementById("shopWeaponSpear");
  const crossbowBtn: HTMLElement | null = document.getElementById("shopWeaponCrossbow");
  const continueBtn: HTMLElement | null = document.getElementById("shopContinueButton");
  if (daggerBtn !== null) {
    daggerBtn.addEventListener("click", (): void => {
      if (gameRuntime !== null) {
        const r: ShopWeaponBuyResult = buyShopWeapon(gameRuntime, "dagger");
        setShopWeaponsFeedback(r);
        syncShopWeaponButtons();
      }
    });
  }
  if (spearBtn !== null) {
    spearBtn.addEventListener("click", (): void => {
      if (gameRuntime !== null) {
        const r: ShopWeaponBuyResult = buyShopWeapon(gameRuntime, "spear");
        setShopWeaponsFeedback(r);
        syncShopWeaponButtons();
      }
    });
  }
  if (crossbowBtn !== null) {
    crossbowBtn.addEventListener("click", (): void => {
      if (gameRuntime !== null) {
        const r: ShopWeaponBuyResult = buyShopWeapon(gameRuntime, "crossbow");
        setShopWeaponsFeedback(r);
        syncShopWeaponButtons();
      }
    });
  }
  if (continueBtn !== null) {
    continueBtn.addEventListener("click", (): void => {
      if (gameRuntime !== null) {
        closeShopAndContinueRun(gameRuntime);
      }
    });
  }
  const restartBtn: HTMLElement | null = document.getElementById("gameRestartButton");
  if (restartBtn !== null) {
    restartBtn.addEventListener("click", (): void => {
      window.location.reload();
    });
  }
}

window.addEventListener("load", (): void => {
  const canvas: HTMLCanvasElement | null = document.getElementById("gameCanvas") as HTMLCanvasElement | null;
  if (canvas === null) {
    console.log("Canvas-Element #gameCanvas wurde nicht gefunden.");
    return;
  }
  registerCanvasTouchHandlers(canvas);
  registerDesktopControls(canvas);
  registerShopDom();
  registerDungeonMapUi();
  canvas.addEventListener(
    "pointerdown",
    (): void => {
      ensureAudioFromUserGesture();
    },
    { once: true },
  );
  window.addEventListener("resize", (): void => {
    resizeCanvasToWindow(canvas);
  });
  void bootstrapGame(canvas);
});

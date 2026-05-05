# MVP 1: Fundament (Engine, Rendering & Bewegung)

## Ziel
Ein funktionsfähiges Grundgerüst mit HTML Canvas, TypeScript (oder Vanilla JS) und einer Game-Loop. Der Spieler kann sich per Touch-Joystick in einem Raum bewegen und rotieren. Assets werden über einen Preloader geladen.

## Anforderungen

1. **Technologie & Setup**:
   - `index.html` mit einem bildschirmfüllenden `<canvas>`.
   - Setup für TypeScript (oder ES6 JavaScript, je nach Präferenz).

2. **AssetManager**:
   - Asynchrones Vorabladen von Bildern (z. B. über `Promise.all` und `new Image()`).
   - Erst wenn alle Bilder (Spieler, Boden, Joystick-UI) geladen sind, startet die `requestAnimationFrame` Game-Loop.

3. **Rendering**:
   - Hintergrundkacheln (Boden) wiederholend mit `ctx.createPattern()` über das gesamte Canvas zeichnen.
   - Spieler-Sprite wird in der Mitte des Bildschirms gerendert.

4. **Spieler & Bewegung (Touch-Steuerung)**:
   - Implementierung eines virtuellen Joysticks (unten links).
   - 1-Finger Drag (`touchstart`, `touchmove`, `touchend`) auf der linken Bildschirmhälfte steuert den Joystick.
   - Spieler bewegt sich basierend auf dem Joystick-Delta.
   - **Wichtig**: Spieler-Sprite rotiert in Bewegungsrichtung (Nutzung von `ctx.translate`, `ctx.rotate`, und dann zentriertes `ctx.drawImage` mit `-width/2, -height/2`).
   - Kollision mit den Wänden des Canvas (Spieler darf den Bildschirmrand nicht überschreiten).

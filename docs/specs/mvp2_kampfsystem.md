# MVP 2: Kampfsystem (Action & Gegner)

## Ziel
Der Spieler kann angreifen (Tap-Geste) und es gibt feindliche Entities, die den Spieler verfolgen und Schaden zufügen können.

## Anforderungen

1. **Angriff (Schwert)**:
   - "Tap"-Geste auf der rechten Bildschirmhälfte (bzw. auf dem roten Angriffs-Button rechts unten) löst einen Angriff aus.
   - Der Angriff erfolgt in die aktuelle Blickrichtung des Spielers.
   - Kurze visuelle Indikation (z. B. ein Schwert-Arc, Hitbox-Rechteck oder temporäres Effekt-Sprite), um den Angriffssweep sichtbar zu machen.

2. **Gegner (Z.B. Slimes)**:
   - Gegner spawnen in zufälligen Abständen / Positionen im Raum (jedoch nicht direkt auf dem Spieler).
   - Einfache KI: Sie berechnen den Vektor zum Spieler und bewegen sich stetig auf die Koordinaten des Spielers zu.
   - Gegner-Sprites werden beim Zeichnen idealerweise ebenfalls in ihre Laufrichtung rotiert.

3. **Kollision & Lebenspunkte**:
   - Schwert-Hitbox überschneidet sich mit Gegner -> Gegner verliert HP oder stirbt sofort.
   - Gegner-Hitbox überschneidet sich mit Spieler -> Spieler verliert HP.
   - Cooldown/Invincibility Frames nach einem Treffer für den Spieler hinzufügen (damit er nicht in 1 Frame stirbt).

4. **UI**: 
   - Lebensbalken (HP Bar) oben links auf das Canvas zeichnen (z. B. 120px breit, füllt sich anteilig grün/rot).
   - Wenn Spieler HP = 0 -> Game Over Zustand. Render-Loop stoppt oder zeigt einen Game Over Overlay-Text.

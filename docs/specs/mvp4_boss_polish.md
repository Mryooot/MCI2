# MVP 4: Boss, Upgrades & Polish

## Ziel
Das vollständige Spiel-Loop-Erlebnis mit einem finalen Bosskampf, einem Meta-Upgrade-System zur Belohnung und der Zwei-Finger-Zoom-Geste.

## Anforderungen

1. **Der Bossfight**:
   - In Level 5 spawnt ein Boss-Gegner.
   - Visuell: Größeres Sprite (oder herunterskaliert via Code), deutlich mehr HP.
   - Eigene einfache Mechanik: Ist evtl. etwas langsamer, hält aber viele Treffer aus, oder spawnt kleine Diener.

2. **Upgrades nach dem Boss**:
   - Besiegt man den Boss (oder als generelle Mechanik am Ende eines Raums), droppt ein Upgrade-Item (z. B. ein glänzender Stern in der Raummitte).
   - Sammelt der Spieler das Stern-Item auf, pausiert das Spiel.
   - Ein Upgrade-Menü öffnet sich. (Kann als DOM/HTML-Overlay über dem Canvas gelöst werden für einfaches CSS-Styling).
   - Spieler wählt eine von drei Verbesserungen per Touch: 
     1. Leben auffüllen / Max HP erhöhen
     2. Movement Speed (Spieler bewegt sich schneller)
     3. Attack Damage (Gegner sterben mit weniger Treffern)
   - Nach der Auswahl geht es in Level 6 (oder ins Endlos-Spiel / You Win Screen).

3. **Pinch-to-Zoom (2-Finger Interaktion)**:
   - Implementierung von Multi-Touch Events im Canvas (`e.touches`). Tracking von Touch-IDs.
   - 2-Finger Pinch Geste erkennen:
     - Distanz zwischen den beiden Fingern (Touch-Punkten) berechnen via `Math.hypot(dx, dy)`.
     - Ändert sich die Distanz, wird das Canvas skaliert.
     - Finger auseinanderziehen = hereinzoomen.
     - Finger zusammenziehen = herauszoomen.
   - Das Rendering muss dafür den Camera-View anpassen (z. B. per `ctx.scale` und Anpassen des Ursprungs, damit der Spieler im Fokus bleibt).

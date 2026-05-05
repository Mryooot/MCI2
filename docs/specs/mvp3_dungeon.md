# MVP 3: Der Dungeon Loop (Level & Fortschritt)

## Ziel
Das Spiel wird zu einem echten Crawler mit mehreren Leveln. Der Raumabschluss öffnet Türen, und neue Mechaniken (Bogen) werden freigeschaltet.

## Anforderungen

1. **Dungeon-Generierung (The Binding of Isaac Style)**:
   - Ein Level besteht aus mehreren separaten Räumen (z. B. auf einem 5x5 Raum-Grid).
   - Der Bildschirm zeigt immer nur **exakt einen Raum** (keine scrollende Kamera). Die Wände sind exakt am Bildschirmrand.
   - Jeder Raum hat an den Bildschirmrändern Wände und (falls ein Nebenraum auf dem Grid existiert) Türen an den Wänden (Oben, Unten, Links oder Rechts).
   - Zustand: Die Türen sind geschlossen, solange noch Gegner im aktuellen Raum leben.
   - Sind alle Gegner besiegt, öffnen sich die Türen.
   - Läuft der Spieler durch eine Tür, wechselt das Spiel sofort zum benachbarten Raum. Der Spieler wird an der gegenüberliegenden Tür des neuen Raums platziert.
   - Ein spezieller Raum am Ende des Grids enthält die Tür zum nächsten Level (Boss-Raum).

2. **Level-Progression**:
   - Level-Anzeige (UI oben rechts) einbauen (Text: "Level X").
   - Level 1 bis 4 implementieren.
   - Schwierigkeits-Skalierung: Mit jedem Level spawnen mehr Gegner gleichzeitig, sie bekommen mehr HP und bewegen sich geringfügig schneller.

3. **Neue Waffe: Bogen (Ab Level 3)**:
   - Wenn der Spieler Level 3 erreicht, ändert sich die Waffe vom Schwert zum Bogen.
   - Der Tap-Angriff (rechts) löst nun ein Projektil (Pfeil) aus, das mit konstanter Geschwindigkeit in die Blickrichtung zum Zeitpunkt des Taps fliegt.
   - **Kollision für Pfeile**: 
     - Pfeil trifft Gegner -> Gegner nimmt Schaden, Pfeil verschwindet. 
     - Pfeil trifft Wand -> Pfeil verschwindet.

# Coding Guidelines für Cursor (MCI2 Touchspiel)

Diese Datei enthält die strikten Richtlinien zur Code-Generierung. **Cursor MUSS sich bei jedem Prompt an diese Regeln halten.**

## 1. KISS-Prinzip (Absolute Einfachheit geht über Optimierung)
Das oberste Ziel dieses Codes ist die **Lern- und Lesbarkeit**. Der Code muss so geschrieben sein, dass eine Person ohne TypeScript- oder JavaScript-Vorkenntnisse die Logik sofort versteht.
* **Explizit vor Implizit:** Keine "cleveren" One-Liner. 
* **Keine komplexen Funktionen:** Vermeide verschachtelte `reduce()`, `map()` oder `filter()` Ketten, wenn eine einfache, klassische `for`-Schleife leichter zu lesen ist.
* **Keine ternären Operatoren:** Schreibe immer echte `if / else` Blöcke statt `bedingung ? wahr : falsch;`.
* **Verzicht auf "Über-Architektur":** Keine komplexen Design Patterns (wie Abstract Factories oder Dependency Injection Container). Wir wollen direkte, leicht nachvollziehbare Logik.
* **Performance ist zweitrangig:** Schreib den Code so, dass er von einem Anfänger gelesen werden kann, selbst wenn das bedeutet, dass eine Variable einmal zu oft deklariert oder eine Schleife zweimal durchlaufen wird.

## 2. Namenskonventionen (Verständlich und Beschreibend)
Namen müssen genau beschreiben, was ein Wert ist oder was eine Funktion tut. Abkürzungen sind verboten.
* **Variablen & Funktionen (camelCase):** `playerHealth`, `calculateDistanceToEnemy()`, `drawBackground()`. Verboten: `hp`, `calcDist()`, `drawBg()`.
* **Klassen (PascalCase):** `AssetManager`, `Player`, `Enemy`.
* **Konstanten (UPPER_SNAKE_CASE):** Globale Werte, die sich nicht ändern, werden großgeschrieben: `MAX_PLAYER_HEALTH`, `CANVAS_WIDTH`.
* **Booleans (Wahrheitswerte):** Müssen immer als Frage oder Zustand formuliert sein: `isGameOver`, `hasBowEquipped`, `canAttack`.

## 3. Kommentierungs-Konventionen (Detaillierte Erklärungen)
Der Code muss sich lesen wie ein interaktives Tutorial.
* **Variablen erklären:** Bei der Deklaration von wichtigen Variablen muss danebenstehen, wofür sie da ist.
  ```typescript
  let playerX = 100; // Die aktuelle X-Koordinate (horizontale Position) des Spielers
  ```
* **JSDoc für Funktionen:** Jede Funktion muss einen Kommentar-Block darüber haben, der simpel erklärt, was reingeht und was rauskommt.
  ```typescript
  /**
   * Berechnet den Winkel zwischen dem Spieler und dem Joystick,
   * damit sich der Spieler in die richtige Richtung dreht.
   * @param dx Die Distanz auf der X-Achse
   * @param dy Die Distanz auf der Y-Achse
   * @returns Den Winkel im Bogenmaß (Radiant)
   */
  ```
* **Inline-Erklärungen für Logik:** Jeder logische "Block" in einer Funktion bekommt einen Kommentar, der den nachfolgenden Schritt in normalem Deutsch erklärt.
  ```typescript
  // 1. Zuerst überprüfen wir, ob der Spieler überhaupt noch lebt
  if (playerHealth <= 0) { ... }
  ```

## 4. Struktur & Best Practices für Anfänger
* **Eine Funktion = Ein Job:** Eine Funktion darf immer nur genau eine Sache tun. Die Funktion `drawPlayer()` darf keine HP abziehen, sondern *nur* den Spieler zeichnen.
* **Magische Zahlen vermeiden:** Keine zufälligen Zahlen im Code herumfliegen lassen. Statt `if (score > 100)` schreibe `const SCORE_FOR_NEXT_LEVEL = 100; if (score > SCORE_FOR_NEXT_LEVEL)`.
* **Viel Konsolen-Output:** Nutze `console.log()`, um Zustandsänderungen sichtbar zu machen. Das hilft beim Debuggen extrem. (Z.B. `console.log("Spieler hat angegriffen. Gegner HP jetzt:", enemyHealth);`).
* **Typisierung nutzen (TypeScript):** Wenn wir TypeScript nutzen, müssen die Typen immer explizit drangeschrieben werden, damit der Leser direkt weiß, was erwartet wird. Z.B. `function move(speed: number)` anstatt nur `function move(speed)`.

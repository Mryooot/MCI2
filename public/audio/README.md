# Audio-Assets (optional)

Lege hier **eigene, lizenzfreie** Audiodateien ab, z.?B.:

- `theme.ogg` oder `theme.mp3` — Hintergrundmusik (Loop). Wird von `startMusicLoopIfAvailable()` geladen, falls die Datei existiert und dekodierbar ist.

SFX sind aktuell **prozedural** (Web Audio Oszillator) in `src/audio.ts`; du kannst die Funktion später auf `fetch` + `decodeAudioData` erweitern.

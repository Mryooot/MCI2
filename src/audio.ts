/**
 * Web-Audio-Hooks: lazy AudioContext (erst nach Nutzer-Geste), einfache SFX als Oszillator-Blips.
 * Eigene Musik-/SFX-Dateien nach `public/audio/` legen und hier optional per fetch laden.
 */

let audioContext: AudioContext | null = null;
let musicGain: GainNode | null = null;
let musicBufferSource: AudioBufferSourceNode | null = null;
let muted: boolean = false;

export function initAudioContext(): AudioContext | null {
  if (audioContext !== null) {
    return audioContext;
  }
  const AnyWindow: Window & { webkitAudioContext?: typeof AudioContext } = window;
  const Ctor: typeof AudioContext | undefined = window.AudioContext ?? AnyWindow.webkitAudioContext;
  if (Ctor === undefined) {
    return null;
  }
  audioContext = new Ctor();
  return audioContext;
}

export function setMuted(isMuted: boolean): void {
  muted = isMuted;
}

export function playSfx(
  kind: "swing" | "hit" | "hurt" | "coin" | "key" | "door" | "shop" | "boss" | "heal",
): void {
  if (muted) {
    return;
  }
  const ctx: AudioContext | null = initAudioContext();
  if (ctx === null) {
    return;
  }
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
  const osc: OscillatorNode = ctx.createOscillator();
  const gain: GainNode = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  const t0: number = ctx.currentTime;
  let freq: number = 440;
  let dur: number = 0.06;
  let vol: number = 0.08;
  if (kind === "swing") {
    freq = 520;
    dur = 0.05;
    vol = 0.06;
  } else if (kind === "hit") {
    freq = 180;
    dur = 0.07;
    vol = 0.1;
  } else if (kind === "hurt") {
    freq = 95;
    dur = 0.14;
    vol = 0.11;
  } else if (kind === "coin") {
    freq = 880;
    dur = 0.05;
    vol = 0.07;
  } else if (kind === "key") {
    freq = 660;
    dur = 0.08;
    vol = 0.08;
  } else if (kind === "door") {
    freq = 320;
    dur = 0.12;
    vol = 0.09;
  } else if (kind === "shop") {
    freq = 400;
    dur = 0.1;
    vol = 0.07;
  } else if (kind === "boss") {
    freq = 120;
    dur = 0.2;
    vol = 0.12;
  } else if (kind === "heal") {
    freq = 360;
    dur = 0.09;
    vol = 0.06;
  }
  osc.type = kind === "hurt" ? "sawtooth" : "square";
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

/**
 * Startet eine sehr leise Schleife, falls unter `/audio/theme.*` eine Datei existiert ù sonst no-op.
 */
export async function startMusicLoopIfAvailable(): Promise<void> {
  if (muted) {
    return;
  }
  const ctx: AudioContext | null = initAudioContext();
  if (ctx === null) {
    return;
  }
  if (musicBufferSource !== null) {
    return;
  }
  const tryUrls: string[] = ["./audio/theme.ogg", "./audio/theme.mp3"];
  let buf: AudioBuffer | null = null;
  let u: number = 0;
  for (u = 0; u < tryUrls.length; u = u + 1) {
    try {
      const res: Response = await fetch(tryUrls[u]);
      if (!res.ok) {
        continue;
      }
      const arr: ArrayBuffer = await res.arrayBuffer();
      buf = await ctx.decodeAudioData(arr.slice(0));
      break;
    } catch {
      /* Platzhalter fehlt ù ok */
    }
  }
  if (buf === null) {
    return;
  }
  musicGain = ctx.createGain();
  musicGain.gain.value = 0.12;
  const src: AudioBufferSourceNode = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.connect(musicGain);
  musicGain.connect(ctx.destination);
  src.start();
  musicBufferSource = src;
}

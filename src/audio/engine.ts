// Heli mootor: Web Audio kontekst, muusika ja heliefektide kanalid, sätted (salvestatakse brauserisse).
// Kõik helid sünteesitakse brauseris (vt synth.ts): helifaile pole, litsentsiküsimusi pole.
// Brauserid lubavad heli alles pärast esimest puudutust või klahvivajutust: kuni selleni on kõik vaikne.

/** Valjus 0…1 (0 = väljas). Sätete aknas liugur 0–100 %. */
export interface AudioSettings {
  music: number;
  sfx: number;
  /** Patsientide pobin (vt voice.ts). */
  voice: number;
}
export type AudioChannel = keyof AudioSettings;

const KEY = 'perearst-palun.audio';
/** Kanalite valjus vaikimisi liuguri asendis. Muusika on vaikne taust (mängija loeb palju teksti), efektid veidi valjemad. */
export const LEVEL = { music: 0.32, sfx: 0.55, voice: 0.4 };
/** Liuguri vaikimisi asend: 70 %, et heli saaks ka valjemaks keerata (100 % = 1,43 × LEVEL). */
export const DEFAULT_VOLUME = 0.7;
const DEFAULTS: AudioSettings = { music: DEFAULT_VOLUME, sfx: DEFAULT_VOLUME, voice: DEFAULT_VOLUME };

/** Loeb salvestatud sätted. Vanemad versioonid salvestasid sisse/välja (true/false): sees = vaikimisi valjus. */
export function parseSettings(raw: string | null): AudioSettings {
  const out = { ...DEFAULTS };
  try {
    const saved = JSON.parse(raw ?? '{}') as Record<string, unknown>;
    for (const k of Object.keys(DEFAULTS) as AudioChannel[]) {
      const v = saved[k];
      if (v === false) out[k] = 0;
      else if (typeof v === 'number' && Number.isFinite(v)) out[k] = Math.min(1, Math.max(0, v));
    }
  } catch {
    /* rikutud sätted: vaikimisi */
  }
  return out;
}

function loadSettings(): AudioSettings {
  try {
    return parseSettings(localStorage.getItem(KEY));
  } catch {
    return { ...DEFAULTS };
  }
}

let settings: AudioSettings = loadSettings();
const listeners = new Set<(s: AudioSettings) => void>();

export const audioSettings = (): AudioSettings => ({ ...settings });
export const voiceOn = (): boolean => settings.voice > 0;

export function setAudio(patch: Partial<AudioSettings>): void {
  settings = { ...settings, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* privaatrežiim: sätted kehtivad selle seansi lõpuni */
  }
  applyLevels();
  listeners.forEach((f) => f(audioSettings()));
}

/** Kutsutakse iga sätete muutuse peale (ka teisest nupust). Tagastab loobumise. */
export function onAudioChange(f: (s: AudioSettings) => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

export interface Buses {
  ctx: AudioContext;
  music: GainNode;
  sfx: GainNode;
  voice: GainNode;
  /** Muusika vaigistus jutu ajaks (vt `duckMusic`): muusika → duck → väljund. Sätete valjus jääb `music` kanalile. */
  duck: GainNode;
  /** Muusika kaja (pehmendab sünteesitud pille). */
  reverb: GainNode;
}

let buses: Buses | null = null;
/** Muusika valjus selle stseeni jaoks (laua taga vaiksem). */
let sceneLevel = 1;

function applyLevels(): void {
  if (!buses) return;
  const now = buses.ctx.currentTime;
  const gain = (k: AudioChannel) => (LEVEL[k] * settings[k]) / DEFAULT_VOLUME;
  buses.music.gain.setTargetAtTime(gain('music') * sceneLevel, now, 0.3);
  buses.sfx.gain.setTargetAtTime(gain('sfx'), now, 0.05);
  buses.voice.gain.setTargetAtTime(gain('voice'), now, 0.05);
}

/** Kui palju muusika jutu ajal vaikseks jääb (1 = üldse mitte). */
export const DUCK = 0.5;
let duckFrom = 0;
let duckUntil = 0;

/**
 * Muusika vaibub, kui keegi räägib ajal `from`…`until` (AudioContexti ajas), ja tõuseb pärast vaikselt tagasi.
 * Järjest räägitud lausete vahel muusika üles ei hüppa: pikendame sama vaibumist.
 */
export function duckMusic(from: number, until: number): void {
  if (!buses) return;
  const g = buses.duck.gain;
  const now = buses.ctx.currentTime;
  // Uus jutuplokk, kui eelmine lõppes ammu; muidu sama ploki pikendus.
  if (from > duckUntil + 0.6 || duckUntil < now) duckFrom = from;
  duckUntil = Math.max(duckUntil, until);
  g.cancelScheduledValues(now);
  g.setTargetAtTime(DUCK, Math.max(now, duckFrom - 0.05), 0.06);
  g.setTargetAtTime(1, duckUntil, 0.35);
}

/** Jutt katkes: muusika tõuseb kohe tagasi. */
export function releaseMusic(): void {
  if (!buses) return;
  const now = buses.ctx.currentTime;
  duckUntil = 0;
  buses.duck.gain.cancelScheduledValues(now);
  buses.duck.gain.setTargetAtTime(1, now, 0.2);
}

export function setSceneLevel(level: number): void {
  sceneLevel = level;
  applyLevels();
}

/** Kahe sekundi hajuv müra: lihtne kaja ilma helifailita. */
function impulse(ctx: AudioContext, seconds: number): AudioBuffer {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  return buf;
}

function create(): Buses | null {
  const AC = typeof window === 'undefined' ? undefined : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
  if (!AC) return null;
  const ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  comp.connect(ctx.destination);
  const music = ctx.createGain();
  const sfx = ctx.createGain();
  music.gain.value = 0;
  const voice = ctx.createGain();
  sfx.gain.value = 0;
  voice.gain.value = 0;
  const duck = ctx.createGain();
  music.connect(duck);
  duck.connect(comp);
  sfx.connect(comp);
  voice.connect(comp);
  const conv = ctx.createConvolver();
  conv.buffer = impulse(ctx, 2.2);
  const reverb = ctx.createGain();
  reverb.gain.value = 0.28;
  reverb.connect(conv);
  conv.connect(music);
  buses = { ctx, music, sfx, voice, duck, reverb };
  applyLevels();
  return buses;
}

/** Heli kanalid, kui heli on juba lubatud (pärast esimest puudutust). */
export const getBuses = (): Buses | null => (buses && buses.ctx.state === 'running' ? buses : null);

const readyCallbacks: (() => void)[] = [];
/** Kutsub `f` kohe, kui heli töötab (või siis, kui mängija esimest korda puudutab). */
export function whenReady(f: () => void): void {
  if (getBuses()) f();
  else readyCallbacks.push(f);
}

/** Sündmused, mida brauserid (ka iOS Safari) loevad kasutaja tegevuseks: alles nende sees tohib heli käivitada. */
const GESTURES = ['pointerup', 'touchend', 'click', 'keydown'] as const;

/** Paneb kuulama esimest puudutust (iOS lubab heli alles kasutaja tegevuse sees). Kutsu üks kord. */
export function initAudio(): void {
  if (typeof window === 'undefined') return;
  const unlock = () => {
    // iPhone: mängu heli on „taust", mitte „taasesitus": see kõlab koos mängija taskuhäälingu või muusikaga ega peata seda.
    // Hind: hääletu režiim vaigistab ka mängu, nagu telefonimängudes tavaks.
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
    const b = buses ?? create();
    if (!b) return;
    // Vanem iOS: vaikne puhver kasutaja tegevuse sees „avab" heli.
    const src = b.ctx.createBufferSource();
    src.buffer = b.ctx.createBuffer(1, 1, b.ctx.sampleRate);
    src.connect(b.ctx.destination);
    src.start();
    void b.ctx.resume().then(() => {
      if (b.ctx.state !== 'running') return;
      GESTURES.forEach((g) => window.removeEventListener(g, unlock, true));
      readyCallbacks.splice(0).forEach((f) => f());
    });
  };
  GESTURES.forEach((g) => window.addEventListener(g, unlock, true));
  // Taustakaardil vaikus (ja aku säästmine telefonis).
  document.addEventListener('visibilitychange', () => {
    if (!buses) return;
    if (document.hidden) void buses.ctx.suspend();
    else void buses.ctx.resume();
  });
}

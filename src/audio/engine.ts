// Heli mootor: Web Audio kontekst, muusika ja heliefektide kanalid, sätted (salvestatakse brauserisse).
// Kõik helid sünteesitakse brauseris (vt synth.ts): helifaile pole, litsentsiküsimusi pole.
// Brauserid lubavad heli alles pärast esimest puudutust või klahvivajutust: kuni selleni on kõik vaikne.

export interface AudioSettings {
  music: boolean;
  sfx: boolean;
}

const KEY = 'perearst-palun.audio';
/** Muusika on vaikne taust (mängija loeb palju teksti), efektid veidi valjemad. */
export const LEVEL = { music: 0.32, sfx: 0.55 };

function loadSettings(): AudioSettings {
  try {
    return { music: true, sfx: true, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { music: true, sfx: true };
  }
}

let settings: AudioSettings = loadSettings();
const listeners = new Set<(s: AudioSettings) => void>();

export const audioSettings = (): AudioSettings => ({ ...settings });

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
  /** Muusika kaja (pehmendab sünteesitud pille). */
  reverb: GainNode;
}

let buses: Buses | null = null;
/** Muusika valjus selle stseeni jaoks (laua taga vaiksem). */
let sceneLevel = 1;

function applyLevels(): void {
  if (!buses) return;
  const now = buses.ctx.currentTime;
  buses.music.gain.setTargetAtTime(settings.music ? LEVEL.music * sceneLevel : 0, now, 0.3);
  buses.sfx.gain.setTargetAtTime(settings.sfx ? LEVEL.sfx : 0, now, 0.05);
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
  sfx.gain.value = 0;
  music.connect(comp);
  sfx.connect(comp);
  const conv = ctx.createConvolver();
  conv.buffer = impulse(ctx, 2.2);
  const reverb = ctx.createGain();
  reverb.gain.value = 0.28;
  reverb.connect(conv);
  conv.connect(music);
  buses = { ctx, music, sfx, reverb };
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

/** Paneb kuulama esimest puudutust (iOS lubab heli alles kasutaja tegevuse sees). Kutsu üks kord. */
export function initAudio(): void {
  if (typeof window === 'undefined') return;
  const unlock = () => {
    const b = buses ?? create();
    if (!b) return;
    void b.ctx.resume().then(() => {
      if (b.ctx.state !== 'running') return;
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      readyCallbacks.splice(0).forEach((f) => f());
    });
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
  // Taustakaardil vaikus (ja aku säästmine telefonis).
  document.addEventListener('visibilitychange', () => {
    if (!buses) return;
    if (document.hidden) void buses.ctx.suspend();
    else void buses.ctx.resume();
  });
}

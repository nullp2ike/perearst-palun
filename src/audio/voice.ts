// Patsientide „jutt": naljakas sünteesitud pobin, mis käib teksti täishäälikute järgi (ei ole päris kõne).
// Iga inimese hääl tuleb tema nimest, east ja soost: sama inimene kõlab igal visiidil samamoodi,
// kaks inimest kõlavad veidi erinevalt. Meeleolu muudab tempot ja kõrgust nagu portreel näol,
// seega ei anna hääl midagi rohkem ära kui nägu (vt content/moods.ts).
import type { Look, Mood } from '../content/types';
import { duckMusic, getBuses, releaseMusic, voiceOn } from './engine';

export interface Voice {
  /** Põhitoon hertsides. */
  hz: number;
  /** Ühe silbi pikkus sekundites. */
  syl: number;
  wave: OscillatorType;
  /** Formantide nihe: lastel ja väiksematel inimestel kõrgem. */
  formant: number;
  /** Kui palju toon silbiti hüppab (pooltoonides). */
  swing: number;
  /** Vanadel värin, ärevatel kiire värin (Hz, 0 = puudub). */
  wobble: number;
  /** Valjus 0…1. */
  level: number;
  /** Telefonis: kitsas sagedusala. */
  phone?: boolean;
}

/** Nimest tulev stabiilne juhuarv: sama nimi annab alati sama hääle. */
export function nameHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const BASE: Record<Look['age'], { M: number; N: number; syl: number; formant: number }> = {
  laps: { M: 340, N: 370, syl: 0.068, formant: 1.28 },
  teismeline: { M: 175, N: 255, syl: 0.072, formant: 1.12 },
  noor: { M: 125, N: 215, syl: 0.076, formant: 1.04 },
  kesk: { M: 112, N: 196, syl: 0.082, formant: 1 },
  vana: { M: 102, N: 182, syl: 0.096, formant: 0.96 },
};

const WAVES: OscillatorType[] = ['square', 'sawtooth', 'triangle'];
/** Lainekuju valjuse tasandus formantfiltrite järel (mõõdetud OfflineAudioContextis). */
const WAVE_GAIN: Partial<Record<OscillatorType, number>> = { square: 0.9, sawtooth: 1, triangle: 2.6 };

/**
 * Inimese hääl. `look` puudub saatjal või helistajal, keda me ei näe: siis on hääl keskmise täiskasvanu oma,
 * kõrgus tuleb nimest.
 */
export function voiceFor(name: string, look?: Pick<Look, 'age' | 'sex'>, mood?: Mood): Voice {
  const h = nameHash(name);
  const r = (shift: number) => ((h >>> shift) & 0xff) / 255; // 0…1, iga omadus oma bittidest
  const base = look ? BASE[look.age] : null;
  const hz0 = base ? (look!.sex === 'N' ? base.N : base.M) : 115 + r(24) * 110;
  const v: Voice = {
    // ±3 pooltooni nime järgi
    hz: hz0 * 2 ** ((r(0) * 6 - 3) / 12),
    syl: (base?.syl ?? 0.08) * (0.88 + r(8) * 0.26),
    wave: WAVES[h % WAVES.length],
    formant: (base?.formant ?? 1) * (0.93 + r(16) * 0.14),
    swing: 1.5 + r(4) * 2.5,
    wobble: look?.age === 'vana' ? 5 + r(12) * 2 : 0,
    level: 0.5,
  };
  switch (mood) {
    case 'roomus':
      v.hz *= 2 ** (2 / 12);
      v.swing += 1.5;
      break;
    case 'vihane':
      v.hz *= 2 ** (-1 / 12);
      v.syl *= 0.82;
      v.level = 0.62;
      v.swing += 1;
      break;
    case 'kurb':
      v.hz *= 2 ** (-2 / 12);
      v.syl *= 1.25;
      v.swing *= 0.5;
      v.level = 0.4;
      break;
    case 'arev':
      v.syl *= 0.86;
      v.wobble = Math.max(v.wobble, 9);
      break;
    case 'haige':
      v.syl *= 1.12;
      v.level = 0.42;
      break;
  }
  return v;
}

/** Õde Maie: sama hääl laua taga, telefonis ja kõnedes. Asendusõde (agentuurist) kõlab teisiti. */
export const MAIE_VOICE = (): Voice => voiceFor('Maie', { age: 'kesk', sex: 'N' });
export const AGENCY_NURSE_VOICE = (): Voice => voiceFor('Agentuuri õde', { age: 'noor', sex: 'N' });

/** Helistaja eesnimi kõne pealkirjast: „Kertu Ploom, Lõuna Kaja" → Kertu, „Õde Maie (koputab uksele)" → Maie, „Dr Leida (…)" → Leida. */
export function callerName(caller: string): string {
  const head = caller.split(/[,(·]/)[0].trim().split(/\s+/);
  const title = /^(dr\.?|õde|nurse)$/i;
  return (title.test(head[0]) && head[1] ? head[1] : head[0]) || caller;
}

/** Täishäälikute formandid (F1, F2), ka vene tähed: võõrkeelne jutt pobiseb oma täishäälikutega. */
const VOWELS: Record<string, [number, number]> = {
  a: [780, 1220], e: [480, 1850], i: [300, 2250], o: [480, 880], u: [330, 780],
  õ: [460, 1300], ä: [680, 1720], ö: [440, 1580], ü: [300, 1850], y: [300, 1850],
  а: [780, 1220], е: [480, 1850], э: [520, 1750], и: [300, 2250], ы: [340, 1500], о: [480, 880],
  у: [330, 780], ю: [330, 1500], я: [700, 1600], ё: [460, 1100],
};
const HISS = /[szšžfhcxшщсзжфхцч]/;
const POP = /[ktpbdgктпбдг]/;

export interface Syllable {
  /** Algus sekundites lause algusest. */
  at: number;
  f1: number;
  f2: number;
  /** Toon põhitooni suhtes (pooltoonides). */
  semi: number;
  dur: number;
  /** Kaashäälik ees: sisin või plõks. */
  onset?: 'hiss' | 'pop';
  loud: number;
}

/** Ühe lause kohta kõige rohkem nii palju silpe: pikk jutt ei tohi tüüdata. */
export const MAX_SYLLABLES = 12;

/** Teeb tekstist silbid: üks iga täishäälikurühma kohta, kirjavahemärkidel paus, küsimuse lõpus tõus. */
export function syllables(text: string, v: Voice): Syllable[] {
  const out: Syllable[] = [];
  const s = text.toLowerCase();
  let at = 0;
  let onset: Syllable['onset'];
  let h = nameHash(text);
  const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0) & 0xffff) / 0xffff;
  for (let i = 0; i < s.length && out.length < MAX_SYLLABLES; i++) {
    const c = s[i];
    const f = VOWELS[c];
    if (f) {
      // Täishäälikurühm („ee", „ai") on üks silp.
      while (i + 1 < s.length && VOWELS[s[i + 1]]) i++;
      const dur = v.syl * (0.8 + rnd() * 0.5);
      out.push({ at, f1: f[0] * v.formant, f2: f[1] * v.formant, semi: (rnd() * 2 - 1) * v.swing, dur, onset, loud: 0.8 + rnd() * 0.2 });
      at += dur * 1.15;
      onset = undefined;
    } else if (HISS.test(c)) onset = 'hiss';
    else if (POP.test(c)) onset ??= 'pop';
    else if (/[,;:—–]/.test(c)) at += v.syl * 1.2;
    else if (/[.!?…]/.test(c)) at += v.syl * 2.2;
  }
  const last = out.at(-1);
  if (last) {
    const end = text.trim().slice(-1);
    if (end === '?') last.semi = v.swing + 4;
    else if (end === '!') out.forEach((x) => (x.loud = Math.min(1, x.loud * 1.2)));
    else last.semi = -v.swing - 1;
  }
  return out;
}

/** Praegu kõlav või ootel jutt: `hush()` vaigistab. */
const active = new Set<GainNode>();
/** Mis ajal eelmine lause lõpeb: järgmine lause ootab selle ära, et kaks rida ei räägiks üksteisest üle. */
let freeAt = 0;

/** Ütleb teksti pobinal antud häälega. Vaikne, kui heli pole lubatud või hääled on välja lülitatud. */
export function babble(text: string, v: Voice): void {
  const b = getBuses();
  if (!b || !voiceOn()) return;
  const sy = syllables(text, v);
  if (!sy.length) return;
  const { ctx } = b;
  const t0 = Math.max(ctx.currentTime + 0.02, freeAt);
  const last = sy.at(-1)!;
  const end = t0 + last.at + last.dur + 0.08;
  freeAt = end + 0.12;
  duckMusic(t0, end);
  const out = ctx.createGain();
  out.gain.value = v.level;
  let dest: AudioNode = b.voice;
  if (v.phone) {
    // Telefoniliin: ainult keskmised sagedused.
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 450;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2800;
    hp.connect(lp);
    lp.connect(b.voice);
    dest = hp;
  }
  out.connect(dest);
  active.add(out);
  utter(ctx, out, sy, v, t0);
  setTimeout(() => {
    active.delete(out);
  }, (end - ctx.currentTime) * 1000 + 200);
}

/** Mängib silbid `dest` sisse alates ajast `t0` (ka OfflineAudioContextis: nii saab hääli faili salvestada ja kuulata). */
export function utter(ctx: BaseAudioContext, dest: AudioNode, sy: Syllable[], v: Voice, t0: number): void {
  for (const s of sy) speak(ctx, dest, t0 + s.at, s, v);
}

/** Üks silp: toon läbi kahe formandi (täishäälik) ja vajadusel lühike müra ees (kaashäälik). */
function speak(ctx: BaseAudioContext, out: AudioNode, t: number, s: Syllable, v: Voice): void {
  const g = ctx.createGain();
  // Kolmnurklainel on vähe ülemtoone (formandid lasevad vähe läbi), kõrgel häälel palju: tasandame valjuse.
  const peak = 0.5 * s.loud * (WAVE_GAIN[v.wave] ?? 1) * Math.min(1.3, (170 / v.hz) ** 0.5);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  g.gain.setValueAtTime(peak, t + s.dur * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, t + s.dur);
  g.connect(out);
  const hz = v.hz * 2 ** (s.semi / 12);
  const o = ctx.createOscillator();
  o.type = v.wave;
  o.frequency.setValueAtTime(hz * 1.04, t);
  o.frequency.exponentialRampToValueAtTime(hz, t + s.dur * 0.4);
  if (v.wobble) {
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = v.wobble;
    depth.gain.value = hz * 0.035;
    lfo.connect(depth);
    depth.connect(o.frequency);
    lfo.start(t);
    lfo.stop(t + s.dur + 0.02);
  }
  for (const [f, q, a] of [[s.f1, 5, 1], [s.f2, 8, 0.55]] as const) {
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f;
    bp.Q.value = q;
    const amp = ctx.createGain();
    amp.gain.value = a * 2.2;
    o.connect(bp);
    bp.connect(amp);
    amp.connect(g);
  }
  o.start(t);
  o.stop(t + s.dur + 0.02);
  if (s.onset) {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(ctx);
    const f = ctx.createBiquadFilter();
    f.type = s.onset === 'hiss' ? 'highpass' : 'bandpass';
    f.frequency.value = s.onset === 'hiss' ? 4500 : 1500;
    const ng = ctx.createGain();
    const len = s.onset === 'hiss' ? 0.05 : 0.018;
    const st = Math.max(ctx.currentTime, t - len * 0.6);
    ng.gain.setValueAtTime(s.onset === 'hiss' ? 0.18 : 0.35, st);
    ng.gain.exponentialRampToValueAtTime(0.0001, st + len);
    n.connect(f);
    f.connect(ng);
    ng.connect(out);
    n.start(st, Math.random() * 0.3);
    n.stop(st + len + 0.01);
  }
}

let noise: AudioBuffer | null = null;
function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  if (noise && noise.sampleRate === ctx.sampleRate) return noise;
  noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noise;
}

/** Katkestab jutu (patsient lahkub, telefon pannakse ära). */
export function hush(): void {
  const b = getBuses();
  freeAt = 0;
  if (active.size) releaseMusic();
  for (const g of active) {
    if (b) g.gain.setTargetAtTime(0, b.ctx.currentTime, 0.02);
    setTimeout(() => g.disconnect(), 120);
  }
  active.clear();
}

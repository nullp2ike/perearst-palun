// Taustamuusika: väike helilooja, mis kirjutab iga lugu ise (seemne järgi alati sama), ja mängija, mis mängib seda
// ringiratast. Iga päev saab oma meloodia, stiil sõltub loo etapist (algus, jõulud, filiaal, epideemia, kuulamine).
import { getBuses, setSceneLevel, whenReady, type Buses } from './engine';
import { play, type Inst } from './synth';

type Mode = 'major' | 'minor' | 'dorian' | 'mixolydian';
const SCALES: Record<Mode, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
};

export interface Style {
  bpm: number;
  /** Toonika MIDI-number (60 = C4). */
  root: number;
  mode: Mode;
  /** Akordid astmetena (0 = I), üks takt igaühe kohta; helilooja valib nende hulgast. */
  progs: number[][];
  lead: Inst;
  /** Teine pill, mis kordab meloodiat B-osas (vaheldus). */
  lead2?: Inst;
  pad?: Inst;
  bass: 'none' | 'long' | 'walk' | 'pulse';
  drums: 'none' | 'shaker' | 'soft' | 'pulse' | 'march';
  arp?: Inst;
  /** 0…1: kui tihe meloodia on. */
  density: number;
  /** Meloodia valjus. */
  leadVel?: number;
}

export const STYLES = {
  /** Tiitel ja sissejuhatus: lootusrikas, rahulik. */
  intro: { bpm: 80, root: 65, mode: 'major', progs: [[0, 4, 5, 3], [0, 5, 3, 4], [3, 0, 4, 4]], lead: 'piano', lead2: 'flute', pad: 'strings', bass: 'long', drums: 'none', density: 0.45 },
  /** Päevad 1–5: uus praksis, uudishimu. */
  start: { bpm: 96, root: 60, mode: 'major', progs: [[0, 3, 4, 0], [0, 5, 3, 4], [5, 3, 0, 4]], lead: 'marimba', lead2: 'piano', pad: 'pad', bass: 'walk', drums: 'shaker', density: 0.6 },
  /** Päevad 6–8: jõulude eel. */
  holiday: { bpm: 100, root: 62, mode: 'major', progs: [[0, 3, 4, 0], [0, 1, 4, 0], [3, 4, 2, 5]], lead: 'bell', lead2: 'flute', pad: 'strings', bass: 'walk', drums: 'shaker', arp: 'marimba', density: 0.55, leadVel: 0.7 },
  /** Päevad 9–10: pühade vahel, talv. */
  winter: { bpm: 84, root: 62, mode: 'dorian', progs: [[0, 3, 0, 4], [0, 6, 3, 0], [3, 6, 0, 4]], lead: 'piano', lead2: 'flute', pad: 'pad', bass: 'long', drums: 'none', arp: 'marimba', density: 0.45 },
  /** Päevad 11–15: filiaal üle tee, surve. */
  pressure: { bpm: 92, root: 57, mode: 'minor', progs: [[0, 5, 2, 6], [0, 3, 6, 4], [5, 6, 0, 0]], lead: 'piano', lead2: 'strings', pad: 'strings', bass: 'pulse', drums: 'soft', density: 0.5 },
  /** Päevad 16–19: jaanuar, vastupanu kasvab. */
  january: { bpm: 98, root: 55, mode: 'dorian', progs: [[0, 3, 0, 6], [0, 6, 3, 4], [3, 4, 0, 0]], lead: 'marimba', lead2: 'pluck', pad: 'pad', bass: 'walk', drums: 'soft', density: 0.6 },
  /** Päevad 20–25: gripiepideemia, kiire. */
  epidemic: { bpm: 112, root: 62, mode: 'minor', progs: [[0, 6, 5, 4], [0, 3, 6, 5], [5, 3, 4, 4]], lead: 'pluck', lead2: 'piano', pad: 'strings', bass: 'pulse', drums: 'pulse', arp: 'marimba', density: 0.65 },
  /** Päevad 26–29: kuulamine läheneb. */
  buildup: { bpm: 86, root: 60, mode: 'minor', progs: [[0, 5, 3, 4], [0, 6, 5, 4], [5, 6, 4, 4]], lead: 'strings', lead2: 'piano', pad: 'pad', bass: 'long', drums: 'march', density: 0.45 },
  /** Päev 30 ja kuulamine: otsustav, marsilik. */
  hearing: { bpm: 90, root: 63, mode: 'major', progs: [[0, 4, 5, 3], [5, 3, 0, 4], [0, 3, 4, 4]], lead: 'strings', lead2: 'flute', pad: 'pad', bass: 'walk', drums: 'march', density: 0.5 },
  /** Õhtu kodus: hällilaul. */
  evening: { bpm: 70, root: 65, mode: 'major', progs: [[0, 3, 0, 4], [0, 5, 3, 4], [3, 0, 1, 4]], lead: 'piano', lead2: 'bell', pad: 'pad', bass: 'long', drums: 'none', density: 0.35, leadVel: 0.6 },
  /** Tervisekassa audit: ärev. */
  audit: { bpm: 76, root: 58, mode: 'minor', progs: [[0, 1, 0, 4], [0, 5, 1, 4]], lead: 'piano', pad: 'strings', bass: 'pulse', drums: 'none', density: 0.3 },
  /** Hea lõpp. */
  good: { bpm: 88, root: 67, mode: 'major', progs: [[0, 4, 5, 3], [3, 4, 0, 0]], lead: 'flute', lead2: 'bell', pad: 'strings', bass: 'walk', drums: 'soft', arp: 'marimba', density: 0.5 },
  /** Halb lõpp. */
  bad: { bpm: 66, root: 57, mode: 'minor', progs: [[0, 5, 3, 4], [0, 3, 0, 4]], lead: 'piano', pad: 'pad', bass: 'long', drums: 'none', density: 0.3, leadVel: 0.7 },
} satisfies Record<string, Style>;

export type StyleId = keyof typeof STYLES;

/** Päeva stiil loo etapi järgi. */
export function dayStyle(day: number): StyleId {
  if (day <= 5) return 'start';
  if (day <= 8) return 'holiday';
  if (day <= 10) return 'winter';
  if (day <= 15) return 'pressure';
  if (day <= 19) return 'january';
  if (day <= 25) return 'epidemic';
  if (day <= 29) return 'buildup';
  return 'hearing';
}

export interface Note {
  step: number;
  inst: Inst;
  midi: number;
  /** Pikkus 16-ndikutes. */
  len: number;
  vel: number;
}

export interface Song {
  bpm: number;
  /** Tsükli pikkus 16-ndikutes. */
  steps: number;
  notes: Note[];
}

function rng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rütmid ühe takti jaoks: [algus, pikkus] 16-ndikutes. Hõredamad ees. */
const RHYTHMS: [number, number][][] = [
  [[0, 8], [8, 8]],
  [[0, 6], [6, 2], [8, 8]],
  [[0, 4], [4, 4], [8, 8]],
  [[0, 4], [6, 2], [8, 4], [12, 4]],
  [[0, 3], [3, 3], [6, 2], [8, 8]],
  [[0, 2], [2, 2], [4, 4], [8, 4], [12, 4]],
  [[0, 4], [4, 2], [6, 2], [8, 2], [10, 2], [12, 4]],
  [[2, 2], [4, 4], [8, 2], [10, 2], [12, 4]],
];

/**
 * Kirjutab loo: 16 takti (A A' B A''), meloodia akordi helidest ja astmeliikumisest, saade (pad, bass, arpedžo, trummid).
 * Sama stiil ja seeme annavad alati sama loo.
 */
export function compose(style: Style, seed: number): Song {
  const r = rng(seed * 2654435761);
  const pick = <T>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const scale = SCALES[style.mode];
  const deg = (d: number, base: number) => base + 12 * Math.floor(d / 7) + scale[((d % 7) + 7) % 7];
  const progA = pick(style.progs);
  const progB = pick(style.progs.filter((p) => p !== progA).concat([progA]));
  const chords = [...progA, ...progA, ...progB, ...progA];
  const notes: Note[] = [];
  const add = (bar: number, step: number, inst: Inst, midi: number, len: number, vel: number) => notes.push({ step: bar * 16 + step, inst, midi, len, vel });
  // Meloodia umbes C5 kõrgusel: kõrgema toonikaga lugudes oktaav allapoole, et flööt ja kellad ei kriiskaks.
  const leadBase = style.root + (style.root < 63 ? 12 : 0);

  // Meloodia: motiiv (2 takti) → kordus teise akordiga → B-osa uus motiiv → algusmotiiv lõpetusega.
  const sparse = Math.max(0, Math.min(RHYTHMS.length - 1, Math.round(style.density * (RHYTHMS.length - 1))));
  const motif = () => [0, 1].map(() => RHYTHMS[Math.max(0, Math.min(RHYTHMS.length - 1, sparse + Math.floor(r() * 3) - 1))]);
  const motifA = motif();
  const motifB = motif();
  let prev = 2 + Math.floor(r() * 3);
  const chordTones = (c: number) => [c, c + 2, c + 4, c + 7];
  const nearest = (target: number, options: number[]) => options.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a));
  for (let bar = 0; bar < 16; bar++) {
    const section = Math.floor(bar / 4);
    const rhythm = (section === 2 ? motifB : motifA)[bar % 2];
    const c = chords[bar];
    const tones = chordTones(c).flatMap((x) => [x - 7, x, x + 7]).filter((x) => x >= -1 && x <= 11);
    const last = bar % 4 === 3;
    const inst = section === 2 && style.lead2 ? style.lead2 : style.lead;
    const vel = style.leadVel ?? 0.8;
    for (let i = 0; i < rhythm.length; i++) {
      const [st, len] = rhythm[i];
      // Lõigu viimane takt: üks pikk noot akordi põhitoonil (hingamine).
      if (last && i > 0) break;
      const strong = st % 8 === 0;
      let d: number;
      if (last) d = nearest(prev, tones.filter((x) => (x - c) % 7 === 0));
      else if (strong) d = nearest(prev + (r() < 0.5 ? -1 : 1), tones);
      else d = prev + pick([-2, -1, -1, 1, 1, 2]);
      d = Math.max(-1, Math.min(11, d));
      prev = d;
      add(bar, st, inst, deg(d, leadBase), last ? 16 : len, vel * (strong ? 1 : 0.8));
    }
  }

  for (let bar = 0; bar < 16; bar++) {
    const c = chords[bar];
    const triad = [c, c + 2, c + 4];
    if (style.pad) for (const d of triad) add(bar, 0, style.pad, deg(d, style.root), 16, 0.45);
    const b = deg(c, style.root - 24);
    switch (style.bass) {
      case 'long':
        add(bar, 0, 'bass', b, 14, 0.7);
        break;
      case 'walk':
        [0, 4, 8, 12].forEach((st, i) => add(bar, st, 'bass', deg([c, c + 2, c + 4, c + (r() < 0.5 ? 5 : 3)][i], style.root - 24), 3, i ? 0.55 : 0.75));
        break;
      case 'pulse':
        for (let st = 0; st < 16; st += 2) add(bar, st, 'bass', st === 8 && r() < 0.3 ? b + 7 : b, 2, st % 8 ? 0.45 : 0.7);
        break;
    }
    if (style.arp && Math.floor(bar / 4) !== 0) {
      const up = [0, 1, 2, 1, 2, 3, 2, 1].map((k) => deg(c + 2 * (k % 3) + (k === 3 ? 7 : 0), style.root));
      up.forEach((m, i) => add(bar, i * 2, style.arp!, m, 2, 0.28));
    }
    switch (style.drums) {
      case 'shaker':
        for (let st = 0; st < 16; st += 2) add(bar, st, 'shaker', 0, 1, st % 4 ? 0.35 : 0.6);
        if (bar % 2 === 0) add(bar, 0, 'kick', 0, 1, 0.5);
        break;
      case 'soft':
        add(bar, 0, 'kick', 0, 1, 0.6);
        add(bar, 8, 'kick', 0, 1, 0.45);
        [4, 12].forEach((st) => add(bar, st, 'hat', 0, 1, 0.5));
        break;
      case 'pulse':
        [0, 4, 8, 12].forEach((st) => add(bar, st, 'kick', 0, 1, 0.55));
        for (let st = 2; st < 16; st += 4) add(bar, st, 'hat', 0, 1, 0.5);
        if (bar % 4 === 3) add(bar, 14, 'snare', 0, 1, 0.35);
        break;
      case 'march':
        add(bar, 0, 'kick', 0, 1, 0.7);
        add(bar, 8, 'snare', 0, 1, 0.3);
        if (bar % 4 === 3) [10, 12, 14].forEach((st) => add(bar, st, 'snare', 0, 1, 0.25));
        break;
    }
  }
  return { bpm: style.bpm, steps: 16 * 16, notes };
}

/** Mängib lugu ringiratast, ajastades noodid veidi ette (kell ei sõltu kaadritest). */
class Player {
  private readonly out: GainNode;
  private readonly byStep: Note[][];
  private next = 0;
  private t0: number;
  private timer: ReturnType<typeof setInterval>;

  constructor(
    private readonly b: Buses,
    private readonly song: Song,
  ) {
    this.byStep = Array.from({ length: song.steps }, () => []);
    for (const n of song.notes) this.byStep[n.step % song.steps].push(n);
    this.out = b.ctx.createGain();
    this.out.gain.setValueAtTime(0.0001, b.ctx.currentTime);
    this.out.gain.exponentialRampToValueAtTime(1, b.ctx.currentTime + 1.5);
    this.out.connect(b.music);
    this.t0 = b.ctx.currentTime + 0.12;
    this.timer = setInterval(() => this.pump(), 60);
    this.pump();
  }

  private pump(): void {
    const { ctx } = this.b;
    if (ctx.state !== 'running') return;
    const sec = 60 / this.song.bpm / 4;
    // Kaart oli taustal: ära mängi vahelejäänud noote kõiki korraga.
    if (this.t0 + this.next * sec < ctx.currentTime - 0.5) this.t0 = ctx.currentTime - this.next * sec + 0.05;
    while (this.t0 + this.next * sec < ctx.currentTime + 0.3) {
      const t = this.t0 + this.next * sec;
      for (const n of this.byStep[this.next % this.song.steps]) play(ctx, this.out, n.inst, t, n.midi, n.len * sec, n.vel, this.b.reverb);
      this.next++;
    }
  }

  stop(fade = 1.2): void {
    clearInterval(this.timer);
    const now = this.b.ctx.currentTime;
    this.out.gain.cancelScheduledValues(now);
    this.out.gain.setValueAtTime(Math.max(0.0001, this.out.gain.value), now);
    this.out.gain.exponentialRampToValueAtTime(0.0001, now + fade);
    setTimeout(() => this.out.disconnect(), fade * 1000 + 300);
  }
}

let current: { id: string; player?: Player } | null = null;

/**
 * Taustamuusika. `id` määrab loo (sama id = sama lugu, ei alga uuesti). Enne esimest puudutust jääb soov meelde.
 * `level` on stseeni valjus (laua taga vaiksem, et tekst oleks põhiline).
 */
export function music(style: StyleId, seed = 0, level = 1): void {
  const id = `${style}:${seed}`;
  setSceneLevel(level);
  if (current?.id === id) return;
  current?.player?.stop();
  const entry: { id: string; player?: Player } = { id };
  current = entry;
  whenReady(() => {
    const b = getBuses();
    if (!b || current !== entry || entry.player) return;
    entry.player = new Player(b, compose(STYLES[style], seed));
  });
}

export function stopMusic(): void {
  current?.player?.stop();
  current = null;
}

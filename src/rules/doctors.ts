import { DIFFICULTY, difficultyOf } from './difficulty';
import { productOf, sumOf } from './investments';
import type { GameState } from '../state/gameState';

/**
 * Arstid, kelle vahel mängija uue mängu alguses valib: igal üks tugevus ja üks nõrkus (`GameState.persona`).
 * Tekstid ja pildid on failis content/doctor.ts, avamine failis collection.ts. Vanadel salvestustel ja testidel
 * `persona` puudub: siis kehtib `BASE`.
 */
export const DOCTOR_IDS = ['kuulaja', 'kiire', 'keeled', 'valve', 'audiitor', 'kohalik'] as const;
export type DoctorId = (typeof DOCTOR_IDS)[number];

export interface Perks {
  /** Mitu lisaküsimust ühele patsiendile ja mitu minutit igaüks võtab. */
  followUps: number;
  followUpMinutes: number;
  /** Uuringute aja kordaja. */
  tools: number;
  /** Tasuta hoiatuste muutus päevas. */
  warnings: number;
  /** Räägib ise vene, inglise ja soome keelt: tõlkida pole vaja. */
  languages: boolean;
  /** Õppelaenu osa igal õhtul (€). */
  studyLoan: number;
  /** Läbipõlemine iga tööpäeva järel. */
  dailyBurnout: number;
  /** Auditirisk, millest tuleb Tervisekassa audit. */
  auditAt: number;
  /** Maie usaldus alguses (muidu `TRUST_START`) ja usalduse kasvu kordaja. */
  trustStart?: number;
  trustGain: number;
  /** Kui suure osa patsientidest MegaKliinik üle meelitab. */
  poaching: number;
  /** Jutuajamine iga vastuvõtu alguses (min). */
  smallTalk: number;
}

/** Arst ilma eripäradeta. */
export const BASE: Perks = { followUps: 1, followUpMinutes: 6, tools: 1, warnings: 0, languages: false, studyLoan: 0, dailyBurnout: 4, auditAt: 50, trustGain: 1, poaching: 1, smallTalk: 0 };

export const PERKS: Record<DoctorId, Partial<Perks>> = {
  kuulaja: { followUps: 2, followUpMinutes: 3, tools: 4 / 3 },
  kiire: { tools: 0.5, warnings: -1 },
  keeled: { languages: true, studyLoan: 4 },
  valve: { dailyBurnout: 3, auditAt: 35 },
  audiitor: { auditAt: 65, trustStart: 0, trustGain: 0.5 },
  kohalik: { poaching: 0.5, trustStart: 20, smallTalk: 2 },
};

/** Arsti eripärad koos ostetud investeeringutega (vt rules/investments.ts). */
export function perksOf(s: Pick<GameState, 'persona' | 'investments'>): Perks {
  const p = { ...BASE, ...(s.persona ? PERKS[s.persona] : undefined) };
  if (!s.investments?.length) return p;
  return {
    ...p,
    tools: p.tools * productOf(s, 'tools'),
    trustGain: p.trustGain * productOf(s, 'trustGain'),
    auditAt: p.auditAt + sumOf(s, 'auditAt'),
    smallTalk: p.smallTalk + sumOf(s, 'smallTalk'),
  };
}

/** Mitu viga päevas toob hoiatuse, mitte trahvi (raskus ja arst; kontrollija päeval mitte ühtegi). */
export const freeWarnings = (s: Pick<GameState, 'persona' | 'investments' | 'difficulty'>): number => DIFFICULTY[difficultyOf(s)].freeWarnings + perksOf(s).warnings;

/** Uue mängu seis valitud arstiga. */
export function withDoctor(s: GameState, id: DoctorId, name?: string): GameState {
  const { trustStart } = PERKS[id];
  return { ...s, doctor: DOCTOR_IDS.indexOf(id), persona: id, ...(name ? { doctorName: name } : {}), ...(trustStart === undefined ? {} : { trust: trustStart }) };
}

/** Kuu lõpuni jõudnud mängus nii suur õigete otsuste osa avab endise audiitori. */
export const ACCURATE = 0.9;

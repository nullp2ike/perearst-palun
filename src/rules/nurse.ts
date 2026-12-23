// Kes täna tänu õde Maiele arstini ei jõua ja kes jõuab sellepärast, et teda pole (sisu: src/content/nurse.ts).
// Päevast 4 võtab Maie lihtsad külmetused ise vastu. Kui ta on haige (päev 14) või lahkus, tulevad need kindla ajaga arsti juurde.
import { hasNurseNote, isNurseCase, NURSE_FROM_DAY, nurseNote } from '../content/nurse';
import { fillerCase, fillerKey, type FillerMode } from '../content/sameDay';
import type { DayContent, PatientCase } from '../content/types';
import type { GameState } from '../state/gameState';
import { hash } from './hash';
import { maieLeft } from './maie';

export const NURSE_SHIFT = {
  /** Nii mitu külmetust tuleb arsti juurde päeval, mil Maiet enam tööl pole (päeva enda lihtsad külmetused arvestatakse sisse). */
  colds: 1,
  /** Kes sai Maie juures abi, ei otsi uut perearsti: nii mitu inimest jääb nimistusse iga päevaga, mil ta ise vastu võtab. */
  list: 1,
  /** Mitu inimest Maie päevas ise vastu võtab (õhtune märkus): vähemalt `min`, kuni `min + spread`. */
  min: 7,
  spread: 5,
};

type Who = Pick<GameState, 'seed' | 'flags'>;

/** Maie ei ole täna tööl: lahkus MegaKliinikusse või on haige. */
export const nurseAwayOn = (day: Pick<DayContent, 'day' | 'twist'>, s: Pick<GameState, 'flags'>): boolean => maieLeft(s) || day.twist === 'ode_haige';

/** Kas õde Maie peab täna oma vastuvõttu. */
export const nurseSees = (day: Pick<DayContent, 'day' | 'twist'>, s: Pick<GameState, 'flags'>): boolean => day.day >= NURSE_FROM_DAY && !nurseAwayOn(day, s);

/** Millised vabale ajale tulijad täna helistavad. */
export const fillerModeOn = (day: Pick<DayContent, 'day' | 'twist'>, s: Pick<GameState, 'flags'>): FillerMode =>
  day.day < NURSE_FROM_DAY ? 'koik' : nurseSees(day, s) ? 'maie' : 'maieta';

/** Lisaks tulevad külmetused päeval, mil õde on lahkunud: ilma õeta jõuavad need arstini. */
function extraColds(day: DayContent, s: Who, own: PatientCase[]): PatientCase[] {
  if (!maieLeft(s) || day.dayLength) return [];
  const names = new Set(own.map((p) => p.name));
  const out: PatientCase[] = [];
  const need = NURSE_SHIFT.colds - own.filter(isNurseCase).length;
  for (let i = 0; out.length < need && i < 200; i++) {
    const c = fillerCase(day, fillerKey('maieta', `${s.seed}.nohu.${i}`));
    if (c.diagnosis !== 'viirus' || names.has(c.name) || s.flags.includes(`nahtud:${c.name}`)) continue;
    names.add(c.name);
    out.push(c);
  }
  return out;
}

/** Tänased patsiendid pärast õe triaaži: `here` jõuab arstini, `seen` võttis Maie ise vastu. */
export function nurseTriage(day: DayContent, s: Who, cases: PatientCase[]): { here: PatientCase[]; seen: PatientCase[] } {
  if (nurseSees(day, s)) return { here: cases.filter((c) => !isNurseCase(c)), seen: cases.filter(isNurseCase) };
  return { here: [...cases, ...extraColds(day, s, cases)], seen: [] };
}

/** Maie märkmed tänases postkastis (või mitte ühtki). */
export const todaysNote = (day: DayContent, s: Who): PatientCase | undefined => (nurseSees(day, s) && hasNurseNote(day.day, s.seed) ? nurseNote(day, s.seed) : undefined);

/** Mitu inimest Maie täna ise vastu võttis. */
export const nurseCount = (day: number, seed: number): number => NURSE_SHIFT.min + (hash(`${seed}:${day}:maie`) % (NURSE_SHIFT.spread + 1));

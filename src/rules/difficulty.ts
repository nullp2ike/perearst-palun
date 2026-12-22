import type { GameState } from '../state/gameState';

/**
 * Raskusaste valitakse uue mängu alguses. „Rahulik" on neile, kes tahavad eelkõige lugu: kell käib laua taga
 * aeglasemalt (sama töö võtab vähem mänguaega, kui mõtled kaua), päevas on üks tasuta hoiatus rohkem ja Maie ei
 * kutsu graafikust ette jõudnud arstile vabale ajale lisapatsiente (`freeSlots`, vt src/rules/sameDay.ts).
 * Reeglid, kuulamine ja eripäevad on mõlemas samad. Vanad salvestused ja testid on „tavaline".
 */
export type Difficulty = 'rahulik' | 'tavaline';

export const DIFFICULTY: Record<Difficulty, { clock: number; freeWarnings: number; freeSlots: boolean }> = {
  rahulik: { clock: 0.75, freeWarnings: 3, freeSlots: false },
  tavaline: { clock: 1, freeWarnings: 2, freeSlots: true },
};

export const difficultyOf = (s: Pick<GameState, 'difficulty'>): Difficulty => s.difficulty ?? 'tavaline';

/**
 * Kaotus, mille taga on peamiselt aeg (patsiendid jäid abita või lahkusid ootamata): lõpus pakutakse jätkamist
 * rahulikus tempos. Ellujääjatel jääb tavalises tempos ~0,5 patsienti päevas abita, aeglasel veatul mängijal ~1,8;
 * vigade tõttu kaotajatel ~0,2 (neid rahulik tempo ei aita).
 */
export const CALM_HINT = { perDay: 0.5, min: 8, endings: ['pankrot', 'nimistu_kadunud', 'labipolemine'] };

/** Abita jäänud patsiendid kogu mängu jooksul (päevade logist). */
export function unseenTotal(s: Pick<GameState, 'log'>): number {
  return (s.log ?? []).reduce((n, d) => n + (d.unseen ?? 0), 0);
}

/** Kas lõpus soovitada rahulikku tempot; tagastab abita jäänud patsientide arvu või `undefined`. */
export function suggestCalm(s: Pick<GameState, 'log' | 'difficulty'>, ending: string): number | undefined {
  if (difficultyOf(s) === 'rahulik' || !CALM_HINT.endings.includes(ending)) return undefined;
  const days = s.log?.length ?? 0;
  const n = unseenTotal(s);
  return days && n >= CALM_HINT.min && n / days >= CALM_HINT.perDay ? n : undefined;
}

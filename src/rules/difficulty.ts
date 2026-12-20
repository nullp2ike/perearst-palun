import type { GameState } from '../state/gameState';

/**
 * Raskusaste valitakse uue mängu alguses. „Rahulik" on neile, kes tahavad eelkõige lugu: kell käib laua taga
 * aeglasemalt (sama töö võtab vähem mänguaega, kui mõtled kaua) ja päevas on üks tasuta hoiatus rohkem.
 * Reeglid, kuulamine ja eripäevad on mõlemas samad. Vanad salvestused ja testid on „tavaline".
 */
export type Difficulty = 'rahulik' | 'tavaline';

export const DIFFICULTY: Record<Difficulty, { clock: number; freeWarnings: number }> = {
  rahulik: { clock: 0.75, freeWarnings: 3 },
  tavaline: { clock: 1, freeWarnings: 2 },
};

export const difficultyOf = (s: Pick<GameState, 'difficulty'>): Difficulty => s.difficulty ?? 'tavaline';

// Vabad ajad: kui arst jõuab graafikust ette, kutsub Maie korraga sisse nii mitu vaba aega ootavat hommikul helistanut, kui mahub.
// Päeva koormus kasvab nii mängija tempoga: kiire arst saab rohkem patsiente, aeglane ei saa ühtegi lisa.
// Tulijad on src/content/sameDay.ts; laud ja simulaator küsivad `DaySession.offerFreeSlot()` iga patsiendi järel.
import { fillerCase, fillerKey } from '../content/sameDay';
import type { DayContent, PatientCase } from '../content/types';
import type { GameState } from '../state/gameState';
import { DIFFICULTY, difficultyOf } from './difficulty';
import { fillerModeOn } from './nurse';

export const SAME_DAY = {
  /**
   * Vastuvõtuaeg (mängu-minutites), mis peab jääma iga ootaja ja uue tulija kohta, enne kui Maie kedagi juurde kutsub:
   * arsti tänane keskmine visiit korda `margin`, aga vähemalt `minutes`.
   */
  minutes: 45,
  margin: 1.2,
  /** Maie kutsub juurde alles siis, kui ootesaalis on nii vähe inimesi (ka hiljem tulema lubatud ilma ajata tulijad). */
  waiting: 1,
  /** Arvutitöö päeval: nii palju aega jäetakse iga lahendamata kirja jaoks enne kella nelja (kirjad ei tohi jääda ületunniks). */
  messageMinutes: 18,
  /** Kõige rohkem helistanuid päevas (lisaks päeva enda ootajad, src/content/standby.ts). */
  max: 6,
};

/**
 * Tänased vaba aja ootajad järjekorras. Lühikesel päeval (kuulamise päev) ja rahulikus tempos neid pole. Nimed ei kordu: ei tänaste ega
 * varem nähtud patsientidega, ja eesnimigi ei kordu, kuni neid jätkub.
 */
export function sameDayPool(day: DayContent, s: Pick<GameState, 'seed' | 'flags' | 'difficulty'>, today: PatientCase[]): PatientCase[] {
  if (day.dayLength || !DIFFICULTY[difficultyOf(s)].freeSlots) return [];
  const names = new Set([...today.map((p) => p.name), ...s.flags.filter((f) => f.startsWith('nahtud:')).map((f) => f.slice('nahtud:'.length))]);
  const firsts = new Set([...names].map((n) => n.split(' ')[0]));
  const mode = fillerModeOn(day, s);
  const out: PatientCase[] = [];
  for (let i = 0; out.length < SAME_DAY.max && i < 300; i++) {
    const c = fillerCase(day, fillerKey(mode, `${s.seed}.${i}`));
    const first = c.name.split(' ')[0];
    if (names.has(c.name) || (i < 150 && firsts.has(first))) continue;
    out.push(c);
    names.add(c.name);
    firsts.add(first);
  }
  return out;
}

// Hommikuse teate ja käsiraamatu tekstid nii, nagu need selle mängija jaoks kehtivad: mõni arv sõltub arstist,
// ostudest või raskusest ja õde Maie reeglid ei kehti, kui teda tööl ei ole.
import type { DayContent } from '../content/types';
import { t } from '../i18n';
import type { GameState } from '../state/gameState';
import { freeWarnings, perksOf } from './doctors';
import { nurseAwayOn } from './nurse';
import { toolMinutes } from './session';

export type Reader = Pick<GameState, 'persona' | 'investments' | 'difficulty'> & Partial<Pick<GameState, 'flags'>>;

/** Kohatäited teadetes ja reeglites (`{audit}` jne). Uue lisamisel kirjelda see ka failis docs/CONTENT.md. */
const NUMBERS: Record<string, (s: Reader) => string> = {
  /** Auditi piir (%). */
  audit: (s) => String(perksOf(s).auditAt),
  /** Mitu lisaküsimust ühele patsiendile. */
  questions: (s) => t(`briefing.questions.${perksOf(s).followUps as 1 | 2}`),
  /** Mitu trahvita hoiatust päevas. */
  warnings: (s) => t(`briefing.warnings.${freeWarnings(s) as 1 | 2 | 3}`),
  /** Mitu minutit võtab kiirtest või streptotest. */
  rapid: (s) => String(toolMinutes('kiirtest', perksOf(s).tools)),
};

/** Reegel, mille asemel kehtib teine, kui õde Maie on haige või lahkunud (praeguses keeles). */
const withoutNurse = (text: string): string =>
  text === t('d4.rules.5') ? t('briefing.noNurse.visits') : text === t('d7.rules.6') ? t('briefing.noNurse.records') : text;

/** Teate või reegli tekst selle mängija jaoks sellel päeval. */
export function briefing(text: string, s: Reader, day: Pick<DayContent, 'day' | 'twist'>): string {
  const own = nurseAwayOn(day, { flags: s.flags ?? [] }) ? withoutNurse(text) : text;
  return own.replace(/\{(\w+)\}/g, (m, key: string) => NUMBERS[key]?.(s) ?? m);
}

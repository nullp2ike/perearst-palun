// TI-abi: Tervisekassa pilootprojekt (päevast 15). Loeb paberid ja digiloo, teeb kokkuvõtte ja vahel soovitab otsuse.
// Arsti käes on see teine arvamus: see leiab, mis paberites peidus on (koostoimed, topeltretseptid, vanad kirjed).
// Pimesi usaldatuna eksib see seal, kus on vaja patsienti näha, kuulata või mõõta.
import type { AiNote, PatientCase } from '../content/types';
import { DIAGNOSIS_LABEL, STAMP_LABEL } from '../content/reference';
import { t } from '../i18n';

export const AI_FROM_DAY = 15;
/** Iga TI-abi päring maksab praksisele (litsents päringu kohta); läheb õhtul kuludesse. */
export const AI_FEE = 1;
/** Lipp: arst kinnitas TI-abi vale soovituse (Tervisekassa piloodi logis; kuulamisel rünnak). */
export const AI_BLIND_FLAG = 'ti_pimesi';

/** Kas TI-abi soovitus on õige (sama loogika nagu hindamisel: tempel ja vajadusel diagnoos). */
export function aiRight(c: PatientCase, note: AiNote = c.ai!): boolean {
  if (!c.correct.includes(note.stamp)) return false;
  return !note.diagnosis || !c.diagnosis || note.stamp === 'keeldu' || note.diagnosis === c.diagnosis;
}

/** TI-abi vastus: soovitus (kui juhtumil on) või kokkuvõte paberitest. */
export function aiAnswer(c: PatientCase): string {
  if (c.ai) {
    const dx = c.ai.diagnosis ? t('ai.dx', { dx: DIAGNOSIS_LABEL[c.ai.diagnosis] }) : '';
    return t('ai.suggest', { text: c.ai.text, stamp: STAMP_LABEL[c.ai.stamp], dx });
  }
  const dl = c.digilugu ?? [];
  const last = dl.length ? t('ai.lastEntry', { text: [...dl].sort((a, b) => b.date.localeCompare(a.date))[0].text.replace(/[.!]$/, '') }) : '';
  return t('ai.generic', { wants: c.wants, n: dl.length, last });
}

// Õhtune kaart „Päeva sündmused": lood (ikoon, tekst, rasvane nimi) ja päeva arvud (märgid kaardi all).
// Oma tegevusi (vastatud kõne, kohvipaus, vahele võetud patsient) siin ei korrata: mängija tegi need äsja ise.
import { t, type TKey } from '../i18n';
import { ANSWERED_REWARD, UNANSWERED_PENALTY } from './inbox';
import type { DayResult } from './session';

export const ICON = {
  patient: '🩺',
  home: '🏠',
  evidence: '📁',
  work: '🏥',
  mega: '🏢',
  press: '📰',
  missed: '📞',
  mistake: '⚠️',
  resident: '🎓',
  inspector: '📋',
} as const;

export interface LogLine {
  icon: string;
  text: string;
  /** Tekstis rasvaselt (nimi, tõendi pealkiri); puudub = kaart otsib nime ise (content/names.ts). */
  bold?: string;
}

/** Lubaduse rida: ikoon on tekstis ees (🤝 või 💔), rasvaselt esimene lause („Lubadus peetud."). */
export function promiseLine(line: string): LogLine {
  const [icon, ...rest] = line.split(' ');
  const text = rest.join(' ');
  return { icon, text, bold: text.slice(0, text.indexOf('.') + 1) };
}

/** Päeva arvud, millel `DayResult`-is oma välja pole. */
export type Tally = 'noShow' | 'convinced' | 'offended' | 'doses' | 'served' | 'vaccineWait' | 'unanswered';

export interface Chip {
  id: string;
  icon: string;
  tone: 'bad' | 'good' | 'plain';
  text: string;
}

/** Päeva arvud: halvad ees, siis head, siis lihtsalt teadmiseks. Nullid jäävad ära. Abita jäänud ja uued ajad on samad arvud mis õhtu esimesel lehel. */
export function dayChips(r: DayResult): Chip[] {
  const n = (k: Tally) => r.tally?.[k] ?? 0;
  const later = r.sameDayLeft ?? 0;
  const chip = (id: string, icon: string, tone: Chip['tone'], count: number, list = 0): Chip[] => (count > 0 ? [{ id, icon, tone, text: t(`chip.${id}` as TKey, { n: count, list }) }] : []);
  return [
    ...chip('unseen', '⚠️', 'bad', r.unseen),
    ...chip('unanswered', '✉️', 'bad', n('unanswered'), -UNANSWERED_PENALTY * n('unanswered')),
    ...chip('offended', '💢', 'bad', n('offended')),
    ...chip('answered', '✉️', 'good', r.answeredRight ?? 0, ANSWERED_REWARD * (r.answeredRight ?? 0)),
    ...chip('convinced', '💬', 'good', n('convinced')),
    ...chip('served', '💉', 'good', n('served')),
    ...chip('sameDay', '⏱️', 'good', (r.sameDay ?? 0) - later),
    ...chip('later', '📅', 'plain', later),
    ...chip('rebooked', '🔁', 'plain', r.rebooked),
    ...chip('invited', '📨', 'plain', r.invited ?? 0),
    ...chip('noShow', '🚪', 'plain', n('noShow')),
    ...chip('doses', '📦', 'plain', n('doses')),
    ...chip('vaccineWait', '💉', 'plain', n('vaccineWait')),
  ];
}

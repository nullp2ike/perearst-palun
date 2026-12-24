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

/** Vastuvõtu arvud õhtu esimesel lehel. Vabale ajale võetud, hilisema aja saanud ja ilmumata jäänud ainult siis, kui neid oli. */
export function admissionStats(r: DayResult): { id: string; text: string; tone: Chip['tone'] }[] {
  const later = r.sameDayLeft ?? 0;
  const tone = (id: string, n: number): Chip['tone'] => (n && (id === 'unseen' || id === 'wrong') ? 'bad' : id === 'free' ? 'good' : 'plain');
  const stat = (id: string, n: number, always = false) => (always || n > 0 ? [{ id, text: t(`evening.admit.${id}` as TKey, { n }), tone: tone(id, n) }] : []);
  return [
    ...stat('seen', r.seen, true),
    ...stat('free', (r.sameDay ?? 0) - later),
    ...stat('wrong', r.citations.length, true),
    ...stat('rebooked', r.rebooked, true),
    ...stat('later', later),
    ...stat('noShow', r.tally?.noShow ?? 0),
    ...stat('unseen', r.unseen + r.left, true),
  ];
}

/** Ülejäänud arvud (kirjad, nõuanded, vaktsiinid) kaardil „Päeva sündmused": halvad ees, siis head, siis lihtsalt teadmiseks. */
export function dayChips(r: DayResult): Chip[] {
  const n = (k: Tally) => r.tally?.[k] ?? 0;
  const chip = (id: string, icon: string, tone: Chip['tone'], count: number, list = 0): Chip[] => (count > 0 ? [{ id, icon, tone, text: t(`chip.${id}` as TKey, { n: count, list }) }] : []);
  return [
    ...chip('unanswered', '✉️', 'bad', n('unanswered'), -UNANSWERED_PENALTY * n('unanswered')),
    ...chip('offended', '💢', 'bad', n('offended')),
    ...chip('answered', '✉️', 'good', r.answeredRight ?? 0, ANSWERED_REWARD * (r.answeredRight ?? 0)),
    ...chip('convinced', '💬', 'good', n('convinced')),
    ...chip('served', '💉', 'good', n('served')),
    ...chip('invited', '📨', 'plain', r.invited ?? 0),
    ...chip('doses', '📦', 'plain', n('doses')),
    ...chip('vaccineWait', '💉', 'plain', n('vaccineWait')),
  ];
}

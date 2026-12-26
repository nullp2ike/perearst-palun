import type { GameState } from '../state/gameState';

export const REASONS = ['imelik', 'kirjaviga', 'arusaamatu', 'vale', 'muu'] as const;
export type Reason = (typeof REASONS)[number];

export interface Mark {
  id: number;
  /** Märgitud tekst; tühi, kui märge käib terve ekraani kohta. */
  text: string;
  /** Tõlkevõtmed, millest tekst (tõenäoliselt) tuli. */
  keys: string[];
  why: Reason;
  note: string;
  lang: string;
  day?: number;
  patient?: string;
  place: string;
}

const LABEL: Record<Reason, string> = { imelik: 'unnatural', kirjaviga: 'typo', arusaamatu: 'unclear', vale: 'wrong fact', muu: 'other' };

/** Mitu võtit ühe märke kohta kirja läheb: sama lühike tekst („Kinnita") võib olla paljudes kohtades. */
const MAX_KEYS = 6;

/** Testija kopeeritav nimekiri. Alati inglise keeles; arsti nime ega muud mängija sisestatut siin pole. */
export function marksReport(marks: Mark[], game?: GameState | null): string {
  const out = [`Mis mureks? – marked texts (${marks.length})`];
  // Testija valikutega või eelvaates algas mäng simulaatori otsustega: need ei ütle mängija kohta midagi.
  if (game && !game.tester) {
    const wrong = game.history.filter((h) => !h.correct).map((h) => `d${h.day} ${h.caseId} (${h.stamp})`);
    out.push(`Game: day ${game.day}, ${game.stats.correct} right, ${game.stats.wrong} wrong${wrong.length ? `: ${wrong.join(', ')}` : ''}${game.shownEnding ? `; ending: ${game.shownEnding}` : ''}`);
  }
  marks.forEach((m, i) => {
    const where = [m.lang.toUpperCase(), m.day ? `day ${m.day}` : '', m.patient ?? '', m.place].filter(Boolean).join(' · ');
    out.push('', `${i + 1}. [${LABEL[m.why]}] ${where}`);
    if (m.text) out.push(`   text: ${m.text}`);
    if (m.note) out.push(`   note: ${m.note.replace(/\s*\n\s*/g, ' / ')}`);
    if (m.text) out.push(`   keys: ${m.keys.length ? m.keys.slice(0, MAX_KEYS).join(', ') + (m.keys.length > MAX_KEYS ? ` (+${m.keys.length - MAX_KEYS})` : '') : '?'}`);
  });
  return out.join('\n') + '\n';
}

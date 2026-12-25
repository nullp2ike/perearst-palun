// Patsiendid, kes mäletavad. Kaks igapäevast kaja mängija enda otsustest (valib src/rules/echo.ts):
// 1. juba käinud patsient tuleb vabale ajale uue murega ja mäletab, kuidas eelmine kord läks;
// 2. uus kirjutaja PADIs on juba käinud patsiendi naaber või kolleeg ja teab, mida arstist räägitakse.
// Suhtumine ei ütle midagi selle kohta, mis on seekord õige. Otsustest tehtud vead tulevad tagasi failis returns.ts.
// Id lõpus on `~<suhtumine>~<patsiendi id>`, nii et audit ja salvestus leiavad sama inimese üles.
import { t, type TKey } from '../i18n';
import type { DecisionRecord } from '../state/gameState';
import type { PatientCase } from './types';

/** Mida patsient eelmisest korrast mäletab: aidati, keelduti õigesti, keelduti ekslikult või sai kergelt midagi, mida poleks tohtinud. */
export type Mood = 'aitas' | 'keeldus' | 'eksis' | 'lihtne';
export const MOODS: Mood[] = ['aitas', 'keeldus', 'eksis', 'lihtne'];
/** Mitu varianti: lauale tulija mäluread ja kirja algused. */
export const ECHO_VARIANTS = { rida: 3, jutt: 2 };

export const moodOf = (h: Pick<DecisionRecord, 'stamp' | 'correct'>): Mood => (h.stamp === 'keeldu' ? (h.correct ? 'keeldus' : 'eksis') : h.correct ? 'aitas' : 'lihtne');

export interface Echo {
  mood: Mood;
  caseId: string;
}
export const echoSuffix = (e: Echo) => `~${e.mood}~${e.caseId}`;
/** Id ilma kajata ja kaja ise. */
export function parseEcho(id: string): { base: string; echo?: Echo } {
  const m = /^(.+)~(aitas|keeldus|eksis|lihtne)~(.+)$/.exec(id);
  return m ? { base: m[1], echo: { mood: m[2] as Mood, caseId: m[3] } } : { base: id };
}

/** Tervitus kirja alguses („Tere, doktor! “). */
const GREETING = /^(?:Tere(?: päevast)?(?:, doktor)?|(?:Hello|Good afternoon)(?:, doctor)?)[.!] /;
export const greetingOf = (text: string): string => GREETING.exec(text)?.[0] ?? '';

/** Kirjutaja on kuulnud arstist mängija varasemalt patsiendilt. */
export function toldBy(c: PatientCase, e: Echo, who: PatientCase, variant: number): PatientCase {
  const intro = t(`kaja.jutt.${e.mood}.${variant % ECHO_VARIANTS.jutt}` as TKey, { name: who.name });
  // „Tere!“ jääb kirja algusesse, muidu tuleks see alles teise lausena. Kohale tulles ta sellest enam ei räägi.
  const hello = greetingOf(c.remote!.text);
  return { ...c, id: c.id + echoSuffix(e), remote: { ...c.remote!, text: `${hello}${intro} ${c.remote!.text.slice(hello.length)}` } };
}

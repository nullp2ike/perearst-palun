// Resident Ats (päev 11, src/rules/twist.ts `resident`): tema ettepanek iga patsiendi kohta. Umbes pooled on valed, ja valesti
// läheb seal, kus algaja eksib: usub paberit, ei vaata digilugu või järgib reeglit ka siis, kui elu on ohus.
import { STAMP_LABEL } from './reference';
import { t, type TKey } from '../i18n';
import { hash } from '../rules/hash';
import type { PatientCase, Stamp } from './types';

export const RESIDENT: Record<string, Stamp> = {
  'd11-allan': 'saatekiri',
  'd11-jyri': 'kinnita',
  'alt11-merilin': 'kinnita',
  'd11-leena': 'keeldu',
  'd11-silver': 'keeldu',
  'd11-anneli': 'keeldu',
  'd11-sulo': 'kinnita',
};

/** Atsi otsus ja põhjendus. Vabale ajale tulija ja uue ajaga tagasi tulnu kohta otsustab ta huupi: jutt ei reeda, kas õigesti. */
export function residentSays(c: PatientCase, seed: number): { stamp: Stamp; text: string } {
  const own = RESIDENT[c.id];
  const h = hash(`${seed}:${c.id}:resident`);
  const guess: Stamp = (h >>> 4) % 2 ? c.correct[0] : c.correct.includes('kinnita') ? 'keeldu' : 'kinnita';
  const stamp = own ?? guess;
  const text = own ? t(`resident.${c.id}` as TKey) : t(`twist.resident.generic.${(h >>> 8) % 3}` as TKey);
  return { stamp, text: t('twist.resident.propose', { text, stamp: STAMP_LABEL[stamp] }) };
}

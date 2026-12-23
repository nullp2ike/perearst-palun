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

/** Mida Ats päeval 11 õppis: `oppis` (parandasid ta vead), `pimesi` (kinnitasid need), `poolik` (muu). Lipp seatakse päeva lõpus. */
export type Taught = 'oppis' | 'poolik' | 'pimesi';
export const TAUGHT_FLAG: Record<Taught, string> = { oppis: 'ats_oppis', poolik: 'ats_poolik', pimesi: 'ats_pimesi' };
export const residentLevel = (flags: string[]): Taught =>
  flags.includes(TAUGHT_FLAG.oppis) ? 'oppis' : flags.includes(TAUGHT_FLAG.pimesi) ? 'pimesi' : 'poolik';

/** Päev 25: tema õige ja vale tempel iga patsiendi kohta. */
const BACK: Record<string, { oige: Stamp; vale?: Stamp }> = {
  'd25-vello': { oige: 'keeldu', vale: 'kinnita' },
  'd25-tiiu': { oige: 'kinnita' },
  'd25-urmet-tagasi': { oige: 'keeldu', vale: 'kinnita' },
  'd25-maarja': { oige: 'kinnita', vale: 'keeldu' },
  'alt25-oliver': { oige: 'kinnita', vale: 'keeldu' },
  'd25-raissa': { oige: 'kiirabi', vale: 'kinnita' },
  'd25-evely': { oige: 'kinnita', vale: 'keeldu' },
  'd25-olavi': { oige: 'saatekiri', vale: 'kinnita' },
  'alt25-anette': { oige: 'saatekiri', vale: 'kinnita' },
  'd25-kalju': { oige: 'kinnita', vale: 'keeldu' },
  'd25-elvi': { oige: 'keeldu', vale: 'saatekiri' },
};
export const BACK_IDS = Object.keys(BACK);
/** Kelle kohta ta eksib. Ka hästi õpetatud Ats eksib vahel: allkirja annab ikka arst. */
export const BACK_WRONG: Record<Taught, string[]> = {
  oppis: ['d25-olavi', 'alt25-anette'],
  poolik: ['d25-olavi', 'alt25-anette', 'd25-kalju', 'd25-vello', 'd25-maarja', 'alt25-oliver'],
  pimesi: BACK_IDS.filter((id) => BACK[id].vale),
};
/** Mitu korda kaheksast on huupi otsus õige. */
const GUESS_RIGHT: Record<Taught, number> = { oppis: 7, poolik: 4, pimesi: 2 };

/** Atsi otsus ja põhjendus; `taught` on olemas päeval, mil ta tagasi tuleb. Vabale ajale tulija ja uue ajaga tagasi tulnu kohta otsustab ta huupi: jutt ei reeda, kas õigesti. */
export function residentSays(c: PatientCase, seed: number, taught?: Taught): { stamp: Stamp; text: string } {
  const h = hash(`${seed}:${c.id}:resident`);
  const say = (stamp: Stamp, text: string) => ({ stamp, text: t('twist.resident.propose', { text, stamp: STAMP_LABEL[stamp] }) });
  if (taught && BACK[c.id]) {
    const side = BACK_WRONG[taught].includes(c.id) ? 'vale' : 'oige';
    return say(BACK[c.id][side]!, t(`resident.tagasi.${c.id}.${side}` as TKey));
  }
  if (!taught && RESIDENT[c.id]) return say(RESIDENT[c.id], t(`resident.${c.id}` as TKey));
  const right = taught ? (h >>> 4) % 8 < GUESS_RIGHT[taught] : (h >>> 4) % 2 === 1;
  return say(right ? c.correct[0] : c.correct.includes('kinnita') ? 'keeldu' : 'kinnita', t(`twist.resident.generic.${(h >>> 8) % 3}` as TKey));
}

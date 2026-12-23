// Arsti enda kõned: kellele saab täna helistada ja mida öeldakse. Kai ja Mia vahetuvad päeviti (iga kord uus jutt),
// paarispäevadel saab helistada veel kellelegi, kellega tuleb midagi otsustada. Tekstid: src/i18n/*/content/outcalls.ts.
import { t } from '../i18n';
import { isCold } from '../rules/family';
import { hash } from '../rules/hash';
import type { GameState } from '../state/gameState';
import type { PromiseId } from './promises';
import type { Effects } from './types';

export interface ExtraOption {
  min: number;
  effects: Effects;
  /** Vastus on lubadus: suurem osa mõjust selgub õhtul (content/promises.ts). */
  promise?: PromiseId;
}

/** Iga kõne kaks vastust: aeg ja mõju. */
export const EXTRA_CALLS = {
  ema: [{ min: 12, effects: { burnout: -4 } }, { min: 4, effects: {}, promise: 'ema' }],
  apteek: [{ min: 10, effects: { budget: 12 } }, { min: 4, effects: { burnout: -1 } }],
  omanik: [{ min: 6, effects: { money: 12, burnout: 2 } }, { min: 10, effects: { trust: 1, listSize: 3 } }],
  kursakaaslane: [{ min: 12, effects: { burnout: -4 } }, { min: 8, effects: { auditRisk: -3 } }],
  labor: [{ min: 5, effects: { budget: 12, burnout: 2 } }, { min: 8, effects: { listSize: 3 } }],
  raamatukogu: [{ min: 8, effects: {}, promise: 'raamatukogu' }, { min: 4, effects: { listSize: 2 } }],
  raadio: [{ min: 10, effects: { listSize: 7, burnout: 3 } }, { min: 4, effects: { burnout: -2 } }],
  juuksur: [{ min: 4, effects: {}, promise: 'juuksur' }, { min: 4, effects: { burnout: -1 } }],
  itabi: [{ min: 12, effects: { auditRisk: -4 } }, { min: 4, effects: { burnout: -1 } }],
  lasteaed: [{ min: 4, effects: { burnout: -3, money: -12 } }, { min: 4, effects: {}, promise: 'kringel' }],
  pank: [{ min: 12, effects: { money: 15, burnout: 3 } }, { min: 4, effects: { burnout: -2 } }],
  postkontor: [{ min: 4, effects: { budget: 12, trust: -1 } }, { min: 4, effects: { budget: 12, money: -8 } }],
  valenumber: [{ min: 4, effects: { trust: 1, burnout: -1, money: -10 } }, { min: 8, effects: { listSize: 4 } }],
  kooliode: [{ min: 12, effects: { listSize: 6 } }, { min: 6, effects: { money: 12, burnout: 3 } }],
  koristaja: [{ min: 12, effects: { auditRisk: -4 } }, { min: 4, effects: { auditRisk: 3, burnout: -2 } }],
} as const satisfies Record<string, readonly [ExtraOption, ExtraOption]>;
export type ExtraCallId = keyof typeof EXTRA_CALLS;
export const EXTRA_CALL_IDS = Object.keys(EXTRA_CALLS) as ExtraCallId[];

export interface ExtraCall {
  id: ExtraCallId;
  who: string;
  text: string;
  options: { label: string; reply: string; min: number; effects: Effects; promise?: PromiseId }[];
}

/** `maieAway`: Maie on haige või lahkunud. Siis teeb asja ära asendusõde ja Maie usaldus ei muutu. */
export function extraCall(id: ExtraCallId, maieAway = false): ExtraCall {
  // `Ode` lause alguses, `ode` lause sees.
  const who = maieAway ? { Ode: t('eri.asendusode.algus'), ode: t('eri.asendusode.sees') } : { Ode: 'Maie', ode: 'Maie' };
  return {
    id,
    who: t(`eri.${id}.who`),
    text: t(`eri.${id}.text`),
    options: ([0, 1] as const).map((i) => {
      const o: ExtraOption = EXTRA_CALLS[id][i];
      const { trust, ...rest } = o.effects;
      return { ...o, effects: maieAway ? rest : o.effects, label: t(`eri.${id}.${i}.label`, who), reply: t(`eri.${id}.${i}.reply`, who) };
    }),
  };
}

const EVENING_DATES: ExtraCallId[] = ['juuksur', 'raamatukogu'];
/** Paarispäevad pärast 11. päeva, mil võib olla õhtune vastuvõtt (teisipäev, neljapäev). Vt `EVENING` (rules/evening.ts). */
export const CLINIC_DAYS: ReadonlySet<number> = new Set([12, 14, 22, 24]);

/** Paarispäevade lisakõne: igas mängus oma järjekord, mängu jooksul ei kordu keegi. */
export function todaysExtraCall(day: number, seed = 0, maieAway = false): ExtraCall | undefined {
  if (day % 2) return undefined;
  const order = [...EXTRA_CALL_IDS].sort((a, b) => hash(`eri:${seed}:${a}`) - hash(`eri:${seed}:${b}`));
  // Viimasel päeval lubadusi ei anta: pärastlõunal on kuulamine, õhtu tuleb alles pärast seda.
  const calm = order.filter((id) => !EXTRA_CALLS[id].some((o: ExtraOption) => o.promise)).at(-1)!;
  order.push(...order.splice(order.indexOf(calm), 1));
  // Juuksur ootab kell viis ja raamatukogu kell kaheksa: õhtuse vastuvõtu päevadele neid ei panda.
  for (const id of EVENING_DATES) {
    const at = order.indexOf(id);
    if (!CLINIC_DAYS.has(2 * at + 2)) continue;
    const swap = order.findIndex((x, i) => !CLINIC_DAYS.has(2 * i + 2) && !EVENING_DATES.includes(x) && i < order.length - 1);
    [order[at], order[swap]] = [order[swap], order[at]];
  }
  return extraCall(order[(day / 2 - 1) % order.length], maieAway);
}

/** Kes on täna kodus telefoni juures: paarituil päevil Kai, paarispäevil Mia; kui kodus on mure, siis ka see, kelle mure on. */
export function homeContacts(day: number, f: GameState['family']): ('kai' | 'mia')[] {
  const kai = day % 2 === 1 || isCold(f) || f.hungry > 0;
  const mia = day % 2 === 0 || !!f.childSick;
  return [...(kai ? (['kai'] as const) : []), ...(mia ? (['mia'] as const) : [])];
}

export const HOME_LINES = 15;
const homeLine = (day: number) => Math.floor((day - 1) / 2) % HOME_LINES;
export const kaiLine = (day: number): string => t(`outcall.kaiOk.${homeLine(day)}` as 'outcall.kaiOk.0');
/** Nõrga sideme korral on Kai jutt lühike. */
export const COOL_LINES = 3;
export const kaiCoolLine = (day: number): string => t(`outcall.kaiCool.${homeLine(day) % COOL_LINES}` as 'outcall.kaiCool.0');
export const miaLine = (day: number): string => t(`outcall.miaOk.${homeLine(day)}` as 'outcall.miaOk.0');
export const MAIE_EXTRAS = 10;
export const maieExtra = (day: number): string => t(`outcall.maieExtra.${(day - 1) % MAIE_EXTRAS}` as 'outcall.maieExtra.0');
export const PATIENT_LINES = 8;
export const patientLine = (day: number, name: string): string =>
  t(`outcall.patientReply.${(day - 1) % PATIENT_LINES}` as 'outcall.patientReply.0', { name });

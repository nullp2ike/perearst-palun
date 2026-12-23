// Kuupäevakõned: keegi mainib õhtul kuupäeva ja arst peab õigel päeval ise helistama. Mäng ei tuleta seda meelde.
import { t } from '../i18n';
import type { Effects, Look } from './types';
import type { GameState } from '../state/gameState';

interface DateCallRule {
  /** Selle päeva õhtul kuuleb arst kuupäeva; järgmisest päevast on number telefonis. */
  hint: number;
  /** Õige päev. */
  day: number;
  /** Kõne käib ainult siis, kui lipp on seatud (varasema otsuse tagajärg). */
  ifFlag?: string;
  voice: Pick<Look, 'age' | 'sex'>;
  /** Mõju õigel päeval ja hilinenult. */
  effects: Effects;
  late?: Effects;
}

export const DATE_CALLS = {
  merle: { hint: 4, day: 6, voice: { sex: 'N', age: 'noor' }, effects: { listSize: 2, burnout: -1 }, late: { listSize: 1 } },
  virve: { hint: 8, day: 12, voice: { sex: 'N', age: 'kesk' }, effects: { listSize: 2, burnout: -2 }, late: { listSize: 1 } },
  hermiine: { hint: 11, day: 14, voice: { sex: 'N', age: 'vana' }, effects: { burnout: -4, bond: 2 }, late: { burnout: -1 } },
  urmas: { hint: 9, day: 16, ifFlag: 'urmas_paastetud', voice: { sex: 'M', age: 'kesk' }, effects: { listSize: 2, burnout: -2 }, late: { listSize: 1 } },
  endel: { hint: 20, day: 23, ifFlag: 'endel_ravile', voice: { sex: 'M', age: 'vana' }, effects: { burnout: -4 }, late: { burnout: -1 } },
  arvo: { hint: 18, day: 27, voice: { sex: 'M', age: 'kesk' }, effects: { listSize: 2, burnout: -2 }, late: { listSize: 1 } },
} satisfies Record<string, DateCallRule>;

export type DateCallId = keyof typeof DATE_CALLS;
export const DATE_CALL_IDS = Object.keys(DATE_CALLS) as DateCallId[];
export const dateCall = (id: DateCallId): DateCallRule => DATE_CALLS[id];

/** Nii mitu tööpäeva pärast õiget päeva saab veel hilinenult helistada. */
export const DATE_CALL_LATE = 2;
/** Kõne aeg minutites: päris jutuajamine ja liiga vara tehtud kõne. */
export const DATE_CALL_COST = { talk: 6, early: 2 };

const doneFlag = (id: DateCallId) => `helistatud:${id}`;
export const dateCallWho = (id: DateCallId) => t(`kp.${id}.who`);
const concerns = (id: DateCallId, s: Pick<GameState, 'flags'>) => {
  const f = dateCall(id).ifFlag;
  return !f || s.flags.includes(f);
};

/** Kelle number on täna telefonis: kuupäev on kuuldud, jutt räägitud ei ole ja väga hilja veel ei ole. */
export function openDateCalls(day: number, s: Pick<GameState, 'flags'>): DateCallId[] {
  return DATE_CALL_IDS.filter((id) => day > dateCall(id).hint && day <= dateCall(id).day + DATE_CALL_LATE && concerns(id, s) && !s.flags.includes(doneFlag(id)));
}

export interface DateCallTalk {
  when: 'early' | 'day' | 'late';
  reply: string;
  min: number;
  effects: Effects;
}

/** Mis juhtub, kui sellel päeval helistada. Vara helistades jääb õige päev alles. */
export function dateCallTalk(id: DateCallId, day: number): DateCallTalk {
  const c = dateCall(id);
  if (day < c.day) return { when: 'early', reply: t(`kp.${id}.early`), min: DATE_CALL_COST.early, effects: {} };
  const when = day === c.day ? 'day' : 'late';
  return { when, reply: t(`kp.${id}.${when}`), min: DATE_CALL_COST.talk, effects: { ...(when === 'day' ? c.effects : c.late), flag: doneFlag(id) } };
}

/** Õhtused read: vihje kuupäevaga ja ununenud kõne tagajärg. */
export function dateCallNotes(s: Pick<GameState, 'day' | 'flags'>): string[] {
  return [
    ...DATE_CALL_IDS.filter((id) => s.day === dateCall(id).hint && concerns(id, s)).map((id) => t(`kp.${id}.hint`)),
    ...openDateCalls(s.day, s).filter((id) => s.day === dateCall(id).day + DATE_CALL_LATE).map((id) => t(`kp.${id}.missed`)),
  ];
}

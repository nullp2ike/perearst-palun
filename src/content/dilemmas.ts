// Nädala raske valik: üks kõne sisetelefonist, kus ükski vastus pole vale ega päris hea. Trahvi ega viga sellest ei tule.
// Tagajärg selgub kahe päeva pärast õhtul ja räägib alati ka sellest, kes ilma jäi. Kolmas valik aitab mõlemat, aga selle
// maksab arst ise (väsimus või raha).
import { t, type TKey } from '../i18n';
import type { Effects, PhoneCall } from './types';

interface Dilemma {
  key: string;
  day: number;
  atMinute: number;
  /** Alates päevast 17 võib Maie olla lahkunud: siis helistab registratuur. */
  from: 'maie' | 'laud';
  effects: [Effects, Effects, Effects];
  ignored: Effects;
}

export const DILEMMAS: Dilemma[] = [
  { key: 'uksaeg', day: 3, atMinute: 110, from: 'maie', effects: [{ listSize: -1 }, { listSize: -1 }, { listSize: 2, burnout: 4 }], ignored: { burnout: 2 } },
  { key: 'maiepraam', day: 8, atMinute: 120, from: 'maie', effects: [{ trust: 5, listSize: -3 }, { trust: -4, listSize: 2 }, { trust: 4, burnout: 5 }], ignored: { burnout: 2 } },
  { key: 'aastalopp', day: 10, atMinute: 100, from: 'maie', effects: [{ listSize: -1 }, { listSize: -1 }, { listSize: 2, money: -40 }], ignored: { burnout: 2 } },
  { key: 'viimanepudel', day: 13, atMinute: 150, from: 'maie', effects: [{ listSize: -1 }, { listSize: -1 }, { listSize: 2, burnout: 4, money: -10 }], ignored: { burnout: 2 } },
  { key: 'koduvisiit', day: 20, atMinute: 260, from: 'laud', effects: [{ listSize: -1 }, { listSize: -1 }, { listSize: 2, burnout: 5 }], ignored: { burnout: 2 } },
  { key: 'voodikoht', day: 24, atMinute: 100, from: 'laud', effects: [{ listSize: -1 }, { listSize: -1 }, { listSize: 2, burnout: 5 }], ignored: { burnout: 3 } },
  { key: 'nimistukoht', day: 28, atMinute: 100, from: 'laud', effects: [{ listSize: 3, burnout: 1 }, { listSize: 1 }, { listSize: 4, burnout: 4, auditRisk: 4 }], ignored: { burnout: 2 } },
];
/** Mitme päeva pärast tagajärg selgub. */
export const DILEMMA_LATER = 2;
export const dilemmaFlag = (key: string, option: number) => `valik:${key}:${option}`;

export const dilemmaCalls = (day: number): PhoneCall[] =>
  DILEMMAS.filter((d) => d.day === day).map((d) => {
    const x = (k: string) => t(`valik.${d.key}.${k}` as TKey);
    return {
      dilemma: true,
      atMinute: d.atMinute,
      caller: t(d.from === 'maie' ? 'valik.maie' : 'valik.laud'),
      topic: x('topic'),
      text: x('text'),
      options: d.effects.map((e, i) => ({ label: x(`${i}.label`), reply: x(`${i}.reply`), effects: { ...e, flag: dilemmaFlag(d.key, i) } })),
      ignore: { effects: d.ignored, note: x('ignore') },
      cost: 3,
    };
  });

/** Õhtused tagajärjed: nähtavad alates päevast `from`, igaüks üks kord. */
export const DILEMMA_NOTES = DILEMMAS.flatMap((d) => d.effects.map((_, i) => ({ flag: dilemmaFlag(d.key, i), from: Math.min(29, d.day + DILEMMA_LATER), text: () => t(`valik.${d.key}.${i}.later` as TKey) })));

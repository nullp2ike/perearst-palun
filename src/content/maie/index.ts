// Kohvipausid õde Maiega. Iga jutt on kahes osas: Maie räägib midagi (`tell`) ja mõni päev hiljem saab arst näidata,
// et ta kuulas (`recall`). Punktid ja järjekord: src/rules/maie.ts. Reeglid tekstile: docs/CONTENT.md „Maie".
import { t } from '../../i18n';
import type { TKey } from '../../i18n';

/** `hea`: kuulas või mäletas · `neutraalne` · `halb`: lükkas kõrvale või ajas segi. Mängijale ei näidata. */
export type CoffeeResult = 'hea' | 'neutraalne' | 'halb';

export interface CoffeeReply {
  text: string;
  reply: string;
  result: CoffeeResult;
}

export interface CoffeePart {
  text: string;
  options: CoffeeReply[];
}

export interface CoffeeTalk {
  id: string;
  /** Esimene päev, mil Maie seda räägib. */
  from: number;
  /** Esimene päev, mil seda saab meenutada (lisaks `COFFEE.recallAfter` päevale pärast rääkimist). */
  recallFrom?: number;
  tell: CoffeePart;
  recall: CoffeePart;
}

type Order = [CoffeeResult, CoffeeResult, CoffeeResult];

/** Vastuste järjekord ekraanil: õige vastus ei tohi olla alati samas kohas. */
const part = (key: string, order: Order): CoffeePart => ({
  text: t(`${key}.text` as TKey),
  options: order.map((result) => ({ text: t(`${key}.${result}` as TKey), reply: t(`${key}.${result}Reply` as TKey), result })),
});
const talk = (id: string, from: number, tell: Order, recall: Order, recallFrom?: number): CoffeeTalk => ({
  id,
  from,
  ...(recallFrom ? { recallFrom } : {}),
  tell: part(`maie.${id}.tell`, tell),
  recall: part(`maie.${id}.recall`, recall),
});

export const COFFEE_TALKS: CoffeeTalk[] = [
  talk('filtrid', 2, ['neutraalne', 'hea', 'halb'], ['halb', 'neutraalne', 'hea']),
  talk('koor', 4, ['hea', 'halb', 'neutraalne'], ['neutraalne', 'hea', 'halb']),
  talk('lapselaps', 6, ['halb', 'neutraalne', 'hea'], ['halb', 'hea', 'neutraalne']),
  // Tööaastapäev on 12. jaanuar (päev 17).
  talk('kringel', 8, ['neutraalne', 'halb', 'hea'], ['hea', 'neutraalne', 'halb'], 17),
  talk('katus', 10, ['halb', 'hea', 'neutraalne'], ['neutraalne', 'halb', 'hea']),
  talk('pipett', 13, ['hea', 'neutraalne', 'halb'], ['neutraalne', 'hea', 'halb']),
  talk('kaardid', 18, ['neutraalne', 'halb', 'hea'], ['hea', 'halb', 'neutraalne']),
  talk('toompea', 21, ['halb', 'hea', 'neutraalne'], ['halb', 'neutraalne', 'hea']),
];

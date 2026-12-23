// Usaldus õde Maiega. Kasvab sellest, kuidas arst temaga räägib ja patsiente kohtleb; mängija numbrit ei näe, ainult
// seda, kuidas Maie räägib ja aitab. Abi on piiratud (kord päevas), et töö jääks raskeks.
import { COFFEE_TALKS, type CoffeePart, type CoffeeResult, type CoffeeTalk } from '../content/maie';
import type { DayContent, PatientCase, Tool } from '../content/types';
import { t } from '../i18n';
import { addTrust, type GameState } from '../state/gameState';

export const TRUST = {
  /** Kolleeg: vihje enne mõnda patsienti · partner: üks mõõtmine päevas · sõber: „mis sa arvad?". */
  levels: [20, 45, 70],
  tell: { hea: 4, neutraalne: 1, halb: -4 } satisfies Record<CoffeeResult, number>,
  recall: { hea: 7, neutraalne: 1, halb: -2 } satisfies Record<CoffeeResult, number>,
  /** Õige otsus patsiendi kohta, kelle eest Maie hoiatas. */
  heeded: 1,
  /** Päev, mil keegi ei jäänud ootama. */
  cleanDay: 1,
  /** Iga äge patsient, kes jäi abita (päevas kõige rohkem `unseenMax`). */
  unseen: -2,
  unseenMax: -4,
  /** Altkäemaks (mitte väike tänukink). */
  bribe: -8,
};
/** Sellest usaldusest räägib Maie MegaKliiniku pakkumisest päev varem ja jääb väiksema palgatõusuga (päev 16). */
export const TRUST_EARLY = TRUST.levels[1];
/** Sellest vähemaga (alguses on usaldust `TRUST_START`) küsib ta päeval 17 jäämise eest palju rohkem. */
export const TRUST_LOW = 6;

export const COFFEE = {
  /** Mängu-minutit. */
  minutes: 10,
  /** Enne kella 11 (minutit päeva algusest) Maie pausi ei paku: hommikul on rahvas ukse taga. */
  from: 3 * 60,
  /** Nii mitu päeva pärast rääkimist saab juttu meenutada. */
  recallAfter: 3,
};
/** Mida Maie oskab ootesaalis ise mõõta. */
export const NURSE_TOOLS: Tool[] = ['kraadiklaas', 'vererohk', 'pulsoks', 'streptotest', 'kiirtest'];
/** Maie arvamuse küsimine võtab natuke aega. */
export const THINK_MINUTES = 2;

/** Õde Maie läks MegaKliinikusse ja pole tagasi: tema asemel on agentuuri õde. */
export const maieLeft = (s: Pick<GameState, 'flags'>): boolean => s.flags.includes('maie_lahkus') && !s.flags.includes('maie_tagasi');

export type MaieLevel = 0 | 1 | 2 | 3;
export const maieLevel = (s: Pick<GameState, 'trust'>): MaieLevel => TRUST.levels.filter((x) => s.trust >= x).length as MaieLevel;

export interface Coffee {
  talk: CoffeeTalk;
  /** Meenutamine (mitte uus jutt). */
  recall: boolean;
  part: CoffeePart;
}

/** Tänane kohvijutt: enne meenutamine, siis järgmine uus jutt. `undefined`, kui Maiel pole täna midagi rääkida. */
export function todaysCoffee(s: Pick<GameState, 'coffee'>, day: number): Coffee | undefined {
  const due = COFFEE_TALKS.find((x) => {
    const c = s.coffee[x.id];
    return c && !c.recalled && day >= Math.max(c.day + COFFEE.recallAfter, x.recallFrom ?? 0);
  });
  if (due) return { talk: due, recall: true, part: due.recall };
  // Jutt, mille meenutamine on seotud kindla päevaga, peab tulema enne seda päeva (tööaastapäeva ei saa hiljem ette kuulutada).
  const next = COFFEE_TALKS.find((x) => !s.coffee[x.id] && day >= x.from && !(x.recallFrom && day >= x.recallFrom));
  return next && { talk: next, recall: false, part: next.tell };
}

/** Arsti vastus kohvijutule. Tagastab Maie vastuse. */
export function answerCoffee(s: GameState, day: number, c: Coffee, i: number): string {
  const o = c.part.options[i];
  if (c.recall) s.coffee[c.talk.id].recalled = true;
  else s.coffee[c.talk.id] = { day };
  addTrust(s, (c.recall ? TRUST.recall : TRUST.tell)[o.result]);
  return o.reply;
}

/**
 * „Maie, mis sa arvad?": ta näitab, kust tasub veel vaadata, aga ei ütle vastust. Tuleb juhtumi vastuolust; kui seda
 * pole, saadab ta reegleid lugema (see on siis alati tõsi, ükskõik mis on õige tempel).
 */
export function secondLook(c: PatientCase, day: DayContent, used: ReadonlySet<Tool> = new Set()): string {
  const facts = (c.discrepancies ?? []).flatMap((d) => d.facts);
  const doc = c.documents.filter((d) => d.kind !== 'id').find((d) => d.fields.some((f) => f.fact && facts.includes(f.fact))) ?? c.documents.find((d) => (d.photo && facts.includes('id.foto')) || d.fields.some((f) => f.fact && facts.includes(f.fact)));
  if (doc) return t('maie.think.doc', { title: doc.title });
  if (day.digilugu && (facts.includes('kindlustus') || c.digilugu?.some((e) => e.fact && facts.includes(e.fact)))) return t('maie.think.record');
  if (Object.entries(c.exam ?? {}).some(([tool, e]) => e.fact && facts.includes(e.fact) && day.tools.includes(tool as Tool) && !used.has(tool as Tool))) return t('maie.think.exam');
  if (c.followUps?.some((f) => f.fact && facts.includes(f.fact))) return t('maie.think.ask');
  if (facts.length) return t('maie.think.listen');
  return t('maie.think.rules');
}

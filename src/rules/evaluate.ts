import type { Diagnosis, Effects, PatientCase, Stamp } from '../content/types';
import { t } from '../i18n';

export interface Decision {
  stamp: Stamp;
  diagnosis?: Diagnosis;
  /** Kas arst tegi gripi kiirtesti. */
  fluTested?: boolean;
}

export interface Verdict {
  correct: boolean;
  fee: number;
  reason?: string;
  effects: Effects[];
}

/** Iga saatekiri maksab Tervisekassa eelarvest. */
export const REFERRAL_COST = 60;
export const VISIT_FEE = 6;

const fluPositive = (c: PatientCase) => c.exam?.kiirtest?.fact === 'exam.gripp';

/** „Gripp" vajab positiivset kiirtesti. Kui viirusnakkusega patsiendi test on positiivne, on „Gripp" sama õige kui „Viirusnakkus". */
function diagnosisOk(c: PatientCase, d: Decision): boolean {
  if (d.diagnosis === 'gripp' && fluPositive(c) && (c.diagnosis === 'gripp' || c.diagnosis === 'viirus')) return !!d.fluTested;
  return d.diagnosis === c.diagnosis;
}

export function evaluate(c: PatientCase, d: Decision, diagnosisRequired: boolean): Verdict {
  const stampOk = c.correct.includes(d.stamp);
  // Diagnoosi kontrollime ainult siis, kui päev seda nõuab ja juhtumil on diagnoos
  // ning otsus pole keeldumine (simulandile keeldumine ei vaja diagnoosi).
  const needDiag = diagnosisRequired && !!c.diagnosis && d.stamp !== 'keeldu';
  const diagOk = !needDiag || diagnosisOk(c, d);
  const correct = stampOk && diagOk;

  const effects: Effects[] = [];
  if (correct) {
    if (c.onCorrect) effects.push(c.onCorrect);
  } else if (stampOk) {
    // Õige tempel, vale diagnoos: patsient sai õiget abi (lugu läheb edasi nagu õige otsuse puhul),
    // aga paberid on valesti — hoiatus/trahv, tasu ja boonused jäävad saamata.
    if (c.onCorrect?.flag) effects.push({ flag: c.onCorrect.flag });
  } else if (c.onWrong) {
    effects.push(c.onWrong);
  }
  const stampFx = c.onStamp?.[d.stamp];
  if (stampFx) effects.push(stampFx);
  if (d.stamp === 'saatekiri') effects.push({ budget: -REFERRAL_COST });

  let reason: string | undefined;
  if (!correct) {
    const untested = d.diagnosis === 'gripp' && !d.fluTested && fluPositive(c);
    reason = stampOk && !diagOk ? t(untested ? 'eval.untested' : 'eval.wrongDx', { reason: c.wrongReason }) : c.wrongReason;
  }
  return { correct, fee: correct ? VISIT_FEE : 0, reason, effects };
}

/** Papers Please stiilis: esimesed kaks viga päevas on hoiatused, edasi trahv. */
export function citationFine(mistakeIndex: number): number {
  return mistakeIndex < 2 ? 0 : 20;
}

export function factPairKey(a: string, b: string): string {
  return [a, b].sort().join('|');
}

export function findDiscrepancy(c: PatientCase, a: string, b: string) {
  const key = factPairKey(a, b);
  return c.discrepancies?.find((x) => factPairKey(x.facts[0], x.facts[1]) === key);
}

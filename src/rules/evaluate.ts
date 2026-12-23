import type { Diagnosis, Effects, PatientCase, Stamp, Tool } from '../content/types';
import { t } from '../i18n';
import { EKONSULT_COST } from './inbox';
import { DIFFICULTY } from './difficulty';

export interface Decision {
  stamp: Stamp;
  diagnosis?: Diagnosis;
  /** Vahendid, mida arst sellel patsiendil kasutas. */
  tools?: Tool[];
}

export interface Verdict {
  correct: boolean;
  reason?: string;
  effects: Effects[];
  /** Õige tempel ja diagnoos, aga kinnitav test jäi tegemata. */
  untested?: true;
}

/** Uuringu (röntgen, MRT, analüüs) hind perearsti uuringufondist. Eriarsti saatekiri fondi ei kuluta. */
export const TEST_COST = 60;

/** Kas SAATEKIRI on uuring (maksab uuringufondist) või eriarsti saatekiri (maksab Tervisekassa). */
export function referralKind(c: PatientCase): 'uuring' | 'eriarst' | 'vaimne' {
  return c.referral ?? (c.documents.some((d) => d.kind === 'saatekiri_soov') ? 'eriarst' : 'uuring');
}

/** Diagnoosid, mida tohib panna alles pärast positiivset kiirtesti. */
const CONFIRMED_BY: Partial<Record<Diagnosis, { tool: Tool; positive: string }>> = {
  gripp: { tool: 'kiirtest', positive: 'exam.gripp' },
  angiin: { tool: 'streptotest', positive: 'exam.strept' },
};

/** Kas test oleks olnud positiivne, aga jäi tegemata. */
function untested(c: PatientCase, d: Decision): boolean {
  const by = d.diagnosis && CONFIRMED_BY[d.diagnosis];
  return !!by && c.exam?.[by.tool]?.fact === by.positive && !d.tools?.includes(by.tool);
}

function diagnosisOk(c: PatientCase, d: Decision): boolean {
  if (untested(c, d)) return false;
  // Lehe jaoks piisab „Viirusnakkusest", aga positiivse testiga on ka „Gripp" õige.
  if (d.diagnosis === 'gripp' && c.diagnosis === 'viirus') return c.exam?.kiirtest?.fact === 'exam.gripp';
  return d.diagnosis === c.diagnosis;
}

/** Mitu eurot see otsus uuringufondist võtab. */
export function fundCost(c: PatientCase, stamp: Stamp): number {
  if (stamp === 'saatekiri' && referralKind(c) === 'uuring') return TEST_COST;
  return stamp === 'ekonsult' && c.correct.includes('ekonsult') ? EKONSULT_COST : 0;
}

export function evaluate(c: PatientCase, d: Decision, diagnosisRequired: boolean): Verdict {
  const stampOk = c.correct.includes(d.stamp);
  // Diagnoosi kontrollime ainult siis, kui päev seda nõuab ja juhtumil on diagnoos
  // ning otsus pole keeldumine (simulandile keeldumine ei vaja diagnoosi).
  const needDiag = diagnosisRequired && !!c.diagnosis && d.stamp !== 'keeldu' && d.stamp !== 'ekonsult';
  const diagOk = !needDiag || diagnosisOk(c, d);
  const correct = stampOk && diagOk;

  const effects: Effects[] = [];
  if (correct) {
    if (c.onCorrect) effects.push(c.onCorrect);
  } else if (stampOk) {
    // Õige tempel, vale diagnoos: patsient sai õiget abi (lugu läheb edasi nagu õige otsuse puhul),
    // aga paberid on valesti — hoiatus/trahv ja boonused jäävad saamata.
    if (c.onCorrect?.flag) effects.push({ flag: c.onCorrect.flag });
  } else if (c.onWrong) {
    effects.push(c.onWrong);
  }
  const stampFx = c.onStamp?.[d.stamp];
  if (stampFx) effects.push(stampFx);
  if (d.stamp === 'saatekiri' && referralKind(c) === 'uuring') effects.push({ budget: -TEST_COST });
  // Tagasi lükatud e-konsultatsiooni (polnud näidustust või analüüs puudus) eest Tervisekassa ei maksa.
  if (d.stamp === 'ekonsult' && stampOk) effects.push({ budget: -EKONSULT_COST });

  const noTest = !correct && stampOk && untested(c, d);
  return { correct, reason: correct ? undefined : mistakeReason(c, d, noTest), effects, ...(noTest ? { untested: true as const } : {}) };
}

/** Miks otsus oli vale: vale tempel, vale diagnoos või tegemata test (`noTest`). */
export function mistakeReason(c: PatientCase, d: Pick<Decision, 'stamp' | 'diagnosis'>, noTest: boolean): string {
  if (!c.correct.includes(d.stamp)) return c.wrongReason;
  return t(!noTest ? 'eval.wrongDx' : d.diagnosis === 'gripp' ? 'eval.untestedFlu' : 'eval.untestedStrep', { reason: c.wrongReason });
}

/** Papers Please stiilis: esimesed kaks viga päevas on hoiatused, edasi trahv. */
export function citationFine(mistakeIndex: number, freeWarnings = DIFFICULTY.tavaline.freeWarnings): number {
  return mistakeIndex < freeWarnings ? 0 : 20;
}


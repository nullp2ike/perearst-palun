// Ooteajad ja uued ajad. Tervisekassa nõue: äge mure samal päeval, muu 5 tööpäeva jooksul.
import { DAYS } from '../content/days';
import type { DayContent, Diagnosis, PatientCase } from '../content/types';
import type { GameState } from '../state/gameState';
import { inPersonView } from './inbox';
import { isSickNote } from '../content/helpers';

/** Mängija saab ootesaalis istujale ise uue aja anda alates sellest päevast (samal päeval tulevad ka ilma ajata tulijad). */
export const RESCHEDULE_FROM_DAY = 8;
/** Kauem kui nii mitu tööpäeva ootamist: patsient lahkub nimistust ja kaebab Tervisekassale. */
export const MAX_WAIT_DAYS = 5;
/** Iga järgmine edasilükkamine (esimene uus aeg on tasuta). */
export const POSTPONE_PENALTY = -2;
/** Patsient, kes ootas üle `MAX_WAIT_DAYS` tööpäeva: lahkub nimistust ja kaebus tõstab auditi riski. */
export const WAITED_TOO_LONG = { listSize: -10, auditRisk: 5 };

/** Diagnoosid, mis tähendavad ägedat haigust. */
const ACUTE_DX: Diagnosis[] = ['viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'angiin', 'kurnatus'];
/** Kuupäev nii mitme päeva sees enne visiiti teeb juhtumi kuupäevatundlikuks (nt 30 päeva reegel, 48 tunni reegel). */
const DATE_WINDOW = 10;

/** Kuupäevad juhtumi paberites ja digiloos (DD.MM.YYYY või YYYY-MM-DD). */
function datesIn(c: PatientCase): number[] {
  // Taotluse alguskuupäev (vaikimisi visiidi päev) ei tee juhtumit kuupäevatundlikuks; töövõimetusleht on äge niikuinii.
  const documents = c.documents.map((d) => ({ ...d, fields: d.fields.filter((f) => f.fact !== 'avaldus.alates') }));
  const text = JSON.stringify([documents, c.digilugu, c.lines, c.exam, c.followUps]);
  const out: number[] = [];
  for (const m of text.matchAll(/(\d{2})\.(\d{2})\.(\d{4})/g)) out.push(Date.parse(`${m[3]}-${m[2]}-${m[1]}`));
  for (const m of text.matchAll(/\d{4}-\d{2}-\d{2}/g)) out.push(Date.parse(m[0]));
  return out;
}

/**
 * Kas patsient peab saama abi samal päeval. Juhtum võib seda ise öelda (`acute`); muidu on äge:
 * kiirabi, äge diagnoos, palavik, töövõimetusleht (algab visiidi päeval) ja juhtum, mille õige otsus
 * sõltub kuupäevast (paberitel on kuupäev viimase 10 päeva seest).
 */
export function isAcute(c: PatientCase, date: string): boolean {
  if (c.acute !== undefined) return c.acute;
  if (c.walkIn) return c.walkIn.sameDay;
  if (c.correct.includes('kiirabi')) return true;
  if (c.diagnosis && ACUTE_DX.includes(c.diagnosis)) return true;
  if (c.documents.some(isSickNote)) return true;
  if (c.exam?.kraadiklaas?.fact) return true;
  const day = Date.parse(date);
  return datesIn(c).some((d) => d <= day && day - d <= DATE_WINDOW * 86_400_000);
}

const dmy = (date: string) => date.split('-').reverse().join('.');

/** Uue aja saanud patsient tänases järjekorras. `original` on juhtum nii, nagu see oli tema esimesel päeval. */
export interface RebookedPatient {
  patient: PatientCase;
  original: PatientCase;
  /** Päev, mil ta esimest korda ootama jäi (ooteaja arvestus). */
  since: number;
}

/**
 * Hommikul: eelmisel tööpäeval uue aja saanud patsiendid. Ilma ajata tulija märge võetakse maha (tal on nüüd aeg)
 * ja taotluse alguskuupäev, mis oli tema esimese päeva kuupäev, saab tänase kuupäeva.
 */
export function rebookedCases(s: GameState, today: DayContent): RebookedPatient[] {
  return s.rebooked.flatMap((r) => {
    for (const d of DAYS) {
      const original = d.patients.find((p) => p.id === r.caseId);
      if (!original) continue;
      const [from, to] = [dmy(d.date), dmy(today.date)];
      const documents = original.documents.map((doc) => ({
        ...doc,
        fields: doc.fields.map((f) => (f.fact === 'avaldus.alates' && f.value === from ? { ...f, value: to } : f)),
      }));
      const again = r.started ? { onArrive: undefined, bribe: undefined } : {};
      return [{ patient: { ...inPersonView(original), walkIn: undefined, documents, ...again }, original, since: r.since }];
    }
    return [];
  });
}

/** Mitu tööpäeva on patsient oodanud, kui ta saab uue aja järgmiseks tööpäevaks. */
export function waitedDays(since: number, today: number): number {
  return today + 1 - since;
}

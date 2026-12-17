// Haruldane sündmus: patsient on kirja pandud, aga ei ilmu kohale.
import type { Effects, PatientCase } from '../content/types';
import { t } from '../i18n';
import { hash } from './hash';

/** Tasakaalustamiseks. */
export const NO_SHOW = {
  /** Esimesed päevad on õppimiseks: seal tulevad kõik. */
  fromDay: 3,
  /** Mitmel protsendil päevadest keegi ei ilmu (kõige rohkem üks patsient päevas). */
  chance: 20,
  /** Kui kaua oodatakse, enne kui kutsutakse järgmine (mängu-minutites). */
  wait: 5,
};

export interface NoShowReason {
  text: string;
  effects?: Effects;
}

export const REASONS: NoShowReason[] = [
  { text: t('noshow.unustas') },
  { text: t('noshow.buss') },
  { text: t('noshow.lumi') },
  { text: t('noshow.internet') },
  { text: t('noshow.vaikus') },
  { text: t('noshow.kohv'), effects: { burnout: -2 } },
  { text: t('noshow.mega'), effects: { listSize: -1 } },
];

export interface NoShow {
  patient: PatientCase;
  reason: NoShowReason;
}

/** Kas mõni mõju jätab jälje loosse (lipp või tõend)? */
const leavesTrace = (e: Effects | undefined) => !!e && (!!e.flag || !!e.evidence || !!e.allies);

/** Puududa võib ainult kõrvaltegelane, kellel on aeg: ilma ajata tulijad, loo tegelased, kingid, tõendid ja hädaolukorrad jõuavad alati kohale. */
export function canMiss(p: PatientCase): boolean {
  if (p.walkIn || p.hesitant || p.recurring || p.ifFlag || p.ifNotFlag || p.onArrive || p.bribe || p.correct.includes('kiirabi')) return false;
  if (p.documents.some((d) => d.evidence)) return false;
  const effects = [p.onCorrect, p.onWrong, ...Object.values(p.onStamp ?? {}), ...(p.followUps ?? []).map((f) => f.effects), ...(p.discrepancies ?? []).map((d) => d.onFound)];
  return !effects.some(leavesTrace);
}

/**
 * Kes täna ei ilmu (enamasti mitte keegi). Sõltub ainult mängu seemnest ja päevast, nii et lehe uuesti
 * laadimine tulemust ei muuda. Seeme 0: puudujaid pole.
 */
export function pickNoShow(seed: number, day: number, patients: PatientCase[]): NoShow | undefined {
  if (!seed || day < NO_SHOW.fromDay) return undefined;
  const roll = (what: string, n: number) => hash(`${seed}:${day}:${what}`) % n;
  if (roll('kas', 100) >= NO_SHOW.chance) return undefined;
  const pool = patients.filter(canMiss);
  if (!pool.length) return undefined;
  return { patient: pool[roll('kes', pool.length)], reason: REASONS[roll('miks', REASONS.length)] };
}

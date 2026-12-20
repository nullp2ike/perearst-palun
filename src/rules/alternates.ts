import type { DayContent, PatientCase } from '../content/types';
import { hash } from './hash';

/**
 * Mängu seeme valib igal päeval iga kõrvaltegelase ja tema varupatsientide seast ühe. Sama seemnega mäng on
 * alati sama (lehe uuesti laadimine ei muuda midagi); seeme 0 (testid) mängib alati algset päeva.
 */
export function todaysCases(day: DayContent, seed: number): PatientCase[] {
  const alts = day.alternates ?? [];
  if (!seed || !alts.length) return day.patients;
  return day.patients.map((p) => {
    const options = [p, ...alts.filter((a) => a.alternateOf === p.id)];
    return options[hash(`${seed}:${day.day}:alt:${p.id}`) % options.length];
  });
}

/** Testide jaoks: päev, kus iga varupatsient on oma algse juhtumi asemel. */
export function withAllAlternates(day: DayContent): DayContent {
  const alts = day.alternates ?? [];
  return { ...day, patients: day.patients.map((p) => alts.find((a) => a.alternateOf === p.id) ?? p), alternates: [] };
}

/** Päeva kõik võimalikud juhtumid (algsed ja varupatsiendid): id järgi otsimiseks. */
export function allCases(day: DayContent): PatientCase[] {
  return [...day.patients, ...(day.alternates ?? [])];
}

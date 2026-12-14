import { ARCS } from '../arcs';
import { withStartDates } from '../helpers';
import type { DayContent, PatientCase } from '../types';
import { day01 } from './day01';
import { day02 } from './day02';
import { day03 } from './day03';
import { day04 } from './day04';
import { day05 } from './day05';

/** Lisab päeva järjekorda ja kõnede hulka korduvate tegelaste lood. */
function withArcs(day: DayContent): DayContent {
  const patients = [...day.patients];
  ARCS.flatMap((a) => a.visits)
    .filter((v) => v.day === day.day)
    .sort((a, b) => (a.slot ?? Infinity) - (b.slot ?? Infinity))
    .forEach((v) => patients.splice(Math.min(v.slot ?? Infinity, patients.length), 0, v));
  const calls = [...day.calls, ...ARCS.flatMap((a) => a.calls ?? []).filter((c) => c.day === day.day)];
  return { ...day, patients, calls };
}

const RAW = [day01, day02, day03, day04, day05];

// Alates päevast 2 on taotlusel alguskuupäev (vt reegel tagantjärele lehtede kohta).
export const DAYS: DayContent[] = RAW.map(withArcs).map((d) => (d.day >= 2 ? withStartDates(d) : d));

/** Juhtum id järgi (nt auditi jaoks salvestatud otsuse juurde). */
export function findCase(id: string): PatientCase | undefined {
  for (const d of DAYS) {
    const c = d.patients.find((p) => p.id === id);
    if (c) return c;
  }
  return undefined;
}

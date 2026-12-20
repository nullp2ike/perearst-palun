// Kuu kokkuvõte mängu lõpus: päevade lõpuseisud, erilised päevad ja kõige kallimad vead (joonis: scenes/monthChart.ts).
import { DAYS, findCase } from '../content/days';
import type { PatientCase, Twist } from '../content/types';
import type { DayResult } from './session';
import type { DecisionRecord, DayLog, GameState } from '../state/gameState';

/** Lisab päeva `s.day` õhtuse lõpuseisu (sama päeva vana kirje asendub, nt päeva uuesti mängides). */
export function logDay(s: GameState, r: Pick<DayResult, 'fines'>): void {
  const entry: DayLog = { day: s.day, money: s.money, burnout: s.burnout, list: s.listSize, fines: r.fines, audits: s.audits };
  s.log = [...(s.log ?? []).filter((x) => x.day < s.day), entry];
}

export type MonthMarker = { day: number; kind: 'twist'; twist: Twist } | { day: number; kind: 'audit' };

/** Erilised päevad ja auditipäevad, mis jäävad logitud päevade sisse. */
export function monthMarkers(log: DayLog[]): MonthMarker[] {
  const out: MonthMarker[] = [];
  log.forEach((x, i) => {
    const twist = DAYS[x.day - 1]?.twist;
    if (twist) out.push({ day: x.day, kind: 'twist', twist });
    if (x.audits > (i ? log[i - 1].audits : 0)) out.push({ day: x.day, kind: 'audit' });
  });
  return out;
}

/** Kui kalliks vale otsus läks: nimistu, läbipõlemine, auditirisk, raha ja loo tagajärg (lipp). */
export function mistakeWeight(c: PatientCase, r: DecisionRecord): number {
  const fx = [c.onWrong, c.onStamp?.[r.stamp]];
  const sum = (k: 'listSize' | 'burnout' | 'auditRisk' | 'money') => fx.reduce((n, e) => n + (e?.[k] ?? 0), 0);
  const story = fx.some((e) => e?.flag) ? 8 : 0;
  return Math.max(0, -sum('listSize')) + 2 * Math.max(0, sum('burnout')) + Math.max(0, sum('auditRisk')) + Math.max(0, -sum('money')) / 2 + story + (r.bribe ? 10 : 0);
}

export interface Mistake {
  record: DecisionRecord;
  patient: PatientCase;
  weight: number;
}

/** Kuu kõige kallimad vead (kuni `n`), raskemad ees; võrdsete puhul varasem päev ees. */
export function worstMistakes(s: Pick<GameState, 'history'>, n = 3): Mistake[] {
  const out: Mistake[] = [];
  for (const record of s.history) {
    if (record.correct || record.interrupted) continue;
    const patient = findCase(record.caseId);
    if (patient) out.push({ record, patient, weight: mistakeWeight(patient, record) });
  }
  return out.sort((a, b) => b.weight - a.weight || a.record.day - b.record.day).slice(0, n);
}

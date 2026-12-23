// Kuu kokkuvõte mängu lõpus: päevade lõpuseisud, erilised päevad ja kõige kallimad vead (joonis: scenes/monthChart.ts).
import { DAYS, findCase } from '../content/days';
import type { PatientCase, Twist } from '../content/types';
import type { DayResult } from './session';
import { mistakeReason } from './evaluate';
import { remoteView } from './inbox';
import { emptyCabinetCase } from './vaccine';
import type { DecisionRecord, DayLog, GameState } from '../state/gameState';

/** Lisab päeva `s.day` õhtuse lõpuseisu (sama päeva vana kirje asendub, nt päeva uuesti mängides). */
export function logDay(s: GameState, r: Pick<DayResult, 'fines'> & Partial<Pick<DayResult, 'unseen' | 'left'>>): void {
  const entry: DayLog = { day: s.day, money: s.money, burnout: s.burnout, list: s.listSize, fines: r.fines, unseen: (r.unseen ?? 0) + (r.left ?? 0) };
  s.log = [...(s.log ?? []).filter((x) => x.day < s.day), entry];
}

export type MonthMarker = { day: number; kind: 'twist'; twist: Twist } | { day: number; kind: 'audit' };

/** Graafiku viimane päev: viimane logitud päev või järgmise päeva hommik, kui audit lõpetas seal mängu. */
export function monthLastDay(s: Pick<GameState, 'log' | 'auditDays'>): number {
  const last = s.log?.at(-1)?.day ?? 0;
  return s.auditDays?.includes(last + 1) ? last + 1 : last;
}

/** Erilised päevad ja auditipäevad graafiku päevade sees. */
export function monthMarkers(s: Pick<GameState, 'log' | 'auditDays'>): MonthMarker[] {
  const log = s.log ?? [];
  if (!log.length) return [];
  const first = log[0].day;
  const last = monthLastDay(s);
  const audits = (s.auditDays ?? []).filter((d) => d >= first && d <= last);
  const out: MonthMarker[] = [];
  for (let day = first; day <= last; day++) {
    const twist = DAYS[day - 1]?.twist;
    if (twist && log.some((x) => x.day === day)) out.push({ day, kind: 'twist', twist });
    if (audits.includes(day)) out.push({ day, kind: 'audit' });
  }
  return out;
}

/** Juhtum nii, nagu arst seda otsustades nägi: kiri, tühja vaktsiinikapi päev või tavaline visiit. */
function asJudged(r: DecisionRecord): PatientCase | undefined {
  const c = findCase(r.caseId);
  if (c?.remote && r.remote) return remoteView(c);
  return c && r.emptyCabinet ? emptyCabinetCase(c) : c;
}

/** Kui kalliks vale otsus läks: nimistu, läbipõlemine, auditirisk, raha ja loo tagajärg (lipp). Õige templi vale diagnoos patsiendile halba ei teinud (vt `evaluate`). */
export function mistakeWeight(c: PatientCase, r: DecisionRecord): number {
  const fx = [c.correct.includes(r.stamp) ? undefined : c.onWrong, c.onStamp?.[r.stamp]];
  const sum = (k: 'listSize' | 'burnout' | 'auditRisk' | 'money') => fx.reduce((n, e) => n + (e?.[k] ?? 0), 0);
  const story = fx.some((e) => e?.flag) ? 8 : 0;
  return Math.max(0, -sum('listSize')) + 2 * Math.max(0, sum('burnout')) + Math.max(0, sum('auditRisk')) + Math.max(0, -sum('money')) / 2 + story + (r.bribe ? 10 : 0);
}

export interface Mistake {
  record: DecisionRecord;
  patient: PatientCase;
  weight: number;
  /** Sama põhjendus, mida arst nägi vea ajal. */
  reason: string;
}

/** Kuu kõige kallimad vead (kuni `n`), raskemad ees; võrdsete puhul varasem päev ees. */
export function worstMistakes(s: Pick<GameState, 'history'>, n = 3): Mistake[] {
  const out: Mistake[] = [];
  for (const record of s.history) {
    if (record.correct || record.interrupted) continue;
    const patient = asJudged(record);
    if (patient) out.push({ record, patient, weight: mistakeWeight(patient, record), reason: mistakeReason(patient, record, !!record.untested) });
  }
  return out.sort((a, b) => b.weight - a.weight || a.record.day - b.record.day).slice(0, n);
}

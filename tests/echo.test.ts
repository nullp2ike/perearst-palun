// Patsiendid, kes mäletavad: vead tulevad tagasi (src/content/returns.ts), tuttavad ja nende soovitatud (src/content/echo.ts).
import { describe, expect, it } from 'vitest';
import { DAYS, findCase } from '../src/content/days';
import { ECHO_VARIANTS, moodOf, MOODS, parseEcho, toldBy } from '../src/content/echo';
import { RETURNS, returnFlag } from '../src/content/returns';
import type { PatientCase, Stamp } from '../src/content/types';
import { et } from '../src/i18n/et';
import { allCases } from '../src/rules/alternates';
import { canReturn, ECHO, returningCaller, todaysMessages } from '../src/rules/echo';
import { evaluate } from '../src/rules/evaluate';
import { DaySession } from '../src/rules/session';
import { newGame, type DecisionRecord } from '../src/state/gameState';

const rec = (caseId: string, day: number, stamp: Stamp, correct: boolean): DecisionRecord => ({ caseId, day, stamp, correct, overBudget: false, bribe: false });
const game = (day: number, history: DecisionRecord[] = [], seed = 7) => ({ ...newGame(seed), day, history });
const PAST = [rec('d2-sander', 2, 'keeldu', false), rec('d1-toomas', 1, 'kinnita', true), rec('d2-liisa', 2, 'kinnita', false), rec('d4-kristel', 4, 'keeldu', true)];
const people = (ses: DaySession): PatientCase[] => [...ses.queue, ...(ses as unknown as { sameDay: PatientCase[] }).sameDay];

describe('vale otsus tuleb tagasi', () => {
  it.each(RETURNS.map((r) => [r.key, r] as const))('%s tuleb tagasi ainult pärast viga', (_key, r) => {
    const first = findCase(r.of)!;
    const again = DAYS[r.day - 1].patients.find((p) => p.ifFlag === returnFlag(r))!;
    expect(again.name).toBe(first.name);
    expect(again.documents[0]).toEqual(first.documents[0]);
    const firstDay = DAYS.find((d) => d.patients.includes(first))!;
    for (const st of r.after) {
      expect(first.correct, r.of).not.toContain(st);
      expect(first.onStamp?.[st]?.flag).toBe(returnFlag(r));
    }
    for (const st of first.correct) expect(first.onStamp?.[st]?.flag).not.toBe(returnFlag(r));
    // Otsus laual → lipp → mõne päeva pärast järjekorras.
    const s = game(firstDay.day, [], 0);
    const ses = new DaySession(s, { ...firstDay, patients: [first], calls: [], twist: undefined });
    ses.next();
    ses.decide(r.after[0], first.diagnosis);
    expect(s.flags).toContain(returnFlag(r));
    s.day = r.day;
    expect(people(new DaySession(s, DAYS[r.day - 1])).map((p) => p.id)).toContain(again.id);
    expect(people(new DaySession(game(r.day, [], 0), DAYS[r.day - 1])).map((p) => p.id)).not.toContain(again.id);
  });
});

describe('tuttav patsient', () => {
  const day = DAYS[7];
  const known = (seed: number) => returningCaller(day, game(8, PAST, seed), [])!;

  it('sama inimene uue murega; suhtumine tuleb eelmisest otsusest ega ütle, mis on seekord õige', () => {
    const seen: Record<string, Set<string>> = {};
    for (let seed = 1; seed <= 300; seed++) {
      const c = known(seed);
      const { mood, caseId } = parseEcho(c.id).echo!;
      const who = findCase(caseId)!;
      expect(mood).toBe(moodOf(PAST.find((h) => h.caseId === caseId)!));
      expect([c.name, c.documents[0]]).toEqual([who.name, who.documents[0]]);
      expect(c.documents[1].fields.find((f) => f.fact === 'avaldus.nimi')!.value).toBe(who.name);
      expect(evaluate(c, { stamp: c.correct[0], diagnosis: c.diagnosis, tools: day.tools }, true).correct, c.id).toBe(true);
      expect(findCase(c.id)).toEqual(c);
      (seen[mood] ??= new Set()).add(c.correct[0]);
    }
    for (const m of MOODS) expect([...(seen[m] ?? [])].sort(), m).toEqual(['keeldu', 'kinnita']);
  });

  it('liiga hiljuti käinu, kiirabiga läinu ega juba meenutatu ei tule', () => {
    const none = [rec('d2-sander', 6, 'kinnita', true), rec('d2-liisa', 2, 'kiirabi', false), rec('d1-toomas', 1, 'kinnita', true), rec('vaba-4-7.kaja~aitas~d1-toomas', 4, 'kinnita', true)];
    expect(returningCaller(day, game(8, none), [])).toBeUndefined();
    expect(returningCaller(day, game(8, []), [])).toBeUndefined();
    for (const c of DAYS.flatMap((d) => allCases(d)).filter(canReturn)) expect([c.recurring, c.remote, c.language, c.condition].filter(Boolean), c.id).toEqual([]);
  });

  it('kindla aja päeval on tuttav järjekorras ja keegi teine ootab vaba aega: visiite on sama palju', () => {
    for (const [d, waits] of Object.entries(ECHO.booked)) {
      expect(Number(d) % ECHO.every).toBe(0);
      const content = DAYS[Number(d) - 1];
      expect(content.patients.some((p) => p.id === waits), waits).toBe(true);
      const base = new DaySession(game(Number(d)), content).queue;
      const queue = new DaySession(game(Number(d), PAST), content).queue;
      expect(queue.filter((p) => parseEcho(p.id).echo)).toHaveLength(1);
      expect(queue).toHaveLength(base.length);
    }
  });
});

describe('jutt levib', () => {
  it('paaritul päeval on üks kirjutaja tuttavalt kuulnud; õige vastus ja kirjade arv ei muutu', () => {
    for (const d of [7, 9, 11, 13]) {
      const plain = todaysMessages(DAYS[d - 1], game(d));
      const told = todaysMessages(DAYS[d - 1], game(d, PAST));
      expect(told).toHaveLength(plain.length);
      const i = told.findIndex((c) => parseEcho(c.id).echo);
      expect(i, `päev ${d}`).toBeGreaterThanOrEqual(0);
      const who = findCase(parseEcho(told[i].id).echo!.caseId)!;
      expect(told[i].remote!.text).toContain(who.name);
      expect(told[i].remote!.text).toContain(plain[i].remote!.text.split(' ').slice(3).join(' '));
      expect(told[i].correct).toEqual(plain[i].correct);
      expect(findCase(told[i].id)).toEqual(told[i]);
    }
  });

  it('iga mälestus ja iga jutt jõuab mängu', () => {
    const letter = todaysMessages(DAYS[8], game(9)).find((c) => c.lines.length)!;
    const who = findCase('d1-toomas')!;
    const text = JSON.stringify([
      ...MOODS.flatMap((mood) => Array.from({ length: ECHO_VARIANTS.jutt }, (_, v) => toldBy(letter, { mood, caseId: who.id }, who, v))),
      ...Array.from({ length: 300 }, (_, seed) => returningCaller(DAYS[7], game(8, PAST, seed + 1), [])),
    ]);
    const keys = Object.keys(et).filter((k) => k.startsWith('kaja.')) as (keyof typeof et)[];
    expect(keys).toHaveLength(MOODS.length * (ECHO_VARIANTS.rida + ECHO_VARIANTS.jutt + 2));
    for (const k of keys) for (const part of et[k].split(/\{\w+\}/)) expect(text.includes(part), k).toBe(true);
  });
});

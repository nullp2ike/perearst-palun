import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { Diagnosis, PatientCase, Stamp } from '../src/content/types';
import { STREP_NEGATIVE, STREP_POSITIVE } from '../src/content/reference';
import { COST, DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const ALL = DAYS.flatMap((day) => day.patients.map((c) => ({ day, c })));

function visit(id: string, test: boolean, stamp: Stamp, diagnosis?: Diagnosis) {
  const { day, c } = ALL.find((x) => x.c.id === id)!;
  const ses = new DaySession(newGame(0), { ...day, patients: [{ ...c, ifFlag: undefined } as PatientCase], calls: [] });
  ses.next();
  const before = ses.minute;
  if (test) {
    ses.useTool('streptotest');
    expect(ses.minute - before).toBe(COST.rapidTest);
  }
  return ses.decide(stamp, diagnosis).verdict;
}

describe('streptotest', () => {
  it('vahend ja diagnoos „Angiin" tulevad koos päeval 16', () => {
    for (const d of DAYS) {
      expect(d.tools.includes('streptotest'), `päev ${d.day}`).toBe(d.day >= 16);
      if (d.diagnoses) expect(d.diagnoses.includes('angiin'), `päev ${d.day}`).toBe(d.day >= 16);
    }
  });

  it('igal valgete katudega patsiendil on testi tulemus ja angiin tähendab positiivset testi', () => {
    for (const { c } of ALL) {
      if (c.exam?.spaatel?.result.includes('valged katud')) expect(c.exam.streptotest, c.id).toBeDefined();
      if (c.diagnosis === 'angiin') expect(c.exam?.streptotest, c.id).toBe(STREP_POSITIVE);
      if (c.exam?.streptotest === STREP_NEGATIVE) expect(c.diagnosis, c.id).not.toBe('angiin');
    }
  });

  it('angiin on õige ainult pärast testi', () => {
    for (const id of ['d16-tiina', 'd17-lisete', 'd20-mattias']) {
      expect(visit(id, true, 'kinnita', 'angiin').correct, id).toBe(true);
      const guess = visit(id, false, 'kinnita', 'angiin');
      expect(guess.correct, id).toBe(false);
      expect(guess.reason).toMatch(/streptotesti/);
      expect(visit(id, true, 'kinnita', 'viirus').correct, id).toBe(false);
    }
  });

  it('negatiivne test: Hugo saab lehe viirusega, Kristiina antibiootikumi ei saa', () => {
    expect(visit('d16-hugo', true, 'kinnita', 'viirus').correct).toBe(true);
    expect(visit('d16-hugo', true, 'kinnita', 'angiin').correct).toBe(false);
    expect(visit('d17-kristiina', true, 'keeldu').correct).toBe(true);
    expect(visit('d17-kristiina', true, 'kinnita', 'angiin').correct).toBe(false);
  });
});

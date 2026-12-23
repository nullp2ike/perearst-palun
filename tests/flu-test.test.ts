import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { Diagnosis, Stamp } from '../src/content/types';
import { isNurseCase } from '../src/content/nurse';
import { COST, DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

/** Paneb patsiendi üksi laua taha ja teeb otsuse. */
function visit(id: string, test: boolean, stamp: Stamp, diagnosis?: Diagnosis) {
  const day = DAYS.find((d) => d.patients.some((p) => p.id === id))!;
  const patients = day.patients.filter((p) => p.id === id);
  // Lihtsad külmetused jõuavad arstini ainult siis, kui õde Maiet pole (src/rules/nurse.ts).
  const s = { ...newGame(0), flags: patients.some(isNurseCase) ? ['maie_lahkus'] : [] };
  const ses = new DaySession(s, { ...day, patients, calls: [] });
  ses.next();
  const before = ses.minute;
  const result = test ? ses.useTool('kiirtest')?.result?.result : undefined;
  if (test) expect(ses.minute - before).toBe(COST.rapidTest);
  return { result, verdict: ses.decide(stamp, diagnosis).verdict };
}

describe('gripi kiirtest', () => {
  it('enne epideemiat ei ole grippi ega kiirtesti, hiljem on mõlemad', () => {
    for (const d of DAYS.filter((x) => x.diagnosis)) {
      expect(d.tools.includes('kiirtest'), `päev ${d.day}: vahend`).toBe(d.day >= 21);
      expect(d.diagnoses!.includes('gripp'), `päev ${d.day}: diagnoos`).toBe(d.day >= 21);
      expect(d.diagnoses, `päev ${d.day}`).toContain('viirus');
    }
  });

  it('haiguslehe jaoks piisab viirusnakkusest, test pole vajalik', () => {
    expect(visit('d21-sirje', false, 'kinnita', 'viirus').verdict.correct).toBe(true);
    expect(visit('d21-sirje', true, 'kinnita', 'viirus').verdict.correct).toBe(true);
  });

  it('gripp on õige ainult pärast positiivset testi', () => {
    expect(visit('d21-sirje', true, 'kinnita', 'gripp').verdict.correct).toBe(true);
    const guess = visit('d21-sirje', false, 'kinnita', 'gripp').verdict;
    expect(guess.correct).toBe(false);
    expect(guess.reason).toMatch(/kiirtesti/);
    expect(visit('d24-kaido', true, 'kinnita', 'gripp').verdict.correct).toBe(false);
  });

  it('viirusevastane ravim vajab testi ja diagnoosi „Gripp"', () => {
    for (const id of ['d21-ilse', 'd21-kadri', 'd22-rein']) {
      expect(visit(id, true, 'kinnita', 'gripp').verdict.correct, id).toBe(true);
      expect(visit(id, false, 'kinnita', 'gripp').verdict.correct, id).toBe(false);
      expect(visit(id, true, 'kinnita', 'viirus').verdict.correct, id).toBe(false);
    }
  });

  it('Siim: negatiivne test, ravimit ei saa', () => {
    expect(visit('d23-siim', true, 'keeldu').result).toMatch(/negatiivne/);
    expect(visit('d23-siim', true, 'keeldu').verdict.correct).toBe(true);
    expect(visit('d23-siim', true, 'kinnita', 'gripp').verdict.correct).toBe(false);
  });

  it('Kalju: test on negatiivne, aga abikaasa gripp on kinnitatud', () => {
    const v = visit('d25-kalju', true, 'kinnita', 'gripp');
    expect(v.result).toMatch(/negatiivne/);
    expect(v.verdict.correct).toBe(true);
  });

  it('märkimata tulemus on negatiivne', () => {
    expect(visit('d21-kirke', true, 'keeldu').result).toMatch(/negatiivne/);
  });
});

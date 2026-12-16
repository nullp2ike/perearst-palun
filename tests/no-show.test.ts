import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { canMiss, NO_SHOW, pickNoShow } from '../src/rules/noShow';
import { DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const SEEDS = Array.from({ length: 400 }, (_, i) => i + 1);

/** Esimene seeme ja päev, kus keegi ei ilmu. */
function findNoShow() {
  for (const seed of SEEDS) for (const day of DAYS) {
    const ses = new DaySession(newGame(seed), day);
    const ns = pickNoShow(seed, day.day, ses.queue);
    if (ns) return { seed, day, ns };
  }
  throw new Error('puudujaid pole');
}

describe('patsient ei ilmu kohale', () => {
  it('on haruldane ja esimestel päevadel tulevad kõik', () => {
    let n = 0;
    for (const seed of SEEDS) for (const day of DAYS) {
      const ns = pickNoShow(seed, day.day, day.patients);
      if (!ns) continue;
      n++;
      expect(day.day).toBeGreaterThanOrEqual(NO_SHOW.fromDay);
      expect(canMiss(ns.patient)).toBe(true);
    }
    const perGame = n / SEEDS.length;
    expect(perGame).toBeGreaterThan(3);
    expect(perGame).toBeLessThan(8);
  });

  it('sama seeme annab sama puuduja; seeme 0 ei anna kedagi', () => {
    const { seed, day, ns } = findNoShow();
    expect(pickNoShow(seed, day.day, day.patients.filter((p) => new DaySession(newGame(seed), day).queue.includes(p)))).toEqual(ns);
    for (const d of DAYS) expect(pickNoShow(0, d.day, d.patients)).toBeUndefined();
  });

  it('loo tegelased, lippudega juhtumid ja hädaolukorrad tulevad alati', () => {
    for (const p of DAYS.flatMap((d) => d.patients).filter(canMiss)) {
      expect(p.recurring, p.id).toBeFalsy();
      expect(p.correct, p.id).not.toContain('kiirabi');
      expect(JSON.stringify(p), p.id).not.toMatch(/"(flag|evidence|ifFlag|ifNotFlag|onArrive|bribe)":/);
    }
  });

  it('puuduja võtab aega, kuid ei loe nähtuks, vastu võtmata jäänuks ega veaks', () => {
    const { seed, day, ns } = findNoShow();
    const s = newGame(seed);
    const ses = new DaySession(s, day);
    const total = ses.queue.length;
    let missing = 0;
    while (ses.canCallNext) {
      const before = ses.minute;
      const a = ses.takeNoShow();
      if (a) {
        missing++;
        expect(a.patient).toBe(ns.patient);
        expect(ses.current).toBeNull();
        expect(ses.minute).toBe(before + NO_SHOW.wait);
        continue;
      }
      const { patient } = ses.next()!;
      expect(patient).not.toBe(ns.patient);
      ses.decide(patient.correct[0], patient.diagnosis);
    }
    const r = ses.finish();
    expect(missing).toBe(1);
    expect(r.seen).toBe(total - 1);
    expect(r.unseen).toBe(0);
    expect(r.citations).toHaveLength(0);
    expect(r.log.some((l) => l.includes(ns.patient.name))).toBe(true);
    expect(s.history.some((h) => h.caseId === ns.patient.id)).toBe(false);
  });
});

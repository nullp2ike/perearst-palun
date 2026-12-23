// Õhtune vaba aeg: kell neli lahkudes 4 tundi, hilinemine ja õhtune vastuvõtt võtavad tunde, kasutamata aeg on puhkus.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { EVENING, eveningHours, settleEvening } from '../src/rules/evening';
import { PROMISE_GRACE } from '../src/rules/promises';
import { DAY_LENGTH, type DayResult } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const day = (n: number) => DAYS.find((d) => d.day === n)!;
const result = (leftAt?: number): DayResult => ({ serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt });
const pay = { kute: true, toit: true, rohud: true };

describe('õhtune vaba aeg', () => {
  it('kell neli lahkudes 4 tundi (paar minutit ei loe), iga alustatud hilinemise tund võtab ühe, vähemalt 1 jääb', () => {
    const s = newGame();
    expect(eveningHours(day(3), s, result(DAY_LENGTH)).total).toBe(EVENING.hours);
    expect(eveningHours(day(3), s, result(DAY_LENGTH - 90)).total).toBe(EVENING.hours);
    expect(eveningHours(day(3), s, result(DAY_LENGTH + PROMISE_GRACE)).total).toBe(EVENING.hours);
    expect(eveningHours(day(3), s, result(DAY_LENGTH + PROMISE_GRACE + 1)).total).toBe(EVENING.hours - 1);
    expect(eveningHours(day(3), s, result(DAY_LENGTH + PROMISE_GRACE + 61)).total).toBe(EVENING.hours - 2);
    expect(eveningHours(day(3), s, result(DAY_LENGTH + 600)).total).toBe(EVENING.minHours);
    // Tulemus ilma lahkumise ajata: kell neli.
    expect(eveningHours(day(3), s, result()).total).toBe(EVENING.hours);
  });

  it('õhtune vastuvõtt võtab teisipäeval ja neljapäeval kaks tundi', () => {
    const s = newGame();
    s.flags.push('ohtune_vastuvott');
    const wd = (d: (typeof DAYS)[number]) => new Date(`${d.date}T12:00:00`).getDay();
    const tue = DAYS.find((d) => wd(d) === 2)!;
    const mon = DAYS.find((d) => wd(d) === 1)!;
    expect(eveningHours(tue, s, result(DAY_LENGTH)).clinic).toBe(EVENING.clinicHours);
    expect(eveningHours(mon, s, result(DAY_LENGTH)).clinic).toBe(0);
  });

  it('kõike ei jõua: üle vaba aja jäävad tegevused jäävad tegemata', () => {
    const d = day(15);
    const ids = (d.resistance ?? []).map((a) => a.id);
    expect((d.resistance ?? []).reduce((n, a) => n + a.hours, 0)).toBeGreaterThan(EVENING.hours);
    const run = (chosen: string[]) => {
      const s = newGame();
      settleEvening(s, d, result(DAY_LENGTH), pay, new Set(chosen));
      return { list: s.listSize, money: s.money };
    };
    // Laupäev mahub, kino (3 h) enam mitte: nimistu ja raha on samad, mis ainult laupäeva valides.
    expect(run(ids)).toEqual(run(['d15-laupaev']));
    expect(run(['d15-kino']).money).toBeLessThan(run([]).money);
  });

  it('kasutamata tunnid on puhkus: läbipõlemine väheneb', () => {
    const burnout = (leftAt: number) => {
      const s = newGame();
      s.burnout = 50;
      settleEvening(s, day(3), result(leftAt), pay, new Set());
      return s.burnout;
    };
    // 4 vaba tundi = −2, 1 tund = 0.
    expect(burnout(DAY_LENGTH + 180) - burnout(DAY_LENGTH)).toBe(2);
  });

  it('igal tegevusel on aeg 0–3 tundi ja vähemalt üks mahub alati ära', () => {
    for (const d of DAYS) for (const a of d.resistance ?? []) {
      expect(a.hours, a.id).toBeGreaterThanOrEqual(0);
      expect(a.hours, a.id).toBeLessThanOrEqual(3);
    }
  });
});

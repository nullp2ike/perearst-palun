import { describe, expect, it } from 'vitest';
import { retryDay, RETRY } from '../src/rules/retry';
import { simulate, sometimesRight, STRATEGIES } from '../src/sim/simulate';
import { newGame, type GameState } from '../src/state/gameState';

const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
/** Mäng, mis lõppes päeval `day`: `f` annab iga õhtu numbrid. */
const ended = (day: number, f: (d: number) => object): GameState => ({ ...newGame(), day, log: range(day).map((d) => ({ day: d, money: 200, burnout: 10, list: 1400, fines: 0, unseen: 0, ...f(d) })) });

describe('lõpuekraani soovitatud päev', () => {
  it('on viimane hommik, mil varu oli veel olemas', () => {
    const s = ended(20, (d) => ({ money: d <= 13 ? 150 : 20 }));
    expect(retryDay(s, 'pankrot', range(20))).toBe(14);
    expect(retryDay(ended(20, (d) => ({ burnout: d <= 12 ? 40 : 90 })), 'labipolemine', range(20))).toBe(13);
  });
  it('ei ole kaotuse eelõhtu ega liiga kaugel', () => {
    expect(retryDay(ended(20, () => ({})), 'pankrot', range(20))).toBe(20 - RETRY.least);
    expect(retryDay(ended(25, () => ({ money: 0 })), 'pankrot', range(25))).toBe(25 - RETRY.back);
    expect(retryDay(ended(2, () => ({ money: 0 })), 'pankrot', range(2))).toBe(1);
  });
  it('kaotatud hääletuse või ühe saatusliku vastuse järel on viimane hommik', () => {
    expect(retryDay(ended(30, () => ({})), 'piirang_kaob', range(30))).toBe(30);
    expect(retryDay(ended(16, () => ({})), 'loobusid', range(16))).toBe(16);
  });
  it('pere lahkumisel enne hoiatust', () => {
    const s = ended(12, () => ({}));
    s.family.warned = { day: 9, bond: 10 };
    expect(retryDay(s, 'pere_lahkus', range(12))).toBe(9 - RETRY.least);
  });
  it('pakub ainult alles olevaid hommikuid', () => {
    expect(retryDay(ended(20, () => ({ money: 0 })), 'pankrot', [15, 18, 20])).toBe(15);
    expect(retryDay(ended(20, () => ({})), 'pankrot', [3, 7, 11])).toBe(7);
  });

  it('soovitatud päevast saab kuu päriselt lõpuni mängida', () => {
    const good = STRATEGIES.find((x) => x.name.startsWith('perfect, careful (30'))!;
    let lost = 0;
    let saved = 0;
    for (let seed = 1; seed <= 16; seed++) {
      const st = sometimesRight(0.8);
      const r = simulate(st, seed);
      if (r.ending === 'jatkub') continue;
      lost++;
      const day = retryDay(r.state, r.ending, range(r.state.day));
      const from = day > 1 ? { ...simulate(st, seed, { days: day - 1 }).state, day } : undefined;
      if (simulate(good, seed, { from }).ending === 'jatkub') saved++;
    }
    expect(lost).toBeGreaterThan(8);
    expect(saved / lost).toBeGreaterThanOrEqual(0.9);
  }, 30_000);
});

// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { DoorShadows } from '../../src/scenes/doorShadows';
import { rng } from '../../src/sim/simulate';

/** Mängib `sec` sekundit ja jätab iga sekundi kohta meelde, mis klaasil on. */
function watch(seed: number, waiting: (sec: number) => number, sec = 300, still = false, open = true) {
  const box = document.createElement('div');
  const shadows = new DoorShadows(box, still, rng(seed));
  const seen: { n: number; view: string }[] = [];
  for (let i = 0; i < sec * 10; i++) {
    shadows.update(waiting(i / 10), i ? 0.1 : 0, open);
    if (i % 10 === 0) seen.push({ n: box.childElementCount, view: box.innerHTML });
  }
  return { box, seen, shadows };
}

describe('varjud ukse taga', () => {
  it('klaasil on vahel palju, vahel vähe ja vahel mitte kedagi', () => {
    const { seen } = watch(1, () => 6);
    const counts = new Set(seen.map((x) => x.n));
    expect(counts.has(0)).toBe(true);
    expect(Math.max(...counts)).toBeGreaterThan(2);
    // Peale ootajate mahub klaasile lahkujaid ja üks möödakäija, aga mitte rahvamassi.
    expect(Math.max(...counts)).toBeLessThanOrEqual(8);
  });

  it('kaks päeva ei liigu ühtemoodi', () => {
    expect(watch(1, () => 6).seen.map((x) => x.view)).not.toEqual(watch(2, () => 6).seen.map((x) => x.view));
  });

  it('pausi ajal seisab kõik paigal', () => {
    const { box, shadows } = watch(3, () => 6, 60);
    const before = box.innerHTML;
    for (let i = 0; i < 600; i++) shadows.update(6, 0);
    expect(box.innerHTML).toBe(before);
  });

  it('kui kedagi ei oota ja maja on kinni, jääb klaas tühjaks', () => {
    const { seen } = watch(4, (s) => (s < 60 ? 5 : 0), 200, false, false);
    expect(seen.slice(90).every((x) => x.n === 0)).toBe(true);
  });

  it('vähendatud liikumisega on varje nii palju kui ootajaid ja nad ei liigu', () => {
    const { seen } = watch(5, (s) => (s < 30 ? 4 : 2), 60, true);
    expect(new Set(seen.slice(0, 30).map((x) => x.view)).size).toBe(1);
    expect(seen[10].n).toBe(4);
    expect(seen[59].n).toBe(2);
  });
});

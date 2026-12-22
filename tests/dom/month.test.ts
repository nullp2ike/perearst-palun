// @vitest-environment happy-dom
// Lõpuekraani kuu graafik (scenes/monthChart.ts).
import { describe, expect, it } from 'vitest';
import { runEnding } from '../../src/scenes/title';
import { fmtMoney } from '../../src/ui';
import { simulate, STRATEGIES } from '../../src/sim/simulate';

const state = () => simulate(STRATEGIES.find((x) => x.name.startsWith('80% right, expert'))!, 1, { difficulty: 'rahulik' }).state;

describe('kuu graafik lõpuekraanil', () => {
  it('kolm joont, märgid ja kallimad vead', () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    const s = state();
    void runEnding(root, 'jatkub', s);
    expect(root.querySelectorAll('.mc-line')).toHaveLength(3);
    expect(root.querySelectorAll('.mc-limit')).toHaveLength(3);
    expect(root.querySelectorAll('.mc-worst li')).toHaveLength(3);
    expect(root.querySelectorAll('.mc-num-dot')).toHaveLength(3);
    expect(root.querySelectorAll('.mc-band-twist').length).toBe(3 * 3);
    expect(root.querySelector('.mc-row[data-key="money"] .mc-head b')!.textContent).toContain(fmtMoney(s.money));
  });

  it('nooleklahvid näitavad päeva numbreid', () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    const s = state();
    void runEnding(root, 'jatkub', s);
    const plots = root.querySelector<HTMLElement>('.mc-plots')!;
    plots.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(root.querySelector('.mc-readout')!.textContent).toMatch(/^(Päev|Day) 1:/);
    plots.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(root.querySelector('.mc-readout')!.textContent).toMatch(/^(Päev|Day) 2:/);
    expect(root.querySelector('.mc-cursor')!.getAttribute('visibility')).toBe('visible');
  });

  it('vanal salvestusel ilma logita graafikut pole', () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    const { log: _log, ...s } = state();
    void runEnding(root, 'jatkub', s);
    expect(root.querySelector('.month')).toBeNull();
    expect(root.querySelector('.ending-stats')).not.toBeNull();
  });
});

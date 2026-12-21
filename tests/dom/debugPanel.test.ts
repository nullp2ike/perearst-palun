// @vitest-environment happy-dom
// Testija paneel: „Kõik tõendid ja tunnistajad" täidab vormi, „Vaikimisi" tühjendab, hoiatus pankrotis mängustiili korral.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDebugPanel } from '../../src/debug/panel';
import { DEFAULT_STRATEGY } from '../../src/debug/build';
import { EVIDENCE, WITNESSES } from '../../src/content/hearing/evidence';
import type { DebugStart } from '../../src/debug/types';

let body: HTMLElement;
const $ = <T extends HTMLElement>(sel: string) => body.querySelector<T>(sel)!;
const field = <T extends HTMLInputElement | HTMLSelectElement>(k: string) => $<T>(`[data-k="${k}"]`);
const settle = async () => {
  await vi.advanceTimersByTimeAsync(200);
};

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  document.body.innerHTML = '<div class="debug-body"></div>';
  body = document.querySelector('.debug-body')!;
});

describe('testija paneel', () => {
  it('„Kõik tõendid ja tunnistajad" seab kuulamise, vaikimisi mängustiili ja lipud; eelvaade näitab kõiki', async () => {
    const start = vi.fn();
    renderDebugPanel(body, start);
    field('strategy').value = '80% right, expert with AI';
    $('.dbg-preset').click();
    await settle();
    expect(field('mode').value).toBe('hearing');
    expect(field('strategy').value).toBe(DEFAULT_STRATEGY);
    expect(field('addFlags').value).toContain('mega_info');
    expect($('.dbg-preview').textContent).toContain(`${EVIDENCE.length}/${EVIDENCE.length}`);
    expect($('.dbg-preview').textContent).toContain(`${WITNESSES.length}/${WITNESSES.length}`);
    expect($('.dbg-warn')).toBeNull();
    $('.btn-debug-start').click();
    const o = start.mock.calls[0][0] as DebugStart;
    expect(o).toMatchObject({ mode: 'hearing', strategy: DEFAULT_STRATEGY });
    expect(o.addFlags).toContain('mega_info');
  });

  it('pankrotti minev mängustiil annab hoiatuse; „Vaikimisi" tühjendab vormi ja unustab eelmise valiku', async () => {
    localStorage.setItem('perearst-palun-debug', JSON.stringify({ mode: 'hearing', strategy: '80% right, follows the AI blindly', seed: 1, addFlags: ['x'], set: { money: 5 } }));
    renderDebugPanel(body, vi.fn());
    await settle();
    expect(field('strategy').value).toBe('80% right, follows the AI blindly');
    expect($('.dbg-warn').textContent).toMatch(/päeval \d+/);
    $('.dbg-reset').click();
    await settle();
    expect(localStorage.getItem('perearst-palun-debug')).toBeNull();
    expect(field('mode').value).toBe('day');
    expect(field('day').value).toBe('1');
    expect(field('strategy').value).toBe(DEFAULT_STRATEGY);
    expect(field('seed').value).toBe('1');
    expect(field('addFlags').value).toBe('');
    expect($<HTMLInputElement>('[data-stat="money"]').value).toBe('');
    expect($('.dbg-warn')).toBeNull();
  });
});

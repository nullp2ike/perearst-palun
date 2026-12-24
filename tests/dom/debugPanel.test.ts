// @vitest-environment happy-dom
// Testija paneel: „Kõik tõendid ja tunnistajad" täidab vormi, „Vaikimisi" tühjendab, hoiatus pankrotis mängustiili korral.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderDebugPanel } from '../../src/debug/panel';
import { openFilmPicker } from '../../src/debug/films';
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

describe('pühade filmide valik', () => {
  it('mängib valitud film valitud piltidega ja tuleb siis valiku juurde tagasi', async () => {
    const closed = vi.fn();
    void openFilmPicker(body).then(closed);
    const film = $<HTMLSelectElement>('.flm-film');
    film.value = 'uusaasta';
    film.dispatchEvent(new Event('change'));
    const post = $<HTMLSelectElement>('[data-shot="0"]');
    expect(post.options).toHaveLength(2);
    // Neljanda pildi variandid algavad sama lausega: loendis on näha see, mis on erinev.
    expect([...$<HTMLSelectElement>('[data-shot="3"]').options].map((o) => o.textContent!.slice(0, 18))).toEqual(['… Sinu praksise ak', '… Siis tuli juhatu', '… Esmaspäeval avav']);
    post.value = 'lahti';
    post.dispatchEvent(new Event('change'));
    $('.flm-play').click();
    expect($('.flm-modal')).toBeNull();
    expect($('.holiday-film .in-caption').textContent).toContain('doktor Kuuse terviseks');
    $('.in-skip').click();
    await vi.advanceTimersByTimeAsync(1000); // film hajub
    expect($<HTMLSelectElement>('.flm-film').value).toBe('uusaasta');
    expect($<HTMLSelectElement>('[data-shot="0"]').value).toBe('lahti');
    $('.flm-close').click();
    await settle();
    expect(closed).toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
  });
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
    localStorage.setItem('perearst-palun-debug', JSON.stringify({ mode: 'hearing', strategy: '80% right, follows the AI blindly', seed: 2, addFlags: ['x'], set: { money: 5 } }));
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

// @vitest-environment happy-dom
// Jutt tähthaaval: read tulevad järjest, nimi ja tõlge on kohe näha, puudutus näitab kõik.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { marking } from '../../src/debug/marking';
import { TYPE_CPS, Typewriter, typingAllowed } from '../../src/typewriter';

let box: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'Date'] });
  document.body.innerHTML = '<div id="box"></div>';
  box = document.getElementById('box')!;
});
afterEach(() => vi.useRealTimers());

const line = (html: string) => {
  const d = document.createElement('div');
  d.innerHTML = html;
  box.appendChild(d);
  return d;
};
/** Kirjutatud tekst ilma nime ja tõlketa. */
const said = (d: HTMLElement) => [...d.childNodes].filter((n) => !(n instanceof HTMLElement && (n.tagName === 'B' || n.classList.contains('tr')))).map((n) => n.textContent).join('');

describe('jutt tähthaaval', () => {
  it('testija märgib tekste: poolik ja ootel rida on kohe terved', () => {
    const tw = new Typewriter();
    const a = line('Tere jälle, kullake.');
    const b = line('Tõin moosi.');
    tw.add(a);
    tw.add(b);
    vi.advanceTimersByTime(60);
    marking.on = true;
    vi.advanceTimersByTime(40);
    marking.on = false;
    expect([a.textContent, b.textContent]).toEqual(['Tere jälle, kullake.', 'Tõin moosi.']);
  });

  it('read ilmuvad järjest ja hääl algab koos reaga', () => {
    const tw = new Typewriter();
    const started: string[] = [];
    const a = line('<b>Hilda:</b> Tere jälle, kullake.<div class="tr">Hello again, dear.</div>');
    const b = line('<b>Hilda:</b> Tõin <span class="fact">moosi</span>.');
    tw.add(a, { skip: 'b, .tr', onStart: () => started.push('a') });
    tw.add(b, { skip: 'b, .tr', onStart: () => started.push('b') });
    // Nimi ja tõlge on kohe näha, jutt mitte.
    expect(a.querySelector('b')!.textContent).toBe('Hilda:');
    expect(a.querySelector('.tr')!.textContent).toBe('Hello again, dear.');
    expect(said(a)).toBe('');
    expect(b.textContent).toBe('Hilda:');
    // Ootel rida on peidus, käimasolev mitte.
    expect(b.classList.contains('typing-wait')).toBe(true);
    expect(a.classList.contains('typing-wait')).toBe(false);
    expect(started).toEqual(['a']);
    vi.advanceTimersByTime(100);
    expect(said(a).length).toBeGreaterThan(0);
    expect(said(a).length).toBeLessThan(' Tere jälle, kullake.'.length);
    expect(a.classList.contains('typing')).toBe(true);
    // Esimene rida lõpeb, alles siis algab teine.
    vi.advanceTimersByTime((1000 * 30) / TYPE_CPS);
    expect(said(a)).toBe(' Tere jälle, kullake.');
    expect(a.classList.contains('typing')).toBe(false);
    expect(started).toEqual(['a', 'b']);
    expect(b.classList.contains('typing-wait')).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(b.textContent).toBe('Hilda: Tõin moosi.');
    // Faktid jäävad klõpsatavateks elementideks.
    expect(b.querySelector('.fact')!.textContent).toBe('moosi');
    expect(tw.busy).toBe(false);
  });

  it('puudutus näitab kogu jutu kohe, ka järjekorras olevad read', () => {
    const tw = new Typewriter();
    const done: string[] = [];
    const a = line('Esimene pikk rida, mis võtab aega.');
    const b = line('Teine rida.');
    tw.add(a, { onDone: () => done.push('a') });
    tw.add(b, { onDone: () => done.push('b') });
    vi.advanceTimersByTime(50);
    tw.finish();
    expect(a.textContent).toBe('Esimene pikk rida, mis võtab aega.');
    expect(b.textContent).toBe('Teine rida.');
    expect(done).toEqual(['a', 'b']);
    expect(tw.busy).toBe(false);
    expect(box.querySelectorAll('.typing')).toHaveLength(0);
  });

  it('eemaldatud rida ei jää järjekorda kinni', () => {
    const tw = new Typewriter();
    const a = line('See patsient lahkus kohe.');
    const b = line('Järgmine.');
    tw.add(a);
    tw.add(b);
    a.remove();
    vi.advanceTimersByTime(1000);
    expect(b.textContent).toBe('Järgmine.');
  });

  it('ainult siis, kui hääled kõlavad ja liikumist pole keelatud', () => {
    expect(typingAllowed(false)).toBe(false);
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce') })) as typeof window.matchMedia;
    expect(typingAllowed(true)).toBe(false);
    window.matchMedia = ((_q: string) => ({ matches: false })) as typeof window.matchMedia;
    expect(typingAllowed(true)).toBe(true);
    window.matchMedia = mm;
  });
});

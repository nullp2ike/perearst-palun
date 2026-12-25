// @vitest-environment happy-dom
// Sissejuhatus: kuus kaadrit, puudutus viib edasi, „Jäta vahele" ja „Alusta" lõpetavad. Heli sätted salvestuvad.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runIntro } from '../../src/scenes/intro';
import { soundControls } from '../../src/scenes/sound';
import { audioSettings, DEFAULT_VOLUME, setAudio } from '../../src/audio';
import { parseSettings } from '../../src/audio/engine';
import { bigText, setBigText } from '../../src/textSize';

let root: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div id="stage"></div>';
  root = document.getElementById('stage')!;
});
afterEach(() => vi.useRealTimers());

describe('sissejuhatus', () => {
  it('„Jäta vahele" lõpetab kohe', async () => {
    const done = runIntro(root);
    expect(root.querySelectorAll('.in-shot').length).toBe(6);
    root.querySelector<HTMLButtonElement>('.in-skip')!.click();
    vi.advanceTimersByTime(500);
    await done;
    expect(root.querySelector('.intro-film')).toBeNull();
  });

  it('puudutus viib järgmisse kaadrisse, viimases on „Alusta"', async () => {
    const done = runIntro(root);
    const on = () => [...root.querySelectorAll('.in-shot')].findIndex((s) => s.classList.contains('on'));
    expect(on()).toBe(0);
    expect(root.querySelector('.in-caption')!.textContent).toContain('Detsember');
    for (let i = 1; i < 6; i++) {
      root.querySelector<HTMLElement>('.in-caption')!.click();
      expect(on()).toBe(i);
    }
    expect(root.querySelector('.in-caption')!.textContent).toContain('Perearstide saatus');
    const start = root.querySelector<HTMLButtonElement>('.in-start')!;
    expect(start.classList.contains('hidden')).toBe(false);
    start.click();
    vi.advanceTimersByTime(500);
    await done;
  });

  it('libistades vasakule tuleb järgmine kaader, paremale eelmine; libistuse klõps ei vii edasi', () => {
    void runIntro(root);
    const scene = root.querySelector<HTMLElement>('.intro-film')!;
    const frame = root.querySelector<HTMLElement>('.in-frame')!;
    Object.defineProperty(frame, 'clientWidth', { value: 300 });
    frame.getBoundingClientRect = () => ({ width: 300 }) as DOMRect;
    const on = () => [...root.querySelectorAll('.in-shot')].findIndex((s) => s.classList.contains('on'));
    const fire = (type: string, x: number, y = 0) => {
      const e = new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true });
      Object.defineProperty(e, 'timeStamp', { value: performance.now() });
      scene.dispatchEvent(e);
    };
    const swipe = (dx: number, dy = 0, end = 'pointerup') => {
      fire('pointerdown', 150);
      fire('pointermove', 150 + dx / 2, dy / 2);
      fire('pointermove', 150 + dx, dy);
      vi.advanceTimersByTime(600);
      fire(end, 150 + dx, dy);
      if (end === 'pointerup') frame.click();
    };
    swipe(-120);
    expect(on()).toBe(1);
    vi.advanceTimersByTime(400);
    expect(root.querySelectorAll('.in-peek').length).toBe(0);
    expect([...root.querySelectorAll<HTMLElement>('.in-shot')].every((s) => !s.style.transform)).toBe(true);
    // Liiga lühike või katkestatud libistus jätab kaadri paika.
    swipe(-30);
    expect(on()).toBe(1);
    swipe(-120, 0, 'pointercancel');
    expect(on()).toBe(1);
    swipe(120);
    expect(on()).toBe(0);
    // Pöidla tee algab üles või alla ja pöörab siis kõrvale: see on ikka libistus. Püstine liigutus ei ole.
    const curve = (dx: number) => {
      fire('pointerdown', 150);
      fire('pointermove', 150 + Math.sign(dx) * 6, 20);
      fire('pointermove', 150 + dx, 40);
      vi.advanceTimersByTime(600);
      fire('pointerup', 150 + dx, 40);
    };
    curve(-120);
    expect(on()).toBe(1);
    curve(120);
    expect(on()).toBe(0);
    swipe(0, 120, 'pointercancel');
    expect(on()).toBe(0);
    // Enne esimest kaadrit ei ole midagi.
    swipe(120);
    expect(on()).toBe(0);
    for (let i = 1; i <= 6; i++) swipe(-120);
    expect(on()).toBe(5);
    expect(root.querySelector('.intro-film')).not.toBeNull();
    expect(root.querySelector('.in-start')!.classList.contains('hidden')).toBe(false);
    swipe(120);
    expect(on()).toBe(4);
    expect(root.querySelector('.in-start')!.classList.contains('hidden')).toBe(true);
    // Pärast libistamist käib film ise edasi.
    vi.advanceTimersByTime(20000);
    expect(on()).toBe(5);
  });

  it('kaader vahetub ka ise', () => {
    void runIntro(root);
    vi.advanceTimersByTime(12000);
    expect(root.querySelectorAll('.in-dots i.on').length).toBeGreaterThan(1);
  });
});

describe('heli sätted', () => {
  const slide = (box: HTMLElement, k: string, n: number) => {
    const input = box.querySelector<HTMLInputElement>(`[data-k="${k}"] .snd-vol`)!;
    input.value = String(n);
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('change'));
  };

  it('muusika, efektide ja häälte valjus on eraldi liuguritel ja jääb meelde', () => {
    setAudio({ music: 0.7, sfx: 0.7, voice: 0.7 });
    const box = soundControls();
    root.appendChild(box);
    const val = (k: string) => box.querySelector(`[data-k="${k}"] .snd-val`)!.textContent;
    expect(val('music')).toBe('70 %');
    slide(box, 'music', 30);
    expect(audioSettings()).toEqual({ music: 0.3, sfx: 0.7, voice: 0.7 });
    expect(val('music')).toBe('30 %');
    expect(JSON.parse(localStorage.getItem('perearst-palun.audio')!)).toEqual({ music: 0.3, sfx: 0.7, voice: 0.7 });
    slide(box, 'sfx', 100);
    expect(audioSettings().sfx).toBe(1);
    // 0 % on väljas.
    slide(box, 'voice', 0);
    expect(audioSettings().voice).toBe(0);
    expect(val('voice')).toBe('väljas');
    expect(box.querySelector('[data-k="voice"]')!.classList.contains('off')).toBe(true);
    expect(box.querySelector('[data-k="voice"] .snd-vol')!.getAttribute('aria-valuetext')).toBe('väljas');
    // Mujal muudetud säte jõuab liugurile.
    setAudio({ voice: 0.5 });
    expect(box.querySelector<HTMLInputElement>('[data-k="voice"] .snd-vol')!.value).toBe('50');
    setAudio({ music: 0.7, sfx: 0.7, voice: 0.7 });
  });

  it('salvestatud valjused jäävad piiridesse, vigased asenduvad vaikimisi valjusega', () => {
    expect(parseSettings('{"music":2,"sfx":-1,"voice":0.4}')).toEqual({ music: 1, sfx: 0, voice: 0.4 });
    expect(parseSettings('katki')).toEqual({ music: DEFAULT_VOLUME, sfx: DEFAULT_VOLUME, voice: DEFAULT_VOLUME });
    expect(parseSettings(null)).toEqual({ music: DEFAULT_VOLUME, sfx: DEFAULT_VOLUME, voice: DEFAULT_VOLUME });
  });

  it('suur kiri lülitub, jääb meelde ja paneb lavale klassi', () => {
    setBigText(false);
    const box = soundControls();
    root.appendChild(box);
    expect(box.querySelectorAll('.snd-vol').length).toBe(3);
    const text = box.querySelector<HTMLButtonElement>('[data-k="text"]')!;
    expect(text.textContent).toContain('väljas');
    text.click();
    expect(bigText()).toBe(true);
    expect(root.classList.contains('big-text')).toBe(true);
    expect(localStorage.getItem('perearst-palun-text')).toBe('1');
    expect(text.textContent).toContain('sees');
    expect(text.getAttribute('aria-pressed')).toBe('true');
    text.click();
    expect(root.classList.contains('big-text')).toBe(false);
    expect(localStorage.getItem('perearst-palun-text')).toBeNull();
  });
});

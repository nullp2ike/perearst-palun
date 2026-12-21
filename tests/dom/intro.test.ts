// @vitest-environment happy-dom
// Sissejuhatus: kuus kaadrit, puudutus viib edasi, „Jäta vahele" ja „Alusta" lõpetavad. Heli lülitid salvestuvad.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runIntro } from '../../src/scenes/intro';
import { soundToggles } from '../../src/scenes/sound';
import { audioSettings, setAudio } from '../../src/audio';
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

  it('kaader vahetub ka ise', () => {
    void runIntro(root);
    vi.advanceTimersByTime(12000);
    expect(root.querySelectorAll('.in-dots i.on').length).toBeGreaterThan(1);
  });
});

describe('heli lülitid', () => {
  it('muusika, efektid ja hääled lülituvad eraldi ja jäävad meelde', () => {
    setAudio({ music: true, sfx: true, voice: true });
    const box = soundToggles();
    root.appendChild(box);
    const music = box.querySelector<HTMLButtonElement>('[data-k="music"]')!;
    expect(music.textContent).toContain('sees');
    music.click();
    expect(audioSettings()).toEqual({ music: false, sfx: true, voice: true });
    expect(music.textContent).toContain('väljas');
    expect(JSON.parse(localStorage.getItem('perearst-palun.audio')!)).toEqual({ music: false, sfx: true, voice: true });
    setAudio({ music: true });
    expect(music.getAttribute('aria-pressed')).toBe('true');
    const voice = box.querySelector<HTMLButtonElement>('[data-k="voice"]')!;
    expect(voice.textContent).toBe('🗨 Patsientide hääled: sees');
    voice.click();
    expect(audioSettings().voice).toBe(false);
    expect(audioSettings().sfx).toBe(true);
    setAudio({ voice: true });
  });

  it('suur kiri lülitub, jääb meelde ja paneb lavale klassi', () => {
    setBigText(false);
    const box = soundToggles();
    root.appendChild(box);
    expect(box.querySelectorAll('.snd-t').length).toBe(4);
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

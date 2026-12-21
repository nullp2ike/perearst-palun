// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { runTitle } from '../../src/scenes/title';
import { DOCTOR_LOOKS, doctorLook } from '../../src/content/doctor';

const click = (root: HTMLElement, sel: string) => root.querySelector<HTMLButtonElement>(sel)!.dispatchEvent(new MouseEvent('click', { detail: 1 }));

describe('uus mäng: arsti välimus', () => {
  it('„Uus mäng" küsib välimust; valik tuleb mängu kaasa', async () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    const done = runTitle(root, false);
    click(root, '.btn-new');
    expect(root.querySelectorAll('.look-pick')).toHaveLength(DOCTOR_LOOKS.length);
    click(root, '.look-pick[data-look="3"]');
    expect(await done).toEqual({ kind: 'new', doctor: 3, difficulty: 'tavaline' });
  });

  it('tempo valik tuleb mängu kaasa', async () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    const done = runTitle(root, false);
    click(root, '.btn-new');
    expect(root.querySelector('.pace-pick[data-pace="tavaline"]')!.getAttribute('aria-pressed')).toBe('true');
    click(root, '.pace-pick[data-pace="rahulik"]');
    expect(root.querySelector('.pace-pick[data-pace="rahulik"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('.pace-pick[data-pace="tavaline"]')!.getAttribute('aria-pressed')).toBe('false');
    click(root, '.look-pick[data-look="0"]');
    expect(await done).toEqual({ kind: 'new', doctor: 0, difficulty: 'rahulik' });
  });

  it('„Tagasi" jätab tiitlisse; salvestuse korral küsitakse enne kinnitust', () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    void runTitle(root, true);
    click(root, '.btn-new');
    expect(root.querySelector('.look-pick')).toBeNull();
    click(root, '.btn-confirm-new');
    expect(root.querySelector('.btn-confirm-new')).toBeNull();
    click(root, '.look-back');
    expect(root.querySelector('.look-modal')).toBeNull();
    expect(root.querySelector('.btn-new')).not.toBeNull();
  });

  it('vana salvestus ilma valikuta saab esimese välimuse', () => {
    expect(doctorLook(undefined)).toBe(DOCTOR_LOOKS[0]);
    expect(doctorLook(99)).toBe(DOCTOR_LOOKS[0]);
  });
});

describe('tiitli sätted ja keel', () => {
  it('tiitlis on üks sätete nupp ja üks keelenupp; sätted avavad muusika, efektide ja suure kirja lülitid', () => {
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    void runTitle(root, false);
    const opts = root.querySelector('.title-opts')!;
    expect(opts.querySelectorAll('.snd-t, .snd-vol, .lang-pick')).toHaveLength(0);
    expect(opts.querySelectorAll('.btn-settings')).toHaveLength(1);
    expect(opts.querySelectorAll('.btn-lang')).toHaveLength(1);
    click(root, '.btn-settings');
    const box = root.querySelector('.sound-modal')!;
    expect([...box.querySelectorAll<HTMLElement>('.snd-row')].map((b) => b.dataset.k)).toEqual(['music', 'sfx', 'voice']);
    expect(box.querySelector<HTMLElement>('.snd-t')!.dataset.k).toBe('text');
    click(root, '.snd-close');
    expect(root.querySelector('.sound-modal')).toBeNull();
  });
});

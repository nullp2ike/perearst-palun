// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { runTitle } from '../../src/scenes/title';
import { recordEnding } from '../../src/collection';
import { canMark, marksCode, readTesterLink } from '../../src/debug/access';
import { doctorInfo, DOCTORS, DOCTOR_LOOKS, doctorLook } from '../../src/content/doctor';

const click = (root: HTMLElement, sel: string) => root.querySelector<HTMLButtonElement>(sel)!.dispatchEvent(new MouseEvent('click', { detail: 1 }));

const open = () => {
  document.body.innerHTML = '<div id="stage"></div>';
  const root = document.getElementById('stage')!;
  const done = runTitle(root, false);
  click(root, '.btn-new');
  return { root, done };
};
const locked = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('.look-pick.locked')].map((b) => b.dataset.doctor);

describe('uus mäng: arst', () => {
  beforeEach(() => localStorage.clear());

  it('alguses on valida kaks arsti; lukus arst ütleb, kuidas ta avaneb, ja temaga alustada ei saa', async () => {
    const { root, done } = open();
    expect(root.querySelectorAll('.look-pick')).toHaveLength(DOCTORS.length);
    expect(locked(root)).toEqual(['keeled', 'valve', 'audiitor', 'kohalik']);
    click(root, '.look-pick[data-doctor="kohalik"]');
    expect(root.querySelector('.look-info')!.textContent).toContain(doctorInfo('kohalik')!.unlock);
    expect(root.querySelector('.look-name')).toBeNull();
    expect(root.querySelector<HTMLButtonElement>('.look-start')!.disabled).toBe(true);
    click(root, '.look-pick[data-doctor="kiire"]');
    expect(root.querySelector('.look-info')!.textContent).toContain(doctorInfo('kiire')!.perk);
    click(root, '.look-start');
    expect(await done).toEqual({ kind: 'new', doctor: 'kiire', name: 'Markus Toots', difficulty: 'tavaline' });
  });

  it('igal arstil on oma riided', () => {
    const outfits = DOCTOR_LOOKS.map((l) => l.outfit);
    expect(outfits).not.toContain(undefined);
    expect(new Set(outfits).size).toBe(DOCTORS.length);
  });

  it('nime saab muuta; tühi nimi jätab vaikimisi nime ja teise arsti vaatamine nime ei kustuta', async () => {
    const type = (root: HTMLElement, v: string) => {
      const i = root.querySelector<HTMLInputElement>('.look-name input')!;
      i.value = v;
      i.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const a = open();
    type(a.root, '  dr. Mari   <b>Maasikas</b> ');
    click(a.root, '.look-pick[data-doctor="kiire"]');
    click(a.root, '.look-pick[data-doctor="kuulaja"]');
    expect(a.root.querySelector('.look-info b b')).toBeNull();
    click(a.root, '.look-start');
    expect((await a.done) as object).toMatchObject({ doctor: 'kuulaja', name: 'Mari <b>Maasikas</b>' });
    const b = open();
    type(b.root, '   ');
    click(b.root, '.look-start');
    expect((await b.done) as object).toMatchObject({ name: 'Karin Luik' });
  });

  it('arstid avanevad mängude lõppudest, ka enne uuendust mängitud mängudest', () => {
    expect(recordEnding('pankrot', [], { correct: 100, seen: 100 }).doctors).toEqual(['keeled']);
    expect(recordEnding('piirang_kaob', [], { correct: 89, seen: 100 }).doctors).toEqual(['valve']);
    expect(recordEnding('piirang_kaob', [], { correct: 90, seen: 100 }).doctors).toEqual(['audiitor']);
    expect(recordEnding('piirang_jaab', [], { correct: 90, seen: 100 }).doctors).toEqual(['kohalik']);
    expect(recordEnding('piirang_jaab', [], { correct: 90, seen: 100 }).doctors).toBeUndefined();
    expect(locked(open().root)).toEqual([]);
    localStorage.setItem('perearst-palun.collection', JSON.stringify({ endings: ['piirang_jaab'], fates: [] }));
    expect(locked(open().root)).toEqual(['audiitor']);
  });

  it('tempo valik tuleb mängu kaasa', async () => {
    const { root, done } = open();
    expect(root.querySelector('.pace-pick[data-pace="tavaline"]')!.getAttribute('aria-pressed')).toBe('true');
    click(root, '.pace-pick[data-pace="rahulik"]');
    expect(root.querySelector('.pace-pick[data-pace="rahulik"]')!.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('.pace-pick[data-pace="tavaline"]')!.getAttribute('aria-pressed')).toBe('false');
    click(root, '.look-start');
    expect((await done) as object).toMatchObject({ doctor: 'kuulaja', difficulty: 'rahulik' });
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

  it('ilma valikuta mäng saab esimese välimuse', () => {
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

describe('testija valikud', () => {
  const visit = (query = '') => {
    history.replaceState(null, '', `/perearst-palun/${query}`);
    readTesterLink();
    document.body.innerHTML = '<div id="stage"></div>';
    const root = document.getElementById('stage')!;
    void runTitle(root, false);
    return !!root.querySelector('.debug-panel');
  };
  beforeEach(() => localStorage.clear());

  it('mängija neid ei näe; `?testija` näitab ja jääb meelde, `?testija=0` peidab', () => {
    expect(visit()).toBe(false);
    expect(visit('?paev=3')).toBe(false);
    expect(visit('?testija')).toBe(true);
    // Aadressiribalt kopeeritud link ei ava valikuid sõbrale.
    expect(location.search).toBe('');
    expect(visit()).toBe(true);
    expect(visit('?testija=0')).toBe(false);
    expect(visit()).toBe(false);
  });

  it('`?margi=kood` lubab ainult tekste märkida: testija valikuid ei näe', () => {
    visit();
    expect(canMark()).toBe(false);
    expect(visit('?margi=arstid-27')).toBe(false);
    expect([canMark(), marksCode(), location.search]).toEqual([true, 'arstid-27', '']);
    expect(visit()).toBe(false);
    expect(canMark()).toBe(true);
    visit('?margi=0');
    expect([canMark(), marksCode()]).toEqual([false, '']);
  });
});

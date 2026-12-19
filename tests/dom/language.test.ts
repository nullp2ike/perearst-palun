// @vitest-environment happy-dom
// Keele valik: esimesel käivitusel küsitakse, valik salvestub; teine keel laeb lehe uuesti. Ingliskeelne mäng.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getLocale, hasChosenLocale, setLocale, t } from '../../src/i18n';
import { languageSwitch, runLanguagePick } from '../../src/scenes/language';
import { fmtMoney } from '../../src/ui';
import { foreignLanguage } from '../../src/content/helpers';

let root: HTMLElement;
const reload = vi.fn();
beforeEach(() => {
  localStorage.clear();
  setLocale('et');
  localStorage.clear();
  document.body.innerHTML = '<div id="stage"></div>';
  root = document.getElementById('stage')!;
  reload.mockReset();
  vi.stubGlobal('location', { ...location, reload });
});
afterEach(() => {
  vi.unstubAllGlobals();
  setLocale('et');
  localStorage.clear();
});

describe('keele valik', () => {
  it('esimesel käivitusel pole keelt valitud', () => {
    expect(hasChosenLocale()).toBe(false);
  });

  it('praeguse keele valik jätkab ilma uuesti laadimata ja salvestub', async () => {
    const done = runLanguagePick(root);
    const btns = [...root.querySelectorAll<HTMLButtonElement>('.lang-pick')];
    expect(btns.map((b) => b.dataset.lang)).toEqual(['et', 'en']);
    btns[0].click();
    await done;
    expect(reload).not.toHaveBeenCalled();
    expect(hasChosenLocale()).toBe(true);
    expect(root.querySelector('.lang-scene')).toBeNull();
  });

  it('teine keel salvestub ja laeb lehe uuesti', () => {
    void runLanguagePick(root);
    root.querySelector<HTMLButtonElement>('[data-lang="en"]')!.click();
    expect(reload).toHaveBeenCalledOnce();
    expect(getLocale()).toBe('en');
    expect(localStorage.getItem('perearst-palun-lang')).toBe('en');
  });

  it('tiitli lüliti näitab praegust keelt ja vahetab', () => {
    const sw = languageSwitch();
    expect(sw.querySelector('[data-lang="et"]')!.getAttribute('aria-pressed')).toBe('true');
    sw.querySelector<HTMLButtonElement>('[data-lang="en"]')!.click();
    expect(reload).toHaveBeenCalledOnce();
    expect(getLocale()).toBe('en');
  });
});

describe('ingliskeelne mäng', () => {
  it('tekstid, raha ja keelebarjäär', () => {
    setLocale('en');
    expect(t('desk.day', { day: 3 })).toBe('Day 3');
    expect(fmtMoney(-40)).toBe('−€40');
    // Inglise keelt rääkiv patsient on ingliskeelses mängus tavaline patsient, vene keelt rääkiv mitte.
    expect(foreignLanguage({ language: 'inglise' })).toBeUndefined();
    expect(foreignLanguage({ language: 'vene' })).toBe('vene');
    setLocale('et');
    expect(fmtMoney(-40)).toBe('−40 €');
    expect(foreignLanguage({ language: 'inglise' })).toBe('inglise');
  });
});

describe('keel ilma salvestuseta', () => {
  it('kui brauser ei salvesta, jääb keel aadressiribale', () => {
    const loc = { href: 'http://x/perearst-palun/', search: '', reload };
    vi.stubGlobal('location', loc);
    const setItem = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    languageSwitch().querySelector<HTMLButtonElement>('[data-lang="en"]')!.click();
    expect(loc.href).toBe('http://x/perearst-palun/?lang=en');
    expect(reload).not.toHaveBeenCalled();
    setItem.mockRestore();
  });
});

describe('?lang aadressis', () => {
  it('salvestatud valik eemaldab ?lang-i, muidu jääks aadressi keel peale', () => {
    const loc = { href: 'http://x/perearst-palun/?lang=en&paev=3', search: '?lang=en&paev=3', reload };
    vi.stubGlobal('location', loc);
    languageSwitch().querySelector<HTMLButtonElement>('[data-lang="et"]')!.click();
    expect(localStorage.getItem('perearst-palun-lang')).toBe('et');
    expect(loc.href).toBe('http://x/perearst-palun/?paev=3');
    expect(reload).not.toHaveBeenCalled();
  });
});

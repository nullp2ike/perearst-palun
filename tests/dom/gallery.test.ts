// @vitest-environment happy-dom
// Lõppude kogu: päris mängu lõpud ja saatused jäävad brauserisse meelde, tiitlis on „🏆 Lõpud" aken.
import { beforeEach, describe, expect, it } from 'vitest';
import { collectionCounts, COLLECTIBLE_ENDINGS, loadCollection, recordEnding } from '../../src/collection';
import { ENDINGS } from '../../src/content/endings';
import { FATES } from '../../src/content/fates';
import { runEnding, runTitle } from '../../src/scenes/title';
import { newGame } from '../../src/state/gameState';

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<div id="stage"></div>';
});
const root = () => document.getElementById('stage')!;
const click = (sel: string) => root().querySelector<HTMLButtonElement>(sel)!.dispatchEvent(new MouseEvent('click', { detail: 1 }));

describe('lõppude kogu', () => {
  it('lõpp ja selle saatused lähevad kogusse üks kord', () => {
    expect(collectionCounts()).toMatchObject({ endings: 0, fates: 0, endingsTotal: COLLECTIBLE_ENDINGS.length });
    expect(recordEnding('piirang_jaab', ['mia_toodud'])).toEqual({ ending: true, fates: 1, doctors: ['keeled', 'valve', 'kohalik'] });
    expect(loadCollection()).toEqual({ endings: ['piirang_jaab'], fates: ['mia:mia_toodud'] });
    // Sama lõpp uuesti: midagi uut ei tule.
    expect(recordEnding('piirang_jaab', ['mia_toodud'])).toEqual({ ending: false, fates: 0 });
    // Teine saatus samale tegelasele loeb.
    expect(recordEnding('piirang_kaob', ['mia_ema'])).toEqual({ ending: true, fates: 1 });
    expect(collectionCounts()).toMatchObject({ endings: 2, fates: 2 });
  });

  it('varajane lõpp ei ava saatusi; demo lõppu „jatkub" ei loeta', () => {
    expect(ENDINGS.pankrot.early).toBe(true);
    expect(recordEnding('pankrot', ['mia_toodud'])).toEqual({ ending: true, fates: 0, doctors: ['keeled'] });
    expect(COLLECTIBLE_ENDINGS).not.toContain('jatkub');
    expect(recordEnding('jatkub', [])).toEqual({ ending: false, fates: 0 });
    expect(recordEnding('olematu', [])).toEqual({ ending: false, fates: 0 });
  });

  it('iga saatus on kogus eristatav ja rikutud salvestus ei murra midagi', () => {
    const keys = FATES.flatMap((f) => f.outcomes.map((o) => `${f.id}:${o.when.join('+')}`));
    expect(new Set(keys).size).toBe(keys.length);
    expect(collectionCounts().fatesTotal).toBe(keys.length);
    localStorage.setItem('perearst-palun.collection', 'katki');
    expect(loadCollection()).toEqual({ endings: [], fates: [] });
    localStorage.setItem('perearst-palun.collection', '{"endings":[1,"pankrot"],"fates":"x"}');
    expect(loadCollection()).toEqual({ endings: ['pankrot'], fates: [] });
  });
});

describe('tiitli „🏆 Lõpud" aken', () => {
  it('esimesel mängul nuppu pole', () => {
    void runTitle(root(), false);
    expect(root().querySelector('.btn-gallery')).toBeNull();
  });

  it('näitab leitud lõppe ja saatusi, ülejäänud on lukus', () => {
    recordEnding('piirang_jaab', ['mia_toodud']);
    void runTitle(root(), false);
    expect(root().querySelector('.btn-gallery')!.textContent).toBe(`🏆 Lõpud 1/${COLLECTIBLE_ENDINGS.length}`);
    click('.btn-gallery');
    const m = root().querySelector('.gallery-modal')!;
    const endings = [...m.querySelectorAll('.gal-ending')];
    expect(endings).toHaveLength(COLLECTIBLE_ENDINGS.length);
    expect(endings.filter((e) => !e.classList.contains('locked')).map((e) => e.querySelector('b')!.textContent)).toEqual([ENDINGS.piirang_jaab.title]);
    expect(m.querySelectorAll('.gal-ending.locked b')[0].textContent).toBe('🔒 ???');
    const mia = [...m.querySelectorAll('.gal-fate')].find((x) => x.textContent!.includes(FATES.find((f) => f.id === 'mia')!.who))!;
    expect(mia.classList.contains('locked')).toBe(false);
    expect(mia.querySelectorAll('.gal-dots i.good')).toHaveLength(1);
    expect(mia.querySelector('.gal-good')!.textContent).toBe(FATES.find((f) => f.id === 'mia')!.outcomes.find((o) => o.when[0] === 'mia_toodud')!.text);
    expect(mia.querySelector('.gal-left')!.textContent).toBe(`Avastamata: ${FATES.find((f) => f.id === 'mia')!.outcomes.length - 1}`);
    // Tegelane, kelle saatust pole veel nähtud, on hall ja ilma tekstita.
    expect(m.querySelectorAll('.gal-fate.locked').length).toBe(FATES.length - 1);
    click('.gal-close');
    expect(root().querySelector('.gallery-modal')).toBeNull();
  });

  it('lõpukaart ütleb, mis kogusse lisandus', () => {
    const s = newGame(1);
    s.flags = ['mia_toodud'];
    const found = recordEnding('piirang_jaab', s.flags);
    void runEnding(root(), 'piirang_jaab', s, [], found);
    expect(root().querySelector('.ending-new')!.textContent).toBe(`🏆 Uus lõpp! Leitud lõppe: 1/${COLLECTIBLE_ENDINGS.length}. Uusi saatusi: 1. 🔓 Uus arst: Eliise Haab. 🔓 Uus arst: Henrik Vaarik. 🔓 Uus arst: Jürgen Tiik.`);
    document.body.innerHTML = '<div id="stage"></div>';
    void runEnding(root(), 'piirang_jaab', s, [], recordEnding('piirang_jaab', s.flags));
    expect(root().querySelector('.ending-new')).toBeNull();
  });
});

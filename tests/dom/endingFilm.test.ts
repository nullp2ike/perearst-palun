// @vitest-environment happy-dom
// Lõpufilmid: igal lõpul ja selle igal tekstivariandil on film; film järgib samu lippe mis lõputekst.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ENDINGS } from '../../src/content/endings';
import { endingFilm, runEndingFilm } from '../../src/scenes/endingFilm';
import { runEnding } from '../../src/scenes/title';
import { FATES } from '../../src/content/fates';
import { newGame } from '../../src/state/gameState';
import { et } from '../../src/i18n/et';

let root: HTMLElement;
beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<div id="stage"></div>';
  root = document.getElementById('stage')!;
});
afterEach(() => vi.useRealTimers());

const specs = Object.entries(ENDINGS).flatMap(([id, e]) => [[id, undefined] as const, ...(e.variants ?? []).map((v) => [id, v.flag] as const)]);
const captions = (id: string, flags: string[]) => endingFilm(id, flags).map((s) => s.caption);

describe('lõpufilm', () => {
  it.each(specs)('%s (%s): 3–4 kaadrit, igal pilt ja tekst', (id, flag) => {
    const film = endingFilm(id, flag ? [flag] : []);
    expect(film.length).toBeGreaterThanOrEqual(3);
    expect(film.length).toBeLessThanOrEqual(4);
    for (const s of film) {
      expect(s.art).toMatch(/^<svg[\s\S]*<\/svg>$/);
      expect(s.art).not.toMatch(/undefined|NaN/);
      expect(s.caption.length).toBeGreaterThan(10);
      // Tõlkimata võti näeks välja nagu „endfilm.x.1".
      expect(s.caption).not.toMatch(/^endfilm\./);
    }
  });

  it('iga tekstivariant muudab ka filmi', () => {
    for (const [id, e] of Object.entries(ENDINGS)) for (const v of e.variants ?? []) expect(captions(id, [v.flag]), `${id}:${v.flag}`).not.toEqual(captions(id, []));
  });

  it('variantide eelisjärjekord on sama mis lõputekstil', () => {
    // piirang_kaob: „keeldus" kaalub üles „kaalumisel", mõlemad kaaluvad üles Hilda surma.
    expect(captions('piirang_kaob', ['hilda_suri', 'loobumine_kaalumisel', 'keeldus_loobumast'])).toEqual(captions('piirang_kaob', ['keeldus_loobumast']));
    expect(captions('piirang_kaob', ['hilda_suri', 'loobumine_kaalumisel'])).toEqual(captions('piirang_kaob', ['loobumine_kaalumisel']));
  });

  it('Hilda ei too moosi, kui ta suri', () => {
    expect(captions('piirang_kaob', []).join(' ')).toContain('Hilda');
    expect(captions('piirang_kaob', ['hilda_suri']).join(' ')).not.toContain('Hilda');
    expect(endingFilm('piirang_kaob', ['hilda_suri']).at(-1)!.art).not.toContain('en-hilda');
    expect(endingFilm('piirang_kaob', []).at(-1)!.art).toContain('en-hilda');
  });

  it('filmi tekstid ei räägi lõputekstile vastu: iga filmi lause tuum on ka lõputekstis', () => {
    // Nimed ja arvud, mis filmis esinevad, peavad olema ka sama variandi lõputekstis.
    for (const [id, flag] of specs) {
      const e = ENDINGS[id];
      const text = (e.variants?.find((v) => v.flag === flag)?.text ?? e.text) + ' ' + e.title;
      for (const c of captions(id, flag ? [flag] : [])) for (const w of c.match(/\b(?:Kai|Mia|Hilda|Leida Tamm|Tartu\w*|Soome|\d[\d ]*\d|\d)\b/g) ?? []) expect(text, `${id}:${flag ?? ''} „${w}"`).toContain(w);
    }
  });

  it('kõik filmivõtmed on kasutusel', () => {
    const used = new Set(specs.flatMap(([id, flag]) => captions(id, flag ? [flag] : [])));
    for (const [k, v] of Object.entries(et)) if (k.startsWith('endfilm.') && k.split('.').length === 3) expect(used.has(v), k).toBe(true);
  });

  it('mängib kaadrid läbi; „Jäta vahele" ja „Edasi" lõpetavad', async () => {
    const done = runEndingFilm(root, 'loobusid');
    const scene = root.querySelector('.end-film.bad')!;
    expect(scene.querySelectorAll('.in-shot').length).toBe(4);
    const on = () => [...root.querySelectorAll('.in-shot')].findIndex((s) => s.classList.contains('on'));
    expect(on()).toBe(0);
    vi.advanceTimersByTime(6100);
    expect(on()).toBe(1);
    root.querySelector<HTMLElement>('.in-caption')!.click();
    root.querySelector<HTMLElement>('.in-caption')!.click();
    expect(on()).toBe(3);
    const next = root.querySelector<HTMLButtonElement>('.in-start')!;
    expect(next.classList.contains('hidden')).toBe(false);
    expect(next.textContent).toBe('Edasi →');
    next.click();
    vi.advanceTimersByTime(500);
    await done;
    expect(root.querySelector('.end-film')).toBeNull();

    const again = runEndingFilm(root, 'piirang_jaab');
    expect(root.querySelector('.end-film.good')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('.in-skip')!.click();
    vi.advanceTimersByTime(500);
    await again;
    expect(root.querySelector('.end-film')).toBeNull();
  });

  it('lõpukaardilt saab filmi uuesti vaadata', () => {
    void runEnding(root, 'pankrot', newGame());
    expect(root.querySelector('.end-film')).toBeNull();
    root.querySelector<HTMLButtonElement>('.btn-film')!.click();
    expect(root.querySelectorAll('.end-film .in-shot').length).toBe(3);
    // Lõpukaart jääb filmi alla alles.
    expect(root.querySelector('.scene.ending')).not.toBeNull();
  });
});

describe('lõpukaart: „Mis neist sai?" käib ükshaaval', () => {
  /** Lipud, millega iga tegelase esimene saatus kehtib: lõpus on kõik tegelased. */
  const ALL = [...new Set(FATES.flatMap((f) => f.outcomes[0].when))];

  const open = (flags: string[]) => {
    const s = newGame();
    s.flags = flags;
    void runEnding(root, 'jatkub', s);
    return {
      cards: root.querySelectorAll('.fates-track .fate').length,
      count: () => root.querySelector('.fates-count')?.textContent,
      on: () => [...root.querySelectorAll('.fates-dots i')].findIndex((d) => d.classList.contains('on')),
      prev: root.querySelector<HTMLButtonElement>('.fates-prev'),
      next: root.querySelector<HTMLButtonElement>('.fates-next'),
    };
  };

  it('nooled ja täpid viivad järgmise tegelase juurde, otstes on nool välja lülitatud', () => {
    const c = open(ALL);
    expect(c.cards).toBeGreaterThan(3);
    expect(root.querySelectorAll('.fates-dots i').length).toBe(c.cards);
    expect(c.count()).toBe(`1 / ${c.cards}`);
    expect(c.prev!.disabled).toBe(true);
    c.next!.click();
    expect(c.count()).toBe(`2 / ${c.cards}`);
    expect(c.on()).toBe(1);
    expect(c.prev!.disabled).toBe(false);
    root.querySelector<HTMLElement>('.fates-dots i:last-child')!.click();
    expect(c.count()).toBe(`${c.cards} / ${c.cards}`);
    expect(c.next!.disabled).toBe(true);
    // Üle otsa ei lähe.
    c.next!.click();
    expect(c.on()).toBe(c.cards - 1);
    root.querySelector('.fates-track')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(c.on()).toBe(c.cards - 2);
  });

  it('täpi värv näitab saatuse tooni', () => {
    open(ALL);
    const tones = [...root.querySelectorAll('.fates-track .fate')].map((f) => f.className.match(/fate-(good|bad|neutral)/)![1]);
    expect(tones.length).toBeGreaterThan(3);
    expect([...root.querySelectorAll('.fates-dots i')].map((d) => d.className.replace(/\s*on\s*/, '').trim())).toEqual(tones);
  });
});

describe('lõpukaart: üks tegelane või mitte ühtegi', () => {
  it('ühe tegelasega pole nooli ega täppe', () => {
    const s = newGame();
    s.flags = FATES[0].outcomes[0].when.slice();
    void runEnding(root, 'jatkub', s);
    expect(root.querySelectorAll('.fates-track .fate').length).toBe(1);
    expect(root.querySelector('.fates.single')).not.toBeNull();
    expect(root.querySelector('.fates-nav')).toBeNull();
  });

  it('ilma tegelasteta jääb osa ära', () => {
    void runEnding(root, 'jatkub', newGame());
    expect(root.querySelector('.fates')).toBeNull();
  });
});

const openRetry = () => root.querySelector<HTMLButtonElement>('.btn-retry')!.click();

describe('aeg sai otsa: jätkamine rahulikus tempos', () => {
  const ranOut = () => {
    const s = newGame();
    s.log = Array.from({ length: 10 }, (_, i) => ({ day: i + 1, money: 0, burnout: 0, list: 1000, fines: 0, unseen: 2 }));
    return s;
  };

  it('pakub rahulikku tempot (vaikimisi valitud); päevanupp annab valiku kaasa', async () => {
    const done = runEnding(root, 'pankrot', ranOut(), [3, 7]);
    openRetry();
    expect(root.querySelector('.resume-calm')?.textContent).toContain('20');
    expect(root.querySelector<HTMLInputElement>('.resume-calm-pick input')!.checked).toBe(true);
    root.querySelector<HTMLButtonElement>('.resume-day[data-day="7"]')!.click();
    // Päev on alles valitud: mäng jätkub kinnituse järel.
    expect(root.querySelector('.scene.ending')).not.toBeNull();
    root.querySelector<HTMLButtonElement>('.btn-resume-go')!.click();
    expect(await done).toEqual({ day: 7, calm: true });
  });

  it('märke maha võttes jätkab sama tempoga', async () => {
    const done = runEnding(root, 'nimistu_kadunud', ranOut(), [3]);
    openRetry();
    root.querySelector<HTMLInputElement>('.resume-calm-pick input')!.click();
    root.querySelector<HTMLButtonElement>('.btn-resume-go')!.click();
    expect(await done).toEqual({ day: 3, calm: false });
  });

  it('ei paku rahulikus tempos, vigade tõttu kaotades ega ilma päevadeta', () => {
    void runEnding(root, 'pankrot', { ...ranOut(), difficulty: 'rahulik' }, [3]);
    openRetry();
    expect(root.querySelector('.resume-calm')).toBeNull();
    root.innerHTML = '';
    void runEnding(root, 'pankrot', newGame(), [3]);
    openRetry();
    expect(root.querySelector('.resume-calm')).toBeNull();
    root.innerHTML = '';
    void runEnding(root, 'pankrot', ranOut(), []);
    expect(root.querySelector('.btn-retry')).toBeNull();
  });
});

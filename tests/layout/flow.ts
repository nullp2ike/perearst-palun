/**
 * Üleminekud stseenist stseeni päris brauseris: `play` src/main.ts-is koos salvestamise ja jätkamisega. Stseenide sisu
 * katavad teised testid. Iga test alustab otse kontrollitava ülemineku eest: seis pannakse salvestusse ja mängija vajutab
 * „Jätka", eelnevaid päevi läbi ei mängita. Uus üleminek → uus lühike test siia.
 */
import { expect } from 'vitest';
import type { Page } from 'playwright';

type Open = () => Promise<{ page: Page; base: string }>;

/** Testide märgete server: vastab ainult see, mille test ise püüab kinni (`page.route`). */
export const MARKS_SERVER = 'http://127.0.0.1:59999/';

const SAVE = 'perearst-palun-save-v2';
/** Tühi päev õhtu jaoks (DayResult). */
const EVENING = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 8, log: [], leftAt: 480 };

/** Vajutab lehel `buttons` hulgast esimest nähtavat lubatud nuppu, kuni ilmub `goal`. */
async function drive(page: Page, goal: string, buttons: string[]): Promise<void> {
  const step = `(() => {
    if (document.querySelector(${JSON.stringify(goal)})) return true;
    for (const sel of ${JSON.stringify(buttons)})
      for (const b of document.querySelectorAll(sel))
        if (!b.disabled && b.checkVisibility()) { b.click(); return false; }
    return false;
  })()`;
  try {
    await page.waitForFunction(step, undefined, { timeout: 45_000, polling: 40 });
  } catch {
    const now = await page.evaluate(`[...document.querySelectorAll('#stage > *')].map((x) => x.className).join(' | ')`);
    throw new Error(`„${goal}" ei ilmunud; laval on: ${now}`);
  }
}

const NEXT_DAY = ['.btn-pg-next', '.btn-open'];
const SLEEP = ['.night button', '.btn-pg-next', '.btn-sleep'];
/** Lükkab iga patsiendi tagasi: otsuste õigsus ei loe, tähtis on, et päev jõuab lõpuni. */
const WORK = ['.btn-hang', '.call-opts [data-i]', '.phone.ringing', '.modal [data-c]', '.btn-walkin-close', '.dx-pick', '.stamp-keeldu', '.btn-next'];
const AUDIT = ['.hr-intro button', '.au-continue', '.hr-next', '.au-opt', '.au-admit'];
const FILM = ['.in-skip', '.end-film .btn'];

const saved = (page: Page) => page.evaluate(`JSON.parse(localStorage.getItem('${SAVE}'))`) as Promise<{ day: number; auditRisk: number; shownEnding?: string } | null>;
const has = (page: Page, sel: string) => page.evaluate(`!!document.querySelector(${JSON.stringify(sel)})`) as Promise<boolean>;

/** Hoolika mängija seis pärast `days` päeva, muudetud väljadega `patch`, salvestusse; siis „Jätka". */
async function resumeAt(page: Page, base: string, days: number, patch: Record<string, unknown>): Promise<void> {
  await page.goto(base);
  await page.evaluate(
    `(async () => {
      localStorage.clear();
      localStorage.setItem('perearst-palun-lang', 'et');
      const { simulate, STRATEGIES } = await import(new URL('/src/sim/simulate.ts', location.href).href);
      const s = simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, activist')), 1, { days: ${days} }).state;
      localStorage.setItem('${SAVE}', JSON.stringify({ ...s, day: ${days} + 1, ...${JSON.stringify(patch)} }));
    })()`,
  );
  await reload(page);
}

/** Laeb lehe uuesti nagu mängija ja vajutab „Jätka". */
async function reload(page: Page): Promise<void> {
  await page.reload();
  await page.waitForSelector('.title .btn-cont');
  await page.evaluate(`document.querySelector('.title .btn-cont').click()`);
}

export function flowTests(sit: (name: string, fn: () => Promise<void>) => void, open: Open): void {
  const flow = (name: string, play: (page: Page, base: string) => Promise<void>) =>
    sit(name, async () => {
      const { page, base } = await open();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      try {
        await play(page, base);
        expect(errors, 'lehel tekkinud vead').toEqual([]);
      } finally {
        await page.context().close();
      }
    });

  flow('uus mäng: keel → tiitel → arst → film → hommik → laud; uuesti laadides jätkub sama vastuvõtt', async (page, base) => {
    await page.goto(base);
    await drive(page, '.title .btn-new', ['.lang-pick']);
    expect(await has(page, '.btn-cont'), 'salvestust veel pole').toBe(false);
    await drive(page, '.scene.morning', ['.in-skip', '.look-start', '.btn-new']);
    await drive(page, '.desk-scene', NEXT_DAY);
    expect((await saved(page))?.day).toBe(1);
    await reload(page);
    await page.waitForSelector('.desk-scene');
    expect((await saved(page))?.day).toBe(1);
  });

  flow('laud → sätted → „Salvesta ja välju" → tiitel → „Jätka": pooleli patsient, küsimus, uuring, kõne ja kell on alles', async (page, base) => {
    await resumeAt(page, base, 3, {});
    await drive(page, '.desk-scene', NEXT_DAY);
    // Üks patsient otsustatud, teine laua taga pooleli.
    await drive(page, '.stamp:not(:disabled)', ['.btn-next']);
    await drive(page, '.btn-next:not(:disabled)', ['.dx-pick', '.stamp-keeldu']);
    await drive(page, '.stamp:not(:disabled)', ['.btn-next']);
    await page.waitForSelector('.doc');
    const view = () =>
      page.evaluate(`({
        kes: document.querySelector('.nameplate').textContent,
        jutt: [...document.querySelectorAll('.dialog .line')].map((x) => x.textContent),
        paberid: [...document.querySelectorAll('.doc-title')].map((x) => x.textContent),
        ootab: document.querySelector('.tb-queue').textContent,
        kell: document.querySelector('.tb-clock').textContent.split(':').reduce((h, m) => h * 60 + Number(m), 0),
      })`) as Promise<{ kes: string; jutt: string[]; paberid: string[]; ootab: string; kell: number }>;
    await page.waitForTimeout(2500); // kõik read ja paberid on kohal
    await page.evaluate(`{ document.querySelector('.followups .fu')?.click(); document.querySelector('.tool').click(); document.querySelector('.phone').click(); }`);
    await page.click('.out-pick[data-to="mia"]'); // päev 4: paarispäeval on kodus telefoni juures Mia
    await page.click('.btn-hang');
    await page.click('.btn-gear');
    const { kell, ...before } = await view();
    expect(before.jutt.some((x) => x.includes('☎'))).toBe(true);
    await page.click('.btn-exit');
    await page.waitForSelector('.title .btn-cont');
    await page.click('.title .btn-cont');
    await page.waitForSelector('.desk-scene .doc');
    const { kell: now, ...after } = await view();
    expect(after).toEqual(before);
    expect(now - kell, 'kell jätkub samast hetkest').toBeGreaterThanOrEqual(0);
    expect(now - kell, 'kell jätkub samast hetkest').toBeLessThan(5);
    await drive(page, '.btn-next:not(:disabled)', ['.dx-pick', '.stamp-keeldu']);
  });

  flow('laud → õhtu → järgmine hommik; õhtul uuesti laadides ei mängita päeva uuesti', async (page, base) => {
    // Vastuvõtt on poolelt läbi: kell on just neli saanud.
    await resumeAt(page, base, 0, { midday: { actions: [['advance', 481]] } });
    await page.waitForSelector('.desk-scene');
    await drive(page, '.scene.evening', WORK);
    await reload(page);
    await page.waitForSelector('.scene.evening');
    await drive(page, '.scene.morning', SLEEP);
    expect((await saved(page))?.day).toBe(2);
  });

  flow('jõulufilm tuleb enne 9. päeva hommikut; uuesti laadides seda ei korrata', async (page, base) => {
    await resumeAt(page, base, 8, { films: undefined });
    await page.waitForSelector('.holiday-film');
    await drive(page, '.scene.morning', ['.in-skip']);
    expect(await saved(page)).toMatchObject({ day: 9, films: ['joulud'] });
    await reload(page);
    await page.waitForSelector('.scene.morning');
    expect(await has(page, '.holiday-film'), 'filmi uuesti ei näidata').toBe(false);
  });

  flow('pankrot õhtul → lõpufilm → lõpp; uuesti laadides sama lõpp, varasemast päevast saab jätkata', async (page, base) => {
    await resumeAt(page, base, 3, {});
    await page.waitForSelector('.scene.morning');
    // Sama päeva õhtu, raha otsas.
    await page.evaluate(`(() => { const s = JSON.parse(localStorage.getItem('${SAVE}')); localStorage.setItem('${SAVE}', JSON.stringify({ ...s, money: -5000, pendingEvening: ${JSON.stringify(EVENING)} })); })()`);
    await reload(page);
    await page.waitForSelector('.scene.evening');
    await drive(page, '.end-film', SLEEP);
    await drive(page, '.scene.ending', FILM);
    expect((await saved(page))?.shownEnding).toBe('pankrot');
    await reload(page);
    await page.waitForSelector('.scene.ending');
    expect(await has(page, '.end-film'), 'filmi uuesti ei näidata').toBe(false);
    await drive(page, '.scene.morning', ['.resume-day[data-day="4"][aria-pressed="false"]', '.btn-resume-go', '.btn-retry']);
    expect(await saved(page)).toMatchObject({ day: 4 });
    expect((await saved(page))?.shownEnding).toBeUndefined();
  });

  flow('testija märgib teksti: kell seisab, puudutus ei jõua mänguni, märkel on õige võti', async (page, base) => {
    await resumeAt(page, base, 7, {});
    expect(await has(page, '.mk'), 'mängija lippu ei näe').toBe(false);
    await page.evaluate(`localStorage.setItem('perearst-palun.testija', '1')`);
    await reload(page);
    await drive(page, '.desk-scene', NEXT_DAY);
    await drive(page, '.stamp:not(:disabled)', ['.btn-next']);
    const minute = () => page.evaluate(`document.querySelector('.tb-clock').textContent`);
    const tap = async (sel: string) => {
      const p = (await page.evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`)) as { x: number; y: number };
      await page.mouse.click(p.x, p.y);
    };
    await tap('.mk-flag');
    const before = await minute();
    await tap('.mk [data-mk="move"]');
    // Tempel ei löö: see tekst läheb märkimisse.
    await tap('.stamp-keeldu');
    await tap('.mk [data-mk="close"]');
    await tap('.nameplate');
    await tap('.mk [data-why="kirjaviga"]');
    await page.fill('.mk-note textarea', 'parem nii');
    await page.keyboard.press('Space');
    await tap('.mk [data-mk="save"]');
    await page.waitForTimeout(1500);
    expect(await minute(), 'kell seisab').toBe(before);
    expect(await has(page, '.stamp:not(:disabled)'), 'patsient on alles').toBe(true);
    const [mark] = (await page.evaluate(`JSON.parse(localStorage.getItem('perearst-palun.margid'))`)) as { keys: string[]; day: number; patient: string; why: string; note: string }[];
    expect(mark).toMatchObject({ day: 8, why: 'kirjaviga', note: 'parem nii' });
    expect(mark.keys).toContain('desk.wants');
    expect(mark.patient).toBeTruthy();
    await tap('.mk .mk-main');
    await page.waitForFunction(`document.querySelector('.tb-clock').textContent !== ${JSON.stringify(before)}`, undefined, { timeout: 15_000 });
  });

  flow('testija rühma koodiga: enne luba ei lähe midagi teele, siis läheb märge serverisse', async (page, base) => {
    const sent: { code: string; tester: string; marks: { text: string; note: string }[]; removed: number[] }[] = [];
    await page.route(`${MARKS_SERVER}**`, async (route) => {
      sent.push(JSON.parse(route.request().postData()!));
      await route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{}' });
    });
    /** Ootab, kuni server on saanud `n` päringut. */
    const received = async (n: number) => {
      for (let i = 0; i < 100 && sent.length < n; i++) await page.waitForTimeout(100);
      expect(sent).toHaveLength(n);
    };
    await page.goto(base);
    await page.evaluate(`localStorage.setItem('perearst-palun-lang', 'et')`);
    await page.goto(`${base}?margi=arstid-27`);
    await page.waitForSelector('.title .btn-new');
    expect(new URL(page.url()).search, 'kood ei jää aadressi').toBe('');
    expect(await has(page, '.debug-panel'), 'testija valikuid ei näe').toBe(false);
    await page.click('.mk-flag');
    await page.keyboard.press('Escape');
    expect(await has(page, '.marking'), 'loata märkida ei saa').toBe(false);
    await page.click('.mk-flag');
    await page.click('.mk [data-mk="agree"]');
    await page.click('.mk [data-mk="screen"]');
    await page.fill('.mk-note textarea', 'proov');
    expect(sent).toEqual([]);
    await page.click('.mk [data-mk="save"]');
    await received(1);
    expect(sent[0]).toMatchObject({ code: 'arstid-27', marks: [{ text: '', note: 'proov' }], removed: [] });
    await page.click('.mk-bar [data-mk="list"]');
    await page.waitForFunction(`document.querySelector('.mk-state')?.textContent.includes('saadetud')`);
    await page.click('.mk [data-mk="edit"]');
    await page.click('.mk [data-mk="remove"]');
    await received(2);
    expect(sent[1]).toMatchObject({ tester: sent[0].tester, marks: [], removed: [1] });
  });

  flow('hommik → audit → laud', async (page, base) => {
    await resumeAt(page, base, 5, { auditRisk: 60, history: [] });
    await drive(page, '.scene.audit', NEXT_DAY);
    await drive(page, '.desk-scene', AUDIT);
    expect(await saved(page)).toMatchObject({ day: 6 });
    expect((await saved(page))!.auditRisk, 'audit on tehtud').toBeLessThan(50);
  });

  flow('hommik → audit võtab tegevusloa → lõpufilm → lõpp; uuesti laadimine luba tagasi ei too', async (page, base) => {
    await resumeAt(page, base, 5, { auditRisk: 60 });
    await drive(page, '.scene.audit', NEXT_DAY);
    // Esimene põhjendus on ebaaus ja vale: kõigi leidudega kaob luba.
    await drive(page, '.end-film', AUDIT);
    await reload(page);
    await page.waitForSelector('.scene.ending');
    expect((await saved(page))?.shownEnding).toBe('litsents');
  });

  flow('viimane õhtu → kuulamine → hääletus → lõpufilm → lõpp → tiitel', async (page, base) => {
    await resumeAt(page, base, 29, { pendingEvening: EVENING });
    await page.waitForSelector('.scene.evening');
    await drive(page, '.scene.hearing', SLEEP);
    // Kuulamise ajal uuesti laadides jätkub kuulamine, mitte viimane tööpäev.
    await reload(page);
    await page.waitForSelector('.scene.hearing');
    await drive(page, '.end-film', ['.hr-start', '.vote-continue', '.hr-next', '.hr-silent']);
    await drive(page, '.scene.ending', FILM);
    await drive(page, '.scene.title', ['.btn-pg-next', '.btn-again']);
    expect(await has(page, '.look-modal'), '„Uus mäng" avab kohe arsti valiku').toBe(true);
    expect(await saved(page), 'lõppenud mängu salvestus on kustutatud').toBeNull();
    expect(await has(page, '.btn-cont')).toBe(false);
    expect(await has(page, '.btn-gallery'), 'lõpp on kogus').toBe(true);
  });
}

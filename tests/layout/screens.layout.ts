/**
 * Paigutuse kontroll päris brauseris: `npm run test:layout`.
 *
 * Iga ekraan avatakse mitmes lava kujus (laud ja eri kõrgusega telefonid) mõlemas keeles ja kontrollitakse, et
 * ükski tekst ega nupp ei jää lõigatuks ega kättesaamatuks (vt probe.ts). Happy-DOM-i testid seda ei näe: seal
 * pole paigutust. Lava on kindla laiusega ja skaleeritakse ekraanile, seega loeb telefonis ainult ekraani kuju
 * (lava kõrgus 680–960), mitte seadme pikslid.
 *
 * Vajab Chromiumi: `npx playwright install chromium` (või CHROMIUM_PATH juba paigaldatud brauserile).
 */
import { chromium, webkit, type Browser, type Page } from 'playwright';
import { createServer, type ViteDevServer } from 'vite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { probe } from './probe';

/** Lava kujud. Telefonis on lava 420 lai ja kõrgus tuleb ekraani kujust; nimes on lava kõrgus. */
const LAYOUTS = [
  { name: 'laud', w: 1280, h: 760 },
  { name: 'telefon 680 (madal)', w: 375, h: 600 },
  { name: 'telefon 715 (Safari ribadega)', w: 390, h: 664 },
  { name: 'telefon 747 (iPhone SE)', w: 375, h: 667 },
  { name: 'telefon 818', w: 390, h: 760 },
  { name: 'telefon 909 (täisekraan)', w: 390, h: 844 },
  { name: 'telefon 960 (pikk)', w: 360, h: 840 },
];
const LANGS = ['et', 'en'];
/** LAYOUT_ONLY="715,909" käib läbi ainult kujud, mille nimes on üks neist (avaldamisel on WebKiti ring lühem). */
const ONLY = process.env.LAYOUT_ONLY?.split(',').map((x) => x.trim()).filter(Boolean);
const WALKED = LAYOUTS.filter((l) => !ONLY?.length || ONLY.some((o) => l.name.includes(o)));

/** Päevad, mille laud ja õhtu läbi käiakse: algus, PADI ja uus aeg, palju vahendeid ja templeid, vaimne tervis. */
// 9, 14 ja 18 on erilised päevad (elektrikatkestus, Maie haige, kontrollija).
const DESK_DAYS = [1, 5, 9, 12, 14, 16, 18, 22, 27];
const MORNING_DAYS = [1, 9, 12, 14, 18, 27];
const EVENING_DAYS = [1, 5, 15, 22, 25];

/**
 * Teadaolevad erandid: mis on nii mõeldud. Iga rida vajab põhjust; uut erandit lisa ainult siis, kui ekraan on
 * päriselt korras.
 */
const ALLOW: { sel: string; kind: string; by?: string; why: string }[] = [
  { sel: '.pg-track', kind: 'sideways', why: 'telefoni lehed käivad külgsuunas (scroll-snap)' },
  { sel: '.fates-track', kind: 'sideways', why: 'lõpu tegelased käivad ükshaaval, libistades (scroll-snap)' },
  { sel: '.rb-chips', kind: 'sideways', why: 'käsiraamatu filtrid on keritav rida, noolega "veel"' },
  { sel: '.rb-chips', kind: 'overlap covered', by: '.rb-more', why: 'nool "veel" on keritava filtririba serva peal' },
  { sel: '.title', kind: 'overlap covered', by: '.debug-panel', why: 'testija valikud avanevad tiitli peale' },
  { sel: '.debug-panel label', kind: 'spill', why: 'WebKit loeb rippmenüü pikima valiku sildi kerimislaiuse hulka; nähtav tekst mahub' },
  { sel: '.hearing', kind: 'overlap covered', by: '.hr-intro', why: 'kuulamise ja auditi sissejuhatus on saali peal, kuni mängija alustab' },
  { sel: '.desk-scene', kind: 'overlap covered', by: '.citation, .flash, .mh-slip', why: 'trahvikviitung ja teated on ajutised: klõps või mõni sekund viib need ära' },
  { sel: '.desk-scene', kind: 'overlap covered', by: '.doc-out', why: 'templi järel lendavad paberid laualt ära (0,4 s) ja võivad hetkeks millegi peal olla' },
  { sel: '.doc-out', kind: 'overlap covered', why: 'laualt äralendav paber võib hetkeks jääda mõne nupu alla (WebKit, päev 27, digiloo nupp)' },
  { sel: '.desk-surface', kind: 'overlap covered', by: '.digilugu', why: 'telefonis avaneb digilugu laua peale' },
  { sel: '.tools, .remote-bar', kind: 'covered', by: '.digilugu', why: 'telefonis katab avatud digilugu vahendid üleni (poolik kattumine on viga)' },
  { sel: '.desk-surface', kind: 'overlap covered', by: '.tools, .remote-bar, .stampbar, .doc', why: 'paberid on lohistatavad ja võivad ulatuda vahendite ja templite alla; puudutus avab paberi suurelt' },
];

/** Lehel: stseeni otse lavale panek (sama kood, mis mängus; simuleeritud seis nagu `?paev=N`). */
const MOUNT_JS = `
window.__mount = async (kind, n) => {
  const stage = document.getElementById('stage');
  stage.querySelectorAll('.scene, .modal-backdrop').forEach((x) => x.remove());
  // Täis-URL: WebKitis pole süstitud skriptil alus-URL-i ja suhteline import ebaõnnestub.
  const m = (p) => import(new URL(p, location.href).href);
  const { DAYS } = await m('/src/content/days/index.ts');
  const sim = async (name, opts) => {
    const { simulate, STRATEGIES } = await m('/src/sim/simulate.ts');
    return simulate(STRATEGIES.find((x) => x.name.startsWith(name)), 1, opts);
  };
  const before = async (day) => { const s = (await sim('perfect, activist', { days: day - 1 })).state; s.day = day; return s; };
  const scale = () => stage.getBoundingClientRect().width / stage.offsetWidth;
  if (kind === 'lang') return void (await m('/src/scenes/language.ts')).runLanguagePick(stage);
  if (kind === 'intro') return void (await m('/src/scenes/intro.ts')).runIntro(stage);
  if (kind === 'morning') return void (await m('/src/scenes/morning.ts')).runMorning(stage, DAYS[n - 1]);
  if (kind === 'desk') return void (await m('/src/scenes/desk.ts')).runDesk(stage, await before(n), DAYS[n - 1], scale);
  if (kind === 'evening') {
    const s = await before(n);
    // Raske õhtu: vead trahvidega, kingid, sündmused, külm ja näljane pere. Nii on kõik kaardid pikimad.
    s.family = { hungry: 2, cold: 1, childSick: true };
    s.burnout = 85;
    // Kuulamise vahekokkuvõtte õhtul pikim Maie lause („kaugel"): liitlasi ega tõendeid pole.
    if (n === 25) { s.flags = []; s.allies = 0; }
    const long = DAYS[n - 1].patients.slice(0, 3);
    const r = {
      serviceFees: 12, fines: 60, unseen: 2, rebooked: 3, left: 1, seen: 9, leftAt: 480 + 9 * 60 + 20, startMoney: s.money - 15, ownTests: 20, aiFees: 3,
      citations: long.map((p, i) => ({ name: p.name, reason: p.onWrong && p.explain ? p.explain : 'Vale otsus: ' + p.name, fine: i ? 30 : 0, topics: [] })),
      log: long.map((p) => p.name + ': ' + (p.complaint || '').slice(0, 120)),
      gifts: [
        { item: 'Maasikamoos', icon: '🍓', from: long[0].name, small: true, effects: { burnout: -2 } },
        { item: 'Ümbrik', icon: '✉️', from: long[1 % long.length].name, small: false, effects: { burnout: 3, auditRisk: 18, money: 40 }, habit: 10 },
      ],
    };
    return void (await m('/src/scenes/evening.ts')).runEvening(stage, s, DAYS[n - 1], r);
  }
  if (kind === 'ending') {
    // Terve kuu vigadega (eriliste päevade, auditite ja kallimate vigadega): kuu graafik on kõige täiem.
    const s = (await sim('80% right, expert', { difficulty: 'rahulik' })).state;
    return void (await m('/src/scenes/title.ts')).runEnding(stage, n, s, [3, 7, 11]);
  }
  if (kind === 'endingCalm') {
    // Aeglane veatu mängija läheb pankrotti, sest patsiendid jäid abita: lõpus pakutakse rahulikku tempot.
    const s = (await sim('perfect, slow')).state;
    return void (await m('/src/scenes/title.ts')).runEnding(stage, 'pankrot', s, [3, 7, 11]);
  }
  if (kind === 'endfilm') {
    const [id, flag] = String(n).split(':');
    return void (await m('/src/scenes/endingFilm.ts')).runEndingFilm(stage, id, flag ? [flag] : []);
  }
  if (kind === 'hearing') return void (await m('/src/scenes/hearing.ts')).runHearing(stage, (await sim('perfect, activist')).hearingState);
  if (kind === 'audit') {
    const s = (await sim('coin-flipper', { audits: false })).state;
    s.auditRisk = Math.max(s.auditRisk, 50);
    return void (await m('/src/scenes/audit.ts')).runAudit(stage, s);
  }
  if (kind === 'calls') {
    // Kõik mängu kõned helisevad üksteise järel (vastustel pole mõju), laud on lihtsa päeva oma.
    const { setTestCalls } = await m('/src/debug/testCall.ts');
    setTestCalls(DAYS.flatMap((d) => d.calls), true);
    return void (await m('/src/scenes/desk.ts')).runDesk(stage, await before(2), DAYS[1], scale);
  }
  throw new Error('tundmatu stseen: ' + kind);
};
// Kõned järjekorras, nagu 'calls' neid helistab: päev/number ja kõige pikema vastusega valik (see kontrollitakse).
window.__calls = async () => {
  const { DAYS } = await import(new URL('/src/content/days/index.ts', location.href).href);
  return DAYS.flatMap((d) => d.calls.map((c, i) => ({
    id: d.day + '/' + (i + 1),
    longest: c.options.reduce((b, o, j) => (o.reply.length > c.options[b].reply.length ? j : b), 0),
  })));
};
window.__endings = async () => Object.keys((await import(new URL('/src/content/endings.ts', location.href).href)).ENDINGS);
// Lõpufilmide paigutus on kõigil sama (pilt, tekst, punktid, nupp) ja pilti ennast kontroll ei vaata.
// Seepärast piisab kahest kaadrist: kõige pikema tekstiga kaader ja kõige pikema tekstiga viimane kaader (seal on nupp).
window.__films = async () => {
  const { ENDINGS } = await import(new URL('/src/content/endings.ts', location.href).href);
  const { endingFilm } = await import(new URL('/src/scenes/endingFilm.ts', location.href).href);
  const shots = Object.entries(ENDINGS)
    .flatMap(([id, e]) => [id, ...(e.variants || []).map((v) => id + ':' + v.flag)])
    .flatMap((spec) => {
      const [id, flag] = spec.split(':');
      return endingFilm(id, flag ? [flag] : []).map((x, i, f) => ({ spec, i, len: x.caption.length, last: i === f.length - 1 }));
    });
  const longest = (list) => list.reduce((b, x) => (x.len > b.len ? x : b));
  return [longest(shots), longest(shots.filter((x) => x.last))];
};
`;

let server: ViteDevServer;
let browser: Browser;
let base = '';

beforeAll(async () => {
  server = await createServer({ logLevel: 'silent', server: { port: 0, host: '127.0.0.1' } });
  await server.listen();
  const addr = server.httpServer!.address();
  base = `http://127.0.0.1:${typeof addr === 'object' && addr ? addr.port : 5173}/`;
  // LAYOUT_BROWSER=webkit käivitab sama kontrolli Safari mootoriga (iPhone'i brauser); vaikimisi Chromium.
  browser = process.env.LAYOUT_BROWSER === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

/** Ootab, kuni kiri on laetud, lõplikud animatsioonid läbi ja suurendus (autoGrow) uuesti mõõdetud. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(`(async () => {
    await document.fonts.ready;
    const finite = document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().iterations !== Infinity);
    await Promise.race([Promise.allSettled(finite.map((a) => a.finished)), new Promise((r) => setTimeout(r, 2500))]);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
  })()`);
}

const mount = (page: Page, kind: string, n?: number | string) => page.evaluate(`window.__mount(${JSON.stringify(kind)}, ${JSON.stringify(n ?? null)})`);
const has = (page: Page, sel: string) => page.evaluate(`!!document.querySelector(${JSON.stringify(sel)})`) as Promise<boolean>;
/** Klõps lehe sees (ei oota nähtavust ega keri): nupp võib olla lava skaleerimise tõttu Playwrighti jaoks „kaetud". */
const click = (page: Page, sel: string) =>
  page.evaluate(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (b) b.click(); return !!b; })()`) as Promise<boolean>;
/** Sulgeb akna selle oma nupuga; kui sellist nuppu pole, võtab akna ära (suvalist nuppu ei vajuta: see võib mängu edasi viia). */
const closeModal = async (page: Page) => {
  for (let i = 0; i < 3 && (await has(page, '.modal-backdrop')); i++) {
    if (!(await click(page, '.modal .btn-close, .modal .btn-back, .modal .look-back, .modal .btn-walkin-close'))) break;
    await page.waitForTimeout(60);
  }
  await page.evaluate(`document.querySelectorAll('.modal-backdrop').forEach((x) => x.remove()); document.querySelectorAll('#stage [inert]').forEach((x) => (x.inert = false));`);
};

/** Ootab, kuni lavale pole `ms` jooksul midagi lisandunud (patsiendi jutt ja paberid saabuvad ükshaaval). */
const quiet = (page: Page, ms = 600) =>
  page
    .waitForFunction(
      `(() => { const n = document.querySelectorAll('#stage *').length; const w = window; if (w.__n !== n) { w.__n = n; w.__at = performance.now(); } return performance.now() - w.__at >= ${ms}; })()`,
      undefined,
      { timeout: 8000, polling: 100 },
    )
    .catch(() => {});

/** Käib läbi kõik ekraanid; iga `yield` on üks seis, mida kontrollitakse. */
async function* walk(page: Page, phone: boolean): AsyncGenerator<string> {
  await page.goto(base);
  await page.waitForSelector('.scene.title .btn-new');
  yield 'tiitel';
  await click(page, '.btn-new');
  await page.waitForSelector('.modal');
  yield 'tiitel: arsti valik';
  await closeModal(page);
  await click(page, '.debug-panel summary');
  await page.waitForSelector('.debug-body select');
  yield 'tiitel: testija valikud';

  await mount(page, 'lang');
  yield 'keelevalik';
  await mount(page, 'intro');
  await page.waitForFunction(`(document.querySelector('.in-caption')?.textContent ?? '').length > 10`);
  yield 'sissejuhatav film';

  for (const d of MORNING_DAYS) {
    await mount(page, 'morning', d);
    yield `hommik ${d}`;
  }

  for (const d of DESK_DAYS) {
    await mount(page, 'desk', d);
    await page.waitForSelector('.desk-scene');
    yield `laud ${d}: algus`;
    await closeModal(page);
    await click(page, '.btn-next');
    await page.waitForFunction(`!!document.querySelector('.doc, .modal, .padi-screen')`, undefined, { timeout: 8000 }).catch(() => {});
    await quiet(page);
    yield `laud ${d}: patsient`;
    await closeModal(page);
    if (await click(page, '.btn-rules')) {
      await page.waitForSelector('.modal');
      yield `laud ${d}: käsiraamat`;
      await closeModal(page);
    }
    if (await click(page, '.btn-waiting')) {
      await page.waitForSelector('.modal');
      yield `laud ${d}: ooteruum`;
      await closeModal(page);
    }
    if (phone && (await click(page, '.dl-toggle'))) {
      yield `laud ${d}: tervise infosüsteem`;
      await click(page, '.dl-toggle');
    }
    // Elektrikatkestus: paberkaart arhiivist (telefonis on digilugu nupu taga).
    if (d === 9) {
      if (phone) await click(page, '.dl-toggle');
      if (await click(page, '.dl-paper')) {
        await page.waitForTimeout(150);
        yield `laud ${d}: paberkaart`;
      }
      if (phone) await click(page, '.dl-toggle');
    }
    if (await click(page, '.phone')) {
      await page.waitForTimeout(150);
      if (await has(page, '.modal')) yield `laud ${d}: telefon`;
      await closeModal(page);
    }
    if (await click(page, '.stamp:not(:disabled)')) {
      await page.waitForTimeout(300);
      yield `laud ${d}: tempel`;
      await closeModal(page);
    }
  }

  for (const d of EVENING_DAYS) {
    await mount(page, 'evening', d);
    await page.waitForSelector('.evening .fam-face svg');
    yield `õhtu ${d}`;
    if (await click(page, '.res-actions .ra:not(:disabled)')) yield `õhtu ${d}: valik tehtud`;
    if (d === 5) {
      await click(page, '.btn-sleep');
      if (await has(page, '.scene.night')) yield 'öö';
    }
  }

  for (const id of (await page.evaluate('window.__endings()')) as string[]) {
    await mount(page, 'ending', id);
    yield `lõpp ${id}`;
    // Tegelaste karussell: järgmine kaart ja viimane kaart (seal on „järgmine" nool hall).
    if (id === 'jatkub' && (await click(page, '.fates-next'))) {
      await page.waitForTimeout(700);
      yield 'lõpp: teine tegelane';
      await page.evaluate(`[...document.querySelectorAll('.fates-dots i')].at(-1).click()`);
      await page.waitForTimeout(900);
      yield 'lõpp: viimane tegelane';
    }
  }

  await mount(page, 'endingCalm');
  await page.waitForSelector('.resume-calm', { state: 'attached' });
  yield 'lõpp: aeg sai otsa, rahulik tempo';

  for (const f of (await page.evaluate('window.__films()')) as { spec: string; i: number }[]) {
    await mount(page, 'endfilm', f.spec);
    await page.waitForSelector('.end-film .in-caption');
    for (let i = 0; i < f.i; i++) await click(page, '.end-film .in-caption');
    yield `lõpufilm ${f.spec}: kaader ${f.i + 1}`;
  }

  await mount(page, 'hearing');
  await page.waitForSelector('.hr-intro');
  yield 'kuulamine: sissejuhatus';
  await click(page, '.hr-start');
  await page.waitForSelector('.hr-record');
  yield 'kuulamine: praktika tulemused';
  await click(page, '.hr-next');
  await page.waitForSelector('.hr-speech p');
  yield 'kuulamine: väide';
  await click(page, '.hr-help');
  await page.waitForSelector('.hr-intro');
  yield 'kuulamine: reeglid';
  await click(page, '.hr-start');
  if (await click(page, '.hr-card:not(:disabled)')) yield 'kuulamine: vastus';

  await mount(page, 'audit');
  await page.waitForSelector('.hr-intro');
  yield 'audit: sissejuhatus';
  await click(page, '.hr-intro button');
  await page.waitForSelector('.au-options button');
  yield 'audit: küsimus';
  if (await click(page, '.au-opt, .au-admit')) yield 'audit: vastus';
}

/** Kõik sissetulevad kõned: kõne ise vastusevalikutega ja kõige pikem vastus koos „Pane toru ära" nupuga. */
async function* walkCalls(page: Page): AsyncGenerator<string> {
  const calls = (await page.evaluate('window.__calls()')) as { id: string; longest: number }[];
  await mount(page, 'calls');
  await page.waitForSelector('.desk-scene', { state: 'attached' });
  for (const c of calls) {
    await page.waitForSelector('.phone.ringing', { state: 'attached', timeout: 8000 });
    await click(page, '.phone');
    await page.waitForSelector('.modal .call-opts [data-i]', { state: 'attached' });
    yield `kõne ${c.id}`;
    await click(page, `.modal .call-opts [data-i="${c.longest}"]`);
    await page.waitForSelector('.modal .call-reply', { state: 'attached' });
    yield `kõne ${c.id}: vastus`;
    await click(page, '.modal .btn-hang');
    await page.waitForFunction(`!document.querySelector('.modal-backdrop')`, null, { timeout: 5000 });
  }
}

/** Kontroll ise: meelega katki tehtud paigutus peab vea andma, muidu ei tähenda roheline tulemus midagi. */
describe('kontroll leiab vead', () => {
  const broken = async (css: string) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', 'en');`);
    const page = await ctx.newPage();
    try {
      await page.goto(base);
      await page.waitForSelector('.scene.title .btn-new');
      await settle(page);
      expect(await page.evaluate(probe, ALLOW), 'terve tiitel on puhas').toEqual([]);
      await page.addStyleTag({ content: css });
      await settle(page);
      return await page.evaluate(probe, ALLOW);
    } finally {
      await ctx.close();
    }
  };

  it('ekraanist kõrgem kaart, mida ei saa kerida (nagu ingliskeelne tiitel telefonis oli)', async () => {
    const found = await broken('.mobile .title { display: grid !important; place-items: center; overflow: visible !important; } .mobile .title-box { zoom: 1.6 !important; }');
    expect(found.some((p) => p.startsWith('clipped:'))).toBe(true);
  });

  it('tekst, mis ei mahu oma nupu sisse', async () => {
    const found = await broken('.btn-new { width: 50px !important; white-space: nowrap !important; overflow: hidden !important; }');
    expect(found.some((p) => p.startsWith('spill:') && p.includes('New game'))).toBe(true);
  });

  it('tekst teise teksti peal', async () => {
    const found = await broken('.title .tagline { position: relative; top: -44px; background: #fff; }');
    expect(found.some((p) => /^(overlap|covered):/.test(p) && p.includes('logo'))).toBe(true);
  });

  it('telefonis jääb avatud digilugu poolikult vahendite peale (nagu alates päevast 21 oli)', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', 'et');`);
    await ctx.addInitScript(MOUNT_JS);
    const page = await ctx.newPage();
    try {
      await page.goto(base);
      await page.waitForSelector('.scene.title .btn-new');
      await mount(page, 'desk', 22);
      await page.waitForSelector('.desk-scene');
      await closeModal(page);
      await click(page, '.dl-toggle');
      await settle(page);
      expect(await page.evaluate(probe, ALLOW), 'terve laud on puhas').toEqual([]);
      await page.addStyleTag({ content: '.mobile .digilugu { bottom: calc(156px + var(--drawers)) !important; }' });
      await settle(page);
      const found = (await page.evaluate(probe, ALLOW)) as string[];
      expect(found.some((p) => p.startsWith('overlap:') && p.includes('button.tool'))).toBe(true);
    } finally {
      await ctx.close();
    }
  });

  it('külgsuunas keriv stseen', async () => {
    const found = await broken('.mobile .title-box { width: 520px !important; flex: none !important; }');
    expect(found.some((p) => p.startsWith('sideways:') || p.startsWith('clipped:'))).toBe(true);
  });
});

describe('patsiendi sisenemine', () => {
  // Lahkumise üleminek (.leave) käivitus WebKitis ka järgmise patsiendi tulekul, sisenemise kaadrite kõrval:
  // kui kaadrid lõppesid, hüppas patsient tagasi ja libises teist korda sisse. Sisenemisel tohib käia ainult `enter`.
  it('teine patsient tuleb sisse ühe animatsiooniga, lahkumise üleminekut ei käivitu', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', 'et');`);
    await ctx.addInitScript(MOUNT_JS);
    const page = await ctx.newPage();
    const anims = () => page.evaluate(`document.querySelector('.portrait').getAnimations().map((a) => a.constructor.name + ':' + (a.animationName || a.transitionProperty))`) as Promise<string[]>;
    try {
      await page.goto(base);
      await page.waitForSelector('.scene.title .btn-new');
      await mount(page, 'desk', 2);
      await page.waitForSelector('.desk-scene', { state: 'attached' });
      expect(await click(page, '.btn-next')).toBe(true);
      expect(await anims()).toEqual(['CSSAnimation:enter']);
      // Esimene patsient saadetakse ära: portree lahkub (.leave) ja tühjeneb.
      await page.waitForFunction(`[...document.querySelectorAll('.stamp')].some((s) => !s.disabled)`);
      expect(await click(page, '.stamp-keeldu')).toBe(true);
      await page.waitForFunction(`document.querySelector('.portrait.leave') && !document.querySelector('.portrait svg')`, null, { timeout: 15000 });
      await page.waitForFunction(`!document.querySelector('.btn-next').disabled`);
      expect(await click(page, '.btn-next')).toBe(true);
      expect(await anims()).toEqual(['CSSAnimation:enter']);
      await page.waitForTimeout(250);
      expect(await anims()).toEqual(['CSSAnimation:enter']);
    } finally {
      await ctx.close();
    }
  });
});

describe.concurrent('paigutus: miski ei jää lõigatuks ega kättesaamatuks', () => {
  for (const layout of WALKED)
    for (const lang of LANGS)
      it(`${layout.name}, ${lang}`, async () => {
        const phone = layout.w < 760;
        const ctx = await browser.newContext({ viewport: { width: layout.w, height: layout.h }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 });
        await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', ${JSON.stringify(lang)});`);
        await ctx.addInitScript(MOUNT_JS);
        const page = await ctx.newPage();
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const problems: string[] = [];
        let screens = 0;
        try {
          for await (const screen of walk(page, phone)) {
            screens++;
            await settle(page);
            for (const p of await page.evaluate(probe, ALLOW)) problems.push(`${screen} · ${p}`);
            // Laual on ülariba üks rida (murdumine lükkaks kogu laua alla).
            if (!phone && (await has(page, '.topbar'))) {
              const h = (await page.evaluate(`document.querySelector('.topbar').offsetHeight`)) as number;
              if (h > 56) problems.push(`${screen} · ülariba murdub kahele reale (${h}px)`);
            }
          }
        } finally {
          await ctx.close();
        }
        expect(errors, 'lehel tekkinud vead').toEqual([]);
        expect(screens, 'läbi käidud ekraanid').toBeGreaterThan(50);
        expect(problems, `${problems.length} paigutuse viga`).toEqual([]);
      });
});

describe.concurrent('paigutus: kõik kõned mahuvad', () => {
  for (const layout of WALKED)
    for (const lang of LANGS)
      it(`kõned: ${layout.name}, ${lang}`, async () => {
        const phone = layout.w < 760;
        const ctx = await browser.newContext({ viewport: { width: layout.w, height: layout.h }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 });
        await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', ${JSON.stringify(lang)});`);
        await ctx.addInitScript(MOUNT_JS);
        const page = await ctx.newPage();
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        const problems: string[] = [];
        let screens = 0;
        let total = 0;
        try {
          await page.goto(base);
          await page.waitForSelector('.scene.title .btn-new');
          total = ((await page.evaluate('window.__calls()')) as unknown[]).length;
          for await (const screen of walkCalls(page)) {
            screens++;
            await settle(page);
            for (const p of await page.evaluate(probe, ALLOW)) problems.push(`${screen} · ${p}`);
          }
        } finally {
          await ctx.close();
        }
        expect(errors, 'lehel tekkinud vead').toEqual([]);
        expect(total, 'mängu kõned').toBeGreaterThan(40);
        expect(screens, 'kontrollitud seisud: iga kõne ja selle vastus').toBe(2 * total);
        expect(problems, `${problems.length} paigutuse viga`).toEqual([]);
      });
});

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
import { flowTests, MARKS_SERVER } from './flow';
import { probe } from './probe';
import { COLLECTIBLE_ENDINGS, fateKey } from '../../src/collection';
import { FATES } from '../../src/content/fates';
import { COFFEE_TALKS } from '../../src/content/maie';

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

/**
 * LAYOUT_SHARD="1/12" jooksutab ühe masina osa (avaldamisel jookseb kontroll paljudes masinates korraga). Iga test läheb
 * järjest sellesse masinasse, kus on seni kõige vähem tööd (`cost` on ligikaudne aeg sekundites): jaotus on igas masinas
 * sama ja masinad lõpetavad umbes korraga. Pikk test jaga osadeks, muidu määrab tema kogu avaldamise aja.
 * LAYOUT_QUICK=1 (`npm run test:layout:quick`) jätab vahele iga patsiendi, väite ja leiu läbikäigu ning kõned muudes kujudes
 * kui laud ja kõige madalam telefon: kiire kontroll paigutuse muutmise ajal. Avaldamisel jooksevad kõik.
 */
const SHARD = process.env.LAYOUT_SHARD?.match(/^(\d+)\/(\d+)$/)?.slice(1).map(Number);
const QUICK = !!process.env.LAYOUT_QUICK;
const load: number[] = Array(SHARD?.[1] ?? 1).fill(0);
function sit(name: string, fn: () => Promise<void>, { cost = 1, heavy = false } = {}): void {
  const machine = load.indexOf(Math.min(...load));
  load[machine] += cost;
  const mine = !SHARD || machine === SHARD[0] - 1;
  (mine && !(heavy && QUICK) ? it : it.skip)(name, () => survivingCrash(name, fn));
}
/** Suur kiri (sätetes): lehel enne laadimist. */
const BIG_TEXT_JS = `localStorage.setItem('perearst-palun-text', '1');`;

/** Päevad, mille laud ja õhtu läbi käiakse: algus, PADI ja uus aeg, palju vahendeid ja templeid, vaimne tervis. */
// 9, 11, 14, 18 ja 25 on erilised päevad (elektrikatkestus, resident, Maie haige, kontrollija, resident tagasi).
const DESK_DAYS = [1, 5, 9, 11, 12, 14, 16, 18, 22, 25, 27];
const MORNING_DAYS = [1, 9, 11, 12, 14, 18, 25, 27];
const EVENING_DAYS = [1, 5, 15, 22, 25];

/**
 * Teadaolevad erandid: mis on nii mõeldud. Iga rida vajab põhjust; uut erandit lisa ainult siis, kui ekraan on
 * päriselt korras.
 */
const ALLOW: { sel: string; kind: string; by?: string; why: string }[] = [
  { sel: '.pg-track', kind: 'sideways', why: 'telefoni lehed käivad külgsuunas (scroll-snap)' },
  { sel: '.fates-track', kind: 'sideways', why: 'lõpu tegelased käivad ükshaaval, libistades (scroll-snap)' },
  { sel: '.hr-sheets', kind: 'sideways', why: 'kuulamise reeglite lehed käivad külgsuunas (scroll-snap)' },
  { sel: '.rb-chips', kind: 'sideways', why: 'käsiraamatu filtrid on keritav rida, noolega "veel"' },
  { sel: '.rb-chips', kind: 'overlap covered', by: '.rb-more', why: 'nool "veel" on keritava filtririba serva peal' },
  { sel: '.title', kind: 'overlap covered', by: '.debug-panel', why: 'testija valikud avanevad tiitli peale' },
  { sel: '#stage', kind: 'overlap covered', by: '.mk', why: 'testija lipp ja märkimise riba on mängu peal; mõlemat saab kõrvale lükata' },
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
// Uus stseen peatab eelmise: mängus lõpetab laud ise oma kella, aga siin võetakse stseen lihtsalt ära. Muidu käiksid
// kümnete vanade laudade kellad ja jutud taustal edasi ja aeglane masin (WebKit) hanguks. Vana stseeni kaadreid ja taimereid ei käivitata.
let scene = 0;
for (const name of ['requestAnimationFrame', 'setTimeout']) {
  const original = window[name];
  window[name] = (f, ...rest) => {
    const mine = scene;
    return original.call(window, (...args) => { if (mine === scene) f(...args); }, ...rest);
  };
}
window.__mount = async (kind, n) => {
  scene++;
  const stage = document.getElementById('stage');
  stage.querySelectorAll('.scene, .modal-backdrop').forEach((x) => x.remove());
  // Täis-URL: WebKitis pole süstitud skriptil alus-URL-i ja suhteline import ebaõnnestub.
  const m = (p) => import(new URL(p, location.href).href);
  const { DAYS } = await m('/src/content/days/index.ts');
  const sim = async (name, opts) => {
    const { simulate, STRATEGIES } = await m('/src/sim/simulate.ts');
    return simulate(STRATEGIES.find((x) => x.name.startsWith(name)), 1, opts);
  };
  const before = async (day) => { const s = (await sim('perfect, activist', { days: day - 1 })).state; s.day = day; s.persona = 'kuulaja'; s.doctorName = 'Maximiliane von Õunapuu'; return s; };
  const scale = () => stage.getBoundingClientRect().width / stage.offsetWidth;
  if (kind === 'lang') return void (await m('/src/scenes/language.ts')).runLanguagePick(stage);
  if (kind === 'intro') return void (await m('/src/scenes/intro.ts')).runIntro(stage);
  if (kind === 'morning') return void (await m('/src/scenes/morning.ts')).runMorning(stage, DAYS[n - 1], {});
  if (kind === 'desk') return void (await m('/src/scenes/desk.ts')).runDesk(stage, await before(n), DAYS[n - 1], scale);
  if (kind === 'evening') {
    const s = await before(n);
    // Raske õhtu: vead trahvidega, kingid, sündmused, külm ja näljane pere. Nii on kõik kaardid pikimad.
    s.family = { hungry: 2, cold: 2, childSick: true };
    s.burnout = 85;
    // Pikima tugevuse ja nõrkusega arst.
    s.persona = 'kohalik';
    // Investeeringud: tavaliselt kõik pakkumised, päeval 15 pooled juba ostetud; raha jätkub.
    s.money = Math.max(s.money, 400);
    s.investments = n === 15 ? ['ootesaal', 'raamatupidaja'] : [];
    if (n === 15) s.flags = [...new Set([...s.flags, 'blogi', 'blogi_kass', 'selts_liige', 'seltsi_auditid', 'kiirretsept_teatatud', 'tanel_tunnistab', 'leida_liitlane', 'ajakirjanik_tuttav', 'maie_palk', 'triin_kaitse', 'lubadus:triin_abi:murtud'])];
    // Kuulamise vahekokkuvõtte õhtul pikim Maie lause („kaugel"): liitlasi ega tõendeid pole.
    if (n === 25) { s.flags = []; }
    // Samal õhtul kauge pere pikad laused ja lubatud talvepidu.
    if (n === 25) { s.family = { hungry: 0, cold: 0, childSick: false }; s.bond = 20; s.flags.push('lubadus:mia_lumi'); }
    // Pikim meeldetuletus lubadusest, mis vajab vaba tundi.
    s.flags.push('lubadus:raamatukogu');
    const long = DAYS[n - 1].patients.slice(0, 3);
    const r = {
      serviceFees: 12, fines: 60, unseen: 2, rebooked: 3, left: 1, seen: 9, leftAt: 480 + 9 * 60 + 20, startMoney: s.money - 15, ownTests: 20, aiFees: 3,
      citations: long.map((p, i) => ({ name: p.name, reason: p.onWrong && p.explain ? p.explain : 'Vale otsus: ' + p.name, fine: i ? 30 : 0, topics: [] })),
      log: long.map((p) => ({ icon: '🩺', text: p.name + ': ' + (p.complaint || '').slice(0, 120), bold: p.name })),
      // Kõik märgid korraga: kõige pikem arvude rida.
      answeredRight: 4, unanswered: 2, invited: 2, sameDay: 3, sameDayLeft: 1, tally: { noShow: 1, convinced: 2, offended: 1, doses: 10, served: 4, vaccineWait: 2, unanswered: 2 },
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
    return void (await m('/src/scenes/title.ts')).runEnding(stage, 'pankrot', s, Array.from({ length: 30 }, (_, i) => i + 1));
  }
  if (kind === 'endfilm') {
    const [id, flag] = String(n).split(':');
    return void (await m('/src/scenes/endingFilm.ts')).runEndingFilm(stage, id, flag ? [flag] : []);
  }
  if (kind === 'holiday') {
    // Mängija ei saa kõiki pikimaid tekste korraga: seis tuleb testist, tekstid ja pildid mängust.
    const { HOLIDAYS, variantOf } = await m('/src/content/holidays.ts');
    const h = HOLIDAYS.find((x) => x.id === n);
    const { t } = await m('/src/i18n/index.ts');
    const len = (sh, v) => t('holiday.' + h.id + '.' + sh.id + '.' + v.id, { name: 'Hilda Tamm' }).length;
    const longest = { ...h, shots: h.shots.map((sh) => ({ ...sh, variants: [{ ...[...sh.variants].sort((a, b) => len(sh, b) - len(sh, a))[0], when: undefined }] })) };
    return void (await m('/src/scenes/holidayFilm.ts')).runHolidayFilm(stage, longest, await before(h.before));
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
    const [part, parts] = String(n).split('/').map(Number);
    setTestCalls(DAYS.flatMap((d) => d.calls).filter((_, i) => i % parts === part), true);
    return void (await m('/src/scenes/desk.ts')).runDesk(stage, await before(2), DAYS[1], scale);
  }
  if (kind === 'patient') {
    // Üks patsient tühja laua taga („päev|id|remote"): tingimused maas, ilma ajata tulija on järjekorras, kiri on kohe postkastis.
    const [d, id, remote] = String(n).split('|');
    const { allCases } = await m('/src/rules/alternates.ts');
    const { newGame } = await m('/src/state/gameState.ts');
    const day = DAYS[Number(d) - 1];
    const { findCase } = await m('/src/content/days/index.ts');
    const c = { ...(allCases(day).find((p) => p.id === id) ?? findCase(id)) };
    for (const k of ['ifFlag', 'ifNotFlag', 'walkIn', 'alternateOf']) delete c[k];
    if (remote) c.remote = { ...c.remote, atMinute: 0 };
    else delete c.remote;
    const s = newGame();
    s.day = day.day;
    // Lihtsad külmetused jõuavad arstini ainult siis, kui õde Maiet pole.
    if ((await m('/src/content/nurse.ts')).isNurseCase(c)) s.flags.push('maie_lahkus');
    return void (await m('/src/scenes/desk.ts')).runDesk(stage, s, { ...day, patients: [c], alternates: [], calls: [] }, scale);
  }
  if (kind === 'coffee' || kind === 'maie') {
    // Kohvijutt number n (paaris: Maie räägib, paaritu: meenutamine) või Maie abi suure usaldusega päeval n.
    const { newGame } = await m('/src/state/gameState.ts');
    const { COFFEE_TALKS } = await m('/src/content/maie/index.ts');
    // Kohvi pakutakse alles kella 11-st: kontroll ei oota.
    (await m('/src/rules/maie.ts')).COFFEE.from = 0;
    const s = newGame(1);
    s.day = kind === 'maie' ? n : 30;
    s.trust = 100;
    const at = kind === 'coffee' ? Math.floor(n / 2) : COFFEE_TALKS.length;
    s.coffee = Object.fromEntries(COFFEE_TALKS.slice(0, at).map((x) => [x.id, { day: 1, recalled: true }]));
    if (kind === 'coffee' && n % 2) s.coffee[COFFEE_TALKS[at].id] = { day: 1 };
    const day = DAYS[s.day - 1];
    return void (await m('/src/scenes/desk.ts')).runDesk(stage, s, { ...day, calls: [], twist: undefined }, scale);
  }
  if (kind === 'claims') {
    // Kõik väited järjest (tingimused maas) ja kõik tõendid ning tunnistajad kaustas: kõige pikem kaartide rida.
    const { CLAIMS } = await m('/src/content/hearing/index.ts');
    const { EVIDENCE, WITNESSES, weakFlag } = await m('/src/content/hearing/evidence.ts');
    for (const c of CLAIMS) for (const k of ['ifFlag', 'ifNotFlag', 'orFlag', 'ifAuditRisk']) delete c[k];
    const s = (await sim('perfect, activist')).hearingState;
    s.flags.push(...EVIDENCE.map((e) => e.from), ...WITNESSES.flatMap((w) => w.steps));
    // Iga teine tõend on nõrk (alla on joonitud vale rida): kaardil on märge.
    s.flags.push(...EVIDENCE.filter((e, i) => e.proof && i % 2).map((e) => weakFlag(e.id)));
    s.flags = s.flags.filter((f) => f !== 'leida_myys' && !f.endsWith(':murtud'));
    return void (await m('/src/scenes/hearing.ts')).runHearing(stage, s);
  }
  if (kind === 'findings') {
    // Auditi leiud antud otsustest („päev|id|liik|remote", komadega): iga patsiendi põhjendus on mõne leiu valik.
    const { newGame } = await m('/src/state/gameState.ts');
    const { findCase } = await m('/src/content/days/index.ts');
    const s = newGame();
    s.day = 29;
    s.auditRisk = 100;
    s.history = String(n).split(',').map((spec) => {
      const [d, id, kind, remote] = spec.split('|');
      const c = findCase(id);
      const stamp = kind === 'kiirabi' ? 'kiirabi' : kind === 'altkaemaks' ? c.correct[0] : ['kinnita', 'saatekiri'].find((x) => !c.correct.includes(x));
      return { day: Number(d), caseId: id, stamp, correct: kind === 'altkaemaks', overBudget: false, bribe: kind === 'altkaemaks', ...(remote ? { remote: true } : {}) };
    });
    return void (await m('/src/scenes/audit.ts')).runAudit(stage, s);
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
// Iga patsient (ka varupatsiendid ja vabale ajale tulijate iga jutt): kirjana tulija postkastist ja kohale tulles, kui tal on ka jutt.
// Vabale ajale tulijad on päeval 22 (kõige rohkem vahendeid).
const fillers = async () => {
  const { DAYS } = await import(new URL('/src/content/days/index.ts', location.href).href);
  const { fillerSamples } = await import(new URL('/src/content/sameDay.ts', location.href).href);
  const { messageSamples } = await import(new URL('/src/content/messages.ts', location.href).href);
  const { echoSamples } = await import(new URL('/src/rules/echo.ts', location.href).href);
  const { noteSamples } = await import(new URL('/src/content/nurse.ts', location.href).href);
  // Igapäevastest kirjadest iga liigi pikim näide.
  const longest = new Map();
  for (const m of messageSamples(DAYS, 12)) {
    const key = m.c.wants + m.c.correct;
    const size = (x) => x.c.remote.text.length;
    if (!longest.has(key) || size(longest.get(key)) < size(m)) longest.set(key, m);
  }
  return [...fillerSamples(DAYS[21]).map((c) => ({ day: 22, c })), ...echoSamples(DAYS[21]).map((c) => ({ day: 22, c })), ...longest.values(), ...noteSamples(DAYS)];
};
window.__patients = async () => {
  const { DAYS } = await import(new URL('/src/content/days/index.ts', location.href).href);
  const { allCases } = await import(new URL('/src/rules/alternates.ts', location.href).href);
  return [...DAYS.flatMap((d) => allCases(d).map((c) => ({ day: d.day, c }))), ...(await fillers())].flatMap(({ day, c }) => [
    ...(c.remote ? [{ spec: day + '|' + c.id + '|remote', docs: c.documents.length }] : []),
    ...(!c.remote || c.lines.length ? [{ spec: day + '|' + c.id, docs: c.documents.length }] : []),
  ]);
};
// Auditi leiud: iga otsus, mille audiitor võib üle vaadata. Kirja peale tehtud otsusel on teine põhjendus (läbivaatust polnud).
window.__findings = async () => {
  const { DAYS } = await import(new URL('/src/content/days/index.ts', location.href).href);
  const { allCases } = await import(new URL('/src/rules/alternates.ts', location.href).href);
  return [...DAYS.flatMap((d) => allCases(d).map((c) => ({ day: d.day, c }))), ...(await fillers())].flatMap(({ day, c }) => [
    day + '|' + c.id + '|' + (c.correct.includes('kiirabi') ? 'kiirabi' : 'vale_otsus'),
    ...(c.remote ? [day + '|' + c.id + '|vale_otsus|remote'] : []),
    ...(c.bribe ? [day + '|' + c.id + '|altkaemaks'] : []),
  ]);
};
window.__claims = async () => {
  const { CLAIMS } = await import(new URL('/src/content/hearing/index.ts', location.href).href);
  return CLAIMS.map((c) => ({ id: c.id, answers: [...c.refutedBy.map((x) => '[data-ev="' + x + '"]'), ...c.witnesses.map((x) => '[data-w="' + x + '"]')] }));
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

/** Sisukontrollis (paberid, väited, leiud) on ekraane sadu: taimerid käivad 50 korda kiiremini, animatsioonid on kohe läbi ja ilm akna taga seisab. */
const FAST_JS = `
(() => {
  const later = window.setTimeout;
  window.setTimeout = (f, ms, ...a) => later(f, (Number(ms) || 0) / 50, ...a);
  const css = '*, *::before, *::after { animation-duration: 1ms !important; animation-delay: 0s !important; transition-duration: 0s !important; transition-delay: 0s !important; } .cab-view * { animation: none !important; }';
  document.addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: css })));
})();
`;

/** Sisukontroll käib laual ja kõige madalamal telefonil: kõrgemal telefonil on lava sama lai ja ruumi rohkem. */
const CONTENT_LAYOUTS = (() => {
  const phones = WALKED.filter((l) => l.w < 760).sort((a, b) => a.h / a.w - b.h / b.w);
  return [...WALKED.filter((l) => l.w >= 760), ...phones.slice(0, 1)];
})();

let server: ViteDevServer;
let browser: Browser;
let base = '';

beforeAll(async () => {
  // Märgete server on väljamõeldud: testid ei saada kunagi midagi päris serverisse (vt flow.ts).
  server = await createServer({ logLevel: 'silent', define: { 'import.meta.env.VITE_MARKS_URL': JSON.stringify(MARKS_SERVER) }, server: { port: 0, host: '127.0.0.1' } });
  await server.listen();
  const addr = server.httpServer!.address();
  base = `http://127.0.0.1:${typeof addr === 'object' && addr ? addr.port : 5173}/`;
  browser = await launch();
});

/** LAYOUT_BROWSER=webkit käivitab sama kontrolli Safari mootoriga (iPhone'i brauser); vaikimisi Chromium. */
const launch = () => (process.env.LAYOUT_BROWSER === 'webkit' ? webkit.launch() : chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }));

let relaunch: Promise<void> | null = null;
/**
 * Kui brauser ise kokku jookseb (WebKit teeb seda koormatud masinas väga harva), ei ütle see paigutuse kohta midagi:
 * see üks kontroll käib uues brauseris ühe korra uuesti. Paigutuse vead, puuduvad paberid ja ajalõpud ei kordu kunagi,
 * ja kui meie leht jooksutab brauseri kokku ka teisel korral, on kontroll punane.
 */
async function survivingCrash(name: string, fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (e) {
    if (!/browser has been closed|Target crashed/.test(String(e))) throw e;
    console.warn(`::warning::Brauser jooksis kokku, kontrollin uuesti: ${name}`);
    if (!browser.isConnected()) await (relaunch ??= launch().then((b) => { browser = b; }).finally(() => { relaunch = null; }));
    await fn();
  }
}

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

/** Ootab, kuni kiri on laetud, lõplikud animatsioonid läbi ja suurendus (autoGrow) uuesti mõõdetud. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(`(async () => {
    await document.fonts.ready;
    // Koormatud masinas võib paber hakata lauale libisema alles pärast esimest vaatamist: vaata uuesti, kuni ükski animatsioon ei käi.
    const end = Date.now() + 5000;
    for (;;) {
      // Aknavaade (ilm ja valgus) on ainult kaunistus: selle aeglane hämardumine ei muuda paigutust ja seda ei oodata.
      const finite = document.getAnimations().filter((a) => a.playState !== 'finished' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && !a.effect.target?.closest('.cab-view'));
      if (finite.length) await Promise.race([Promise.allSettled(finite.map((a) => a.finished)), new Promise((r) => setTimeout(r, 2500))]);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
      if (!finite.length || Date.now() > end) break;
    }
  })()`);
}

const mount = (page: Page, kind: string, n?: number | string) => page.evaluate(`window.__mount(${JSON.stringify(kind)}, ${JSON.stringify(n ?? null)})`);
const has = (page: Page, sel: string) => page.evaluate(`!!document.querySelector(${JSON.stringify(sel)})`) as Promise<boolean>;
/** Klõps lehe sees (ei oota nähtavust ega keri): nupp võib olla lava skaleerimise tõttu Playwrighti jaoks „kaetud". */
const click = (page: Page, sel: string) =>
  page.evaluate(`(() => { const b = document.querySelector(${JSON.stringify(sel)}); if (b) b.click(); return !!b; })()`) as Promise<boolean>;
/** Vastab kuulamisel kaardiga: laual klõps kaardil, telefonis kaart avatakse (oma lehel) ja esitatakse all oleva nupuga. */
const present = async (page: Page, sel: string) => {
  if (!(await has(page, '.hr-hall .hr-present')) || !(await has(page, '#stage.mobile'))) return click(page, sel);
  await page.evaluate(`(() => { const c = document.querySelector(${JSON.stringify(sel)}); if (c) document.querySelector('.hr-tab[data-tab="' + (c.dataset.ev ? 'ev' : 'wit') + '"]').click(); })()`);
  await click(page, sel);
  return click(page, '.hr-present:not(:disabled)');
};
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

/** Avaekraan ja hommikud. Iga `yield` on üks seis, mida kontrollitakse; kõik käigud algavad tiitlist. */
/** Testija märkimise riba ja aken: kõik nupud ekraanil, tekst oma kastis ja riba nupud ühes reas. */
const MARKS_FIT_JS = `(() => {
  const out = [];
  for (const e of document.querySelectorAll('.mk-bar, .mk-bar *, .mk-sheet, .mk-sheet *')) {
    if (!e.checkVisibility() || e.closest('.mk-list li')) continue;
    const r = e.getBoundingClientRect(), name = e.className + ' „' + (e.textContent || '').slice(0, 30) + '"';
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) out.push('ekraanist väljas: ' + name);
    if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push('tekst ei mahu: ' + name);
  }
  if (new Set([...document.querySelectorAll('.mk-bar .btn')].map((b) => b.offsetTop)).size > 1) out.push('riba nupud on mitmes reas');
  return out;
})()`;

async function* walkStart(page: Page): AsyncGenerator<string> {
  yield 'tiitel';
  await click(page, '.btn-new');
  await page.waitForSelector('.modal');
  yield 'tiitel: arsti valik';
  for (const id of ['audiitor', 'kohalik']) {
    await click(page, `.look-pick[data-doctor="${id}"]`);
    yield `tiitel: lukus arst ${id}`;
  }
  await closeModal(page);
  await click(page, '.btn-settings');
  await page.waitForSelector('.sound-modal .snd-t');
  yield 'tiitel: sätted';
  await click(page, '.snd-close');
  await click(page, '.btn-lang');
  await page.waitForSelector('.lang-modal .lang-pick');
  yield 'tiitel: keele valik';
  await closeModal(page);
  // Testija link: valikud on tiitlil näha ainult siis (debug/access.ts); pärast jälle mängija vaade.
  const home = page.url();
  await page.goto(`${home}?testija`);
  await page.waitForSelector('.scene.title .debug-panel');
  yield 'tiitel: testija lingiga';
  // Tekstide märkimine (debug/marks.ts): riba, märke aken ja nimekiri mahuvad ekraanile. Need on lavast väljas, seega mõõdab neid `marksFit`.
  await page.waitForSelector('.mk-flag', { state: 'attached' });
  for (const [step, what] of [['.mk-flag', 'riba'], ['[data-mk="screen"]', 'märge'], ['[data-mk="save"]', 'riba märkega'], ['[data-mk="list"]', 'nimekiri'], ['[data-mk="clear"]', 'nimekirja kustutamine']]) {
    await click(page, `.mk ${step}`);
    expect(await page.evaluate(MARKS_FIT_JS), `testija märkimine: ${what}`).toEqual([]);
    yield `testija märkimine: ${what}`;
  }
  await click(page, '.mk [data-mk="close"]');
  await click(page, '.mk .mk-main');
  await click(page, '.debug-panel summary');
  await page.waitForSelector('.dbg-films');
  await click(page, '.dbg-films');
  await page.waitForSelector('.flm-modal');
  yield 'testija: pühade filmide valik';
  await click(page, '.flm-close');
  await page.waitForSelector('.debug-body select');
  yield 'tiitel: testija valikud';
  // Testija nupp „+1 h" kõige täiemal ülaribal (postkast, TI-abi ja erilise päeva märk).
  await mount(page, 'desk', 18);
  await page.waitForSelector('.btn-hour');
  yield 'laud: testija nupp +1 h';
  // Rühma koodiga testija (`?margi=kood`): enne esimest märget ütleme, mida saadetakse; server ei vasta ja märge jääb ootele.
  await page.goto(`${home}?testija=0&margi=proovikood`);
  await page.waitForSelector('.mk-flag', { state: 'attached' });
  for (const [step, what] of [['.mk-flag', 'mida saadetakse'], ['[data-mk="agree"]', 'riba loa järel'], ['[data-mk="screen"]', 'koodiga märge'], ['[data-mk="save"]', 'koodiga riba'], ['[data-mk="list"]', 'saatmata märge']]) {
    await click(page, `.mk ${step}`);
    expect(await page.evaluate(MARKS_FIT_JS), `testija märkimine: ${what}`).toEqual([]);
    yield `testija märkimine: ${what}`;
  }
  await page.evaluate(`Object.keys(localStorage).filter((k) => k.includes('margi')).forEach((k) => localStorage.removeItem(k))`);
  await page.goto(`${home}?testija=0`);
  await page.waitForSelector('.scene.title');

  // Lõppude kogu: kõik saatused avatud (pikimad tekstid), kaks lõppu veel lukus.
  const collection = { endings: COLLECTIBLE_ENDINGS.slice(2), fates: FATES.flatMap((f) => f.outcomes.map((o) => fateKey(f, o))) };
  await page.evaluate(`localStorage.setItem('perearst-palun.collection', ${JSON.stringify(JSON.stringify(collection))})`);
  await page.reload();
  await page.waitForSelector('.scene.title .btn-gallery');
  // Brauser pakub paigaldamist (Chrome/Android): tiitlis on siis ka „📲 Paigalda".
  await page.evaluate(`window.dispatchEvent(Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => {}, userChoice: Promise.resolve({ outcome: 'dismissed' }) }))`);
  await page.waitForSelector('.btn-install:not(.hidden)');
  yield 'tiitel: lõppude ja paigaldamise nupuga';
  // iPhone: nupp avab juhise (esimene klõps kasutab ära brauseri pakkumise).
  await page.evaluate(`Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', configurable: true })`);
  await click(page, '.btn-install');
  await page.waitForFunction(`!document.querySelector('.btn-install').classList.contains('hidden')`);
  await click(page, '.btn-install');
  await page.waitForSelector('.install-modal');
  yield 'tiitel: paigaldamise juhis';
  await closeModal(page);
  await click(page, '.btn-gallery');
  await page.waitForSelector('.gallery-modal');
  yield 'tiitel: lõpud';
  await page.evaluate(`document.querySelector('.gal-body').scrollTop = 1e6`);
  yield 'tiitel: lõpud, nimekirja lõpp';
  await closeModal(page);

  await mount(page, 'lang');
  yield 'keelevalik';
  await mount(page, 'intro');
  await page.waitForFunction(`(document.querySelector('.in-caption')?.textContent ?? '').length > 10`);
  yield 'sissejuhatav film';

  for (const d of MORNING_DAYS) {
    await mount(page, 'morning', d);
    yield `hommik ${d}`;
  }
}

/** Laud: antud päevade esimene patsient, aknad ja templid. */
async function* walkDesk(page: Page, phone: boolean, days: number[]): AsyncGenerator<string> {
  for (const d of days) {
    await mount(page, 'desk', d);
    await page.waitForSelector('.desk-scene');
    yield `laud ${d}: algus`;
    await closeModal(page);
    await click(page, '.btn-next');
    await page.waitForFunction(`!!document.querySelector('.doc, .modal, .padi-screen')`, undefined, { timeout: 8000 }).catch(() => {});
    await quiet(page);
    yield `laud ${d}: patsient`;
    await closeModal(page);
    // Madalas telefonis on vahendid sahtlis (nupp on peidus, kui riba on näha).
    if (phone && (await page.evaluate(`(() => { const b = document.querySelector('.tool-drawer'); return !!b && !!b.offsetParent && !b.disabled; })()`))) {
      await click(page, '.tool-drawer');
      await page.waitForSelector('.tools-modal');
      yield `laud ${d}: vahendite sahtel`;
      await closeModal(page);
    }
    if (await click(page, '.btn-rules')) {
      await page.waitForSelector('.modal');
      yield `laud ${d}: käsiraamat`;
      await closeModal(page);
    }
    if (d === DESK_DAYS[0] && (await click(page, '.btn-gear'))) {
      await page.waitForSelector('.sound-modal .btn-exit');
      yield `laud ${d}: sätted ja väljumine`;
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
      // Lisakõne paarispäeval: valik ja vastus.
      if (await click(page, '.out-pick[data-to="eri"]:not(:disabled)')) {
        yield `laud ${d}: lisakõne`;
        await click(page, '.out-answer');
        yield `laud ${d}: lisakõne vastus`;
        await click(page, '.btn-hang');
      }
      // Kuupäevakõne: pärast lisakõnet on telefon kinni, ava uuesti.
      if (await has(page, '.phone')) {
        await closeModal(page);
        await click(page, '.phone');
        await page.waitForTimeout(150);
      }
      if (await click(page, '.out-pick[data-to^="kp:"]:not(:disabled)')) yield `laud ${d}: kuupäevakõne`;
      await closeModal(page);
    }
    if (await click(page, '.stamp:not(:disabled)')) {
      await page.waitForTimeout(300);
      yield `laud ${d}: tempel`;
      await closeModal(page);
    }
    if (await click(page, '.stamp-keeldu:not(:disabled)')) {
      await page.waitForSelector('.dx-refusal');
      yield `laud ${d}: keeldumise põhjus`;
      await closeModal(page);
    }
  }
}

/** Õde Maie: iga kohvijutt mõlemas osas (vastus: kõige pikem) ja tema abi patsiendi juures. */
async function* walkMaie(page: Page): AsyncGenerator<string> {
  for (let n = 0; n < 2 * COFFEE_TALKS.length; n++) {
    await mount(page, 'coffee', n);
    await page.waitForSelector('.btn-maie[data-kind="coffee"]');
    if (!n) yield 'kohvipausi nupp';
    await click(page, '.btn-maie');
    const talk = COFFEE_TALKS[Math.floor(n / 2)];
    yield `kohv: ${talk.id} ${n % 2 ? 'meenutamine' : 'jutt'}`;
    const replies = (n % 2 ? talk.recall : talk.tell).options.map((o) => o.reply.length);
    await click(page, `.coffee [data-i="${replies.indexOf(Math.max(...replies))}"]`);
    yield `kohv: ${talk.id} ${n % 2 ? 'meenutamine' : 'jutt'}, vastus`;
  }
  // Kõige rohkem mõõtmisi, mida Maie teha oskab.
  await mount(page, 'maie', 27);
  await click(page, '.btn-next');
  await page.waitForSelector('.btn-maie[data-kind="help"]');
  await page.waitForTimeout(900);
  yield 'Maie abi: nupp';
  await click(page, '.btn-maie');
  yield 'Maie abi: valik';
  await click(page, '.btn-think');
  yield 'Maie abi: arvamus';
}

/** Õhtud, lõpud, lõpufilmid, kuulamine ja audit. */
async function* walkEnd(page: Page): AsyncGenerator<string> {
  for (const d of EVENING_DAYS) {
    await mount(page, 'evening', d);
    await page.waitForSelector('.evening .fam-face svg');
    yield `õhtu ${d}`;
    // Pikima selgitusega arv (tõendid) ja audiitori piir. Esimesel õhtul tõendeid ja liitlasi veel pole.
    // Päeval 15 on pikim ka liitlaste aken: võidetud, võimalikud ja kaotatud.
    if (d === 15) for (const n of [1, 2, 4]) if (await click(page, `.rs:nth-child(${n})`)) {
      yield `õhtu ${d}: arvu selgitus ${n}`;
      await click(page, '.btn-stat-close');
    }
    if (await click(page, '.res-actions .ra:not(:disabled)')) yield `õhtu ${d}: valik tehtud`;
    if (await click(page, '.ra.inv:not(:disabled)')) yield `õhtu ${d}: investeering valitud`;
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
  yield 'lõpp: aeg sai otsa';
  await page.evaluate(`document.querySelector('.btn-retry').click()`);
  await page.waitForSelector('.resume-modal .resume-calm');
  yield 'lõpp: päeva valik ja rahulik tempo';

  for (const f of (await page.evaluate('window.__films()')) as { spec: string; i: number }[]) {
    await mount(page, 'endfilm', f.spec);
    await page.waitForSelector('.end-film .in-caption');
    for (let i = 0; i < f.i; i++) await click(page, '.end-film .in-caption');
    yield `lõpufilm ${f.spec}: kaader ${f.i + 1}`;
  }

  // Pühade film: igal kaadril selle pikima tekstiga variant.
  for (const id of ['joulud', 'uusaasta']) {
    await mount(page, 'holiday', id);
    await page.waitForSelector('.holiday-film .in-caption');
    for (let i = 1; i <= 4; i++) {
      if (i > 1) await click(page, '.holiday-film .in-caption');
      yield `pühade film ${id}: kaader ${i}`;
    }
  }

  await mount(page, 'hearing');
  await page.waitForSelector('.hr-intro');
  yield 'kuulamine: sissejuhatus';
  for (const n of [2, 3]) {
    await click(page, '.hr-sheet-next');
    await page.waitForTimeout(600);
    yield `kuulamine: reeglite leht ${n}`;
  }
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
  if (await has(page, '#stage.mobile')) {
    await click(page, '.hr-tab[data-tab="wit"]');
    yield 'kuulamine: tunnistajate leht';
    await click(page, '.hr-tab[data-tab="ev"]');
    await click(page, '.hr-ev .hr-card:not(:disabled)');
    yield 'kuulamine: avatud tõend';
  }
  if (await present(page, '.hr-card:not(:disabled)')) yield 'kuulamine: vastus';

  await mount(page, 'audit');
  await page.waitForSelector('.hr-intro');
  yield 'audit: sissejuhatus';
  await click(page, '.hr-intro button');
  await page.waitForSelector('.au-options button');
  yield 'audit: küsimus';
  if (await click(page, '.au-opt, .au-admit')) yield 'audit: vastus';
}

/** Ülariba nuppude kaugus paremast servast (lava pikslites) ja ridade arv; `null`, kui lauda ekraanil pole. */
const NAV_BUTTONS = `(() => {
  const bar = document.querySelector('.topbar');
  if (!bar) return null;
  const r = bar.getBoundingClientRect(), b = [...bar.querySelectorAll('.btn')].map((e) => e.getBoundingClientRect());
  return { gap: Math.round((r.right - Math.max(...b.map((x) => x.right))) * bar.offsetWidth / r.width), rows: new Set(b.map((x) => Math.round(x.top + x.height / 2))).size };
})()`;

/** Kõik ekraanid osadeks jagatult; `min` on vähim seisude arv, et vaikselt lühenenud käik välja paistaks. */
const DESK_HALF = Math.ceil(DESK_DAYS.length / 2);
const WALKS: { name: string; min: number; cost: number; walk: (page: Page, phone: boolean) => AsyncGenerator<string> }[] = [
  { name: 'avaekraan ja hommikud', min: 27, cost: 15, walk: walkStart },
  { name: 'laud 1/2', min: 30, cost: 30, walk: (page, phone) => walkDesk(page, phone, DESK_DAYS.slice(0, DESK_HALF)) },
  { name: 'laud 2/2', min: 24, cost: 30, walk: (page, phone) => walkDesk(page, phone, DESK_DAYS.slice(DESK_HALF)) },
  { name: 'õde Maie', min: 36, cost: 12, walk: walkMaie },
  { name: 'õhtud, lõpud, kuulamine ja audit', min: 32, cost: 40, walk: walkEnd },
];

/** Kõik sissetulevad kõned: kõne ise vastusevalikutega ja kõige pikem vastus koos „Pane toru ära" nupuga. */
async function* walkCalls(page: Page, part: number, parts: number): AsyncGenerator<string> {
  const calls = ((await page.evaluate('window.__calls()')) as { id: string; longest: number }[]).filter((_, i) => i % parts === part);
  await mount(page, 'calls', `${part}/${parts}`);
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

/** Iga patsiendi paberid laual (telefonis ka avatud digilugu). `part`/`parts` jagab patsiendid mitme testi vahel. */
async function* walkPatients(page: Page, phone: boolean, part: number, parts: number): AsyncGenerator<string> {
  // LAYOUT_PATIENTS="d18-kalev,d24-rasmus" kontrollib ainult neid patsiente (vea uurimiseks).
  const only = process.env.LAYOUT_PATIENTS?.split(',');
  const all = ((await page.evaluate('window.__patients()')) as { spec: string; docs: number }[]).filter((p) => !only || only.includes(p.spec.split('|')[1]));
  for (const p of all.filter((_, i) => i % parts === part)) {
    await mount(page, 'patient', p.spec);
    await page.waitForSelector('.desk-scene', { state: 'attached' });
    await closeModal(page);
    await click(page, '.btn-next');
    // Pärib taimeriga, mitte iga kaadriga: koormatud masinas võib WebKit kaadrid mõneks ajaks peatada
    // (kord jõudsid paberid lauale alles 8 s järel). Puuduv paber on viga ka 20 s pärast.
    await page
      .waitForFunction(
        `document.querySelectorAll('.desk-surface .doc').length >= ${p.docs} && [...document.querySelectorAll('.stamp')].some((b) => !b.disabled)`,
        undefined,
        { timeout: 20_000, polling: 100 },
      )
      .catch(async (e: Error) => {
        const q = (sel: string) => `document.querySelector('${sel}')`;
        const seen = await page.evaluate(
          `JSON.stringify({ paberid: document.querySelectorAll('.desk-surface .doc').length, templid: [...document.querySelectorAll('.stamp')].filter((b) => !b.disabled).length, silt: ${q('.nameplate')}?.textContent, jargmine: ${q('.btn-next')}?.textContent, kinni: ${q('.btn-next')}?.disabled, aken: !!${q('.modal')}, kell: ${q('.tb-clock')}?.textContent, jutt: ${q('.dialog')}?.textContent.slice(0, 200) })`,
        );
        throw new Error(`patsient ${p.spec}: ootasin ${p.docs} paberit. Laual: ${String(seen)}. ${e.message}`);
      });
    yield `paberid ${p.spec}`;
    if (await click(page, '.btn-evidence:not(:disabled)')) {
      await page.waitForSelector('.dx-proof');
      yield `paberid ${p.spec}: tõendi rida`;
      await click(page, '.dx-proof .dx-pick');
      yield `paberid ${p.spec}: rida alla joonitud`;
    }
    if (phone && (await click(page, '.dl-toggle'))) yield `paberid ${p.spec}: tervise infosüsteem`;
  }
}

/** Iga kuulamise väide: kõigepealt ümberlükkamine (kui kaustas on õige kaart), siis teisel ringil vaikimine. */
async function* walkClaims(page: Page): AsyncGenerator<string> {
  const claims = (await page.evaluate('window.__claims()')) as { id: string; answers: string[] }[];
  for (const pass of ['refute', 'silent']) {
    await mount(page, 'claims');
    await page.waitForSelector('.hr-intro');
    await click(page, '.hr-start');
    await page.waitForSelector('.hr-record');
    await click(page, '.hr-next');
    for (const c of claims) {
      await page.waitForSelector('.hr-speech p');
      if (pass === 'refute') yield `väide ${c.id}`;
      const pick = pass === 'refute' ? c.answers.map((a) => `.hr-card${a}:not(:disabled)`).join(', ') : '';
      if (!pick || !(await present(page, pick))) await click(page, '.hr-silent');
      await page.waitForSelector('.hr-next:not(.hidden):not(:disabled)', { state: 'attached' });
      yield `väide ${c.id}: ${pass === 'refute' ? 'vastus' : 'vaikimine'}`;
      await click(page, '.hr-next');
    }
    await page.waitForSelector('.hr-vote', { state: 'attached' });
    if (pass === 'refute') yield 'hääletus';
    await click(page, '.vote-all');
    if (pass === 'silent') yield 'hääletus: kogu arvestus';
  }
}

/** Iga auditi leid: küsimus koos põhjenduste valikuga; vastus (ja altkäemaksu tagasimakse) igal altkäemaksul. */
async function* walkFindings(page: Page, part: number, parts: number): AsyncGenerator<string> {
  const all = ((await page.evaluate('window.__findings()')) as string[]).filter((_, i) => i % parts === part);
  // Audiitor vaatab korraga kuni neli otsust.
  for (let i = 0; i < all.length; i += 4) {
    const chunk = all.slice(i, i + 4);
    await mount(page, 'findings', chunk.join(','));
    await page.waitForSelector('.hr-intro');
    await click(page, '.hr-intro button');
    for (let k = 0; k < chunk.length; k++) {
      await page.waitForSelector('.au-options button:not(:disabled)');
      const spec = (await page.evaluate(`document.querySelector('.hr-speech .hr-who').textContent`)) as string;
      yield `leid ${spec}`;
      const bribe = await has(page, '.au-options .au-admit:only-child');
      await click(page, bribe ? '.au-admit' : '.au-opt');
      await page.waitForSelector('.hr-next:not(.hidden)', { state: 'attached' });
      if (bribe || k === 0) yield `leid ${spec}: vastus`;
      await click(page, '.hr-next');
    }
    await page.waitForSelector('.au-summary', { state: 'attached' });
  }
}

/**
 * iPhone'i avaekraanilt avatud mäng: iOS jätab ülaosa hägustamata ainult siis, kui ülaservas on kõige peal ühevärviline
 * fikseeritud riba, üle 10 px kõrge ja vähemalt 90% laiune (vt #safe-top style.css-is).
 */
describe('iPhone avaekraanilt', () => {
  const strip = (page: Page) =>
    page.evaluate(() => {
      const el = document.elementFromPoint(innerWidth / 2, 4) as HTMLElement;
      const cs = getComputedStyle(el);
      const stage = document.getElementById('stage')!.getBoundingClientRect();
      return {
        id: el.id,
        position: cs.position,
        solid: cs.backgroundColor !== 'transparent' && !/^rgba\(.*, 0(\.\d+)?\)$/.test(cs.backgroundColor) && cs.opacity === '1',
        wide: el.offsetWidth >= innerWidth * 0.9,
        tall: el.offsetHeight,
        gap: Math.round(stage.top) - el.offsetHeight,
        below: Math.round(innerHeight - stage.bottom),
        cover: document.querySelector<HTMLMetaElement>('meta[name="viewport"]')!.content.includes('viewport-fit'),
      };
    });
  const good = { id: 'safe-top', position: 'fixed', solid: true, wide: true, tall: 12, gap: 0, below: 0, cover: false };

  sit('ülaserva riba on kõige peal ja lava täidab ülejäänud ekraani, ka avatud aknaga', async () => {
    const ctx = await browser.newContext({ viewport: { width: 402, height: 812 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', 'et');
      Object.defineProperty(navigator, 'standalone', { value: true, configurable: true });
      Object.defineProperty(navigator, 'userAgent', { value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)', configurable: true });`);
    const page = await ctx.newPage();
    try {
      await page.goto(base);
      await page.waitForSelector('.scene.title .btn-new');
      await settle(page);
      expect(await strip(page)).toEqual(good);
      await page.click('.btn-settings');
      await page.waitForSelector('.modal-backdrop');
      expect(await strip(page), 'avatud aknaga').toEqual(good);
    } finally {
      await ctx.close();
    }
  });
});

describe('filmid', () => {
  // Chromiumis pärispuudutused CDP kaudu: brauser võib libistuse kerimiseks ära võtta (`pointercancel`), jsdom seda ei näita.
  // WebKitis saab testis puudutada ainult ühe koha peal, seepärast käib seal sama tee lohistades.
  sit('sissejuhatust saab libistada mõlemas suunas, ka kaarega', async () => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true });
    await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', 'et')`);
    const page = await ctx.newPage();
    try {
      await page.goto(base);
      await page.waitForSelector('.scene.title .btn-new');
      await page.locator('button', { hasText: 'Sissejuhatus' }).click();
      await page.waitForSelector('.intro-film .in-shot.on');
      const cdp = process.env.LAYOUT_BROWSER === 'webkit' ? null : await ctx.newCDPSession(page);
      const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', x = 0, y = 0) => cdp!.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      const swipe = async (...path: [number, number][]) => {
        if (cdp) await touch('touchStart', ...path[0]);
        else {
          await page.mouse.move(...path[0]);
          await page.mouse.down();
        }
        for (let s = 1; s < path.length; s++)
          for (let k = 1; k <= 5; k++) {
            const at = (c: 0 | 1) => path[s - 1][c] + ((path[s][c] - path[s - 1][c]) * k) / 5;
            await (cdp ? touch('touchMove', at(0), at(1)) : page.mouse.move(at(0), at(1)));
          }
        await (cdp ? touch('touchEnd') : page.mouse.up());
        return page.locator('.intro-film .in-shot.on').getAttribute('data-i');
      };
      expect(await swipe([320, 300], [120, 300]), 'otse vasakule').toBe('1');
      expect(await swipe([320, 320], [312, 300], [120, 250]), 'kaarega vasakule').toBe('2');
      expect(await swipe([90, 300], [97, 322], [300, 350]), 'kaarega paremale').toBe('1');
      expect(await swipe([300, 500], [292, 486], [120, 480]), 'teksti pealt vasakule').toBe('2');
    } finally {
      await ctx.close();
    }
  });
});

describe.concurrent('mängu kulg: stseenist stseeni', () => {
  flowTests(
    (name, fn) => sit(name, fn, { cost: 12 }),
    async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
      await ctx.addInitScript(FAST_JS);
      return { page: await ctx.newPage(), base };
    },
  );
});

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

  sit('ekraanist kõrgem kaart, mida ei saa kerida (nagu ingliskeelne tiitel telefonis oli)', async () => {
    const found = await broken('.mobile .title { display: grid !important; place-items: center; overflow: visible !important; } .mobile .title-box { zoom: 2.4 !important; }');
    expect(found.some((p) => p.startsWith('clipped:'))).toBe(true);
  });

  sit('tekst, mis ei mahu oma nupu sisse', async () => {
    const found = await broken('.btn-new { width: 50px !important; white-space: nowrap !important; overflow: hidden !important; }');
    expect(found.some((p) => p.startsWith('spill:') && p.includes('New game'))).toBe(true);
  });

  sit('tekst teise teksti peal', async () => {
    const found = await broken('.title .tagline { position: relative; top: -44px; background: #fff; }');
    expect(found.some((p) => /^(overlap|covered):/.test(p) && p.includes('logo'))).toBe(true);
  });

  sit('telefonis jääb avatud digilugu poolikult vahendite peale (nagu alates päevast 21 oli)', async () => {
    // Lava 818: madalamas telefonis on vahendid sahtlis ja riba pole näha.
    const ctx = await browser.newContext({ viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true });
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

  sit('külgsuunas keriv stseen', async () => {
    const found = await broken('.mobile .title-box { width: 520px !important; flex: none !important; }');
    expect(found.some((p) => p.startsWith('sideways:') || p.startsWith('clipped:'))).toBe(true);
  });
});

describe('patsiendi sisenemine', () => {
  // Lahkumise üleminek (.leave) käivitus WebKitis ka järgmise patsiendi tulekul, sisenemise kaadrite kõrval:
  // kui kaadrid lõppesid, hüppas patsient tagasi ja libises teist korda sisse. Sisenemisel tohib käia ainult `enter`.
  sit('teine patsient tuleb sisse ühe animatsiooniga, lahkumise üleminekut ei käivitu', async () => {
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
      expect(await click(page, '.dx-pick')).toBe(true);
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
  // Suur kiri: laual ja kõige madalamal telefonil (kõrgemal on ruumi rohkem).
  const runs = [...WALKED.map((layout) => ({ layout, big: false })), ...CONTENT_LAYOUTS.map((layout) => ({ layout, big: true }))];
  for (const { layout, big } of runs)
    for (const lang of LANGS)
      for (const { name, min, cost, walk } of WALKS)
        sit(`${name}: ${layout.name}, ${lang}${big ? ', suur kiri' : ''}`, async () => {
          const phone = layout.w < 760;
          const ctx = await browser.newContext({ viewport: { width: layout.w, height: layout.h }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 });
          await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', ${JSON.stringify(lang)});`);
          if (big) await ctx.addInitScript(BIG_TEXT_JS);
          await ctx.addInitScript(MOUNT_JS);
          const page = await ctx.newPage();
          const errors: string[] = [];
          page.on('pageerror', (e) => errors.push(e.message));
          const problems: string[] = [];
          let screens = 0;
          try {
            await page.goto(base);
            await page.waitForSelector('.scene.title .btn-new');
            for await (const screen of walk(page, phone)) {
              screens++;
              await settle(page);
              for (const p of await page.evaluate(probe, ALLOW)) problems.push(`${screen} · ${p}`);
              // Laual on ülariba üks rida (murdumine lükkaks kogu laua alla).
              if (!phone && (await has(page, '.topbar'))) {
                const h = (await page.evaluate(`document.querySelector('.topbar').offsetHeight`)) as number;
                if (h > 56) problems.push(`${screen} · ülariba murdub kahele reale (${h}px)`);
              }
              // Ülariba nupud on alati ühes reas paremas servas (näidud vasakul).
              const nav = (await page.evaluate(NAV_BUTTONS)) as { gap: number; rows: number } | null;
              if (nav && (nav.gap > 17 || nav.rows > 1)) problems.push(`${screen} · ülariba nupud pole paremas servas ühes reas (vahe ${nav.gap}px, ridu ${nav.rows})`);
            }
          } finally {
            await ctx.close();
          }
          expect(errors, 'lehel tekkinud vead').toEqual([]);
          expect(screens, 'läbi käidud ekraanid').toBeGreaterThanOrEqual(min);
          expect(problems, `${problems.length} paigutuse viga`).toEqual([]);
        }, { cost });
});

describe.concurrent('paigutus: kõik kõned mahuvad', () => {
  const PARTS = 2;
  for (const layout of WALKED)
    for (const lang of LANGS)
      for (let part = 0; part < PARTS; part++)
        sit(`kõned ${part + 1}/${PARTS}: ${layout.name}, ${lang}`, async () => {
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
            for await (const screen of walkCalls(page, part, PARTS)) {
              screens++;
              await settle(page);
              for (const p of await page.evaluate(probe, ALLOW)) problems.push(`${screen} · ${p}`);
            }
          } finally {
            await ctx.close();
          }
          expect(errors, 'lehel tekkinud vead').toEqual([]);
          expect(total, 'mängu kõned').toBeGreaterThan(40);
          expect(screens, 'kontrollitud seisud: iga kõne ja selle vastus').toBe(2 * Math.ceil((total - part) / PARTS));
          expect(problems, `${problems.length} paigutuse viga`).toEqual([]);
        }, { cost: 12, heavy: !CONTENT_LAYOUTS.includes(layout) });
});

/** Avab lehe ja käib `walk` seisud läbi; tagastab lehe vead, paigutuse vead ja kontrollitud seisude arvu. */
async function checkWalk(layout: (typeof LAYOUTS)[number], lang: string, walk: (page: Page, phone: boolean) => AsyncGenerator<string>, big = false) {
  const phone = layout.w < 760;
  const ctx = await browser.newContext({ viewport: { width: layout.w, height: layout.h }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 });
  await ctx.addInitScript(`localStorage.setItem('perearst-palun-lang', ${JSON.stringify(lang)});`);
  if (big) await ctx.addInitScript(BIG_TEXT_JS);
  await ctx.addInitScript(MOUNT_JS);
  await ctx.addInitScript(FAST_JS);
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const problems: string[] = [];
  let screens = 0;
  try {
    await page.goto(base);
    await page.waitForSelector('.scene.title .btn-new');
    for await (const screen of walk(page, phone)) {
      screens++;
      await settle(page);
      const found = await page.evaluate(probe, ALLOW);
      for (const p of found) problems.push(`${screen} · ${p}`);
      // LAYOUT_SHOTS=kaust salvestab iga vigase seisu pildi (failinimes kuju, keel ja seis).
      if (found.length && process.env.LAYOUT_SHOTS) await page.screenshot({ path: `${process.env.LAYOUT_SHOTS}/${`${layout.name} ${lang}${big ? ' suur' : ''} ${screen}`.replace(/[^\p{L}\d]+/gu, '_')}.png` });
    }
  } finally {
    await ctx.close();
  }
  return { errors, problems, screens };
}

describe.concurrent('paigutus: iga patsiendi paberid, iga väide ja iga auditi leid', () => {
  const PARTS = 6;
  // Suure kirjaga paberid kõige madalamal telefonil: seal on neil kõige vähem ruumi.
  const runs = [...CONTENT_LAYOUTS.map((layout) => ({ layout, big: false })), ...CONTENT_LAYOUTS.filter((l) => l.w < 760).map((layout) => ({ layout, big: true }))];
  for (const { layout, big } of runs)
    for (const lang of LANGS) {
      for (let part = 0; part < PARTS; part++)
        sit(
          `paberid ${part + 1}/${PARTS}: ${layout.name}, ${lang}${big ? ', suur kiri' : ''}`,
          async () => {
            const { errors, problems, screens } = await checkWalk(layout, lang, (page, phone) => walkPatients(page, phone, part, PARTS), big);
            expect(errors, 'lehel tekkinud vead').toEqual([]);
            expect(screens, 'kontrollitud patsiendid').toBeGreaterThan(process.env.LAYOUT_PATIENTS ? 0 : 40);
            expect(problems, `${problems.length} paigutuse viga`).toEqual([]);
          },
          { cost: 40, heavy: true },
        );
      if (big) continue;
      sit(
        `väited: ${layout.name}, ${lang}`,
        async () => {
          const { errors, problems, screens } = await checkWalk(layout, lang, (page) => walkClaims(page));
          expect(errors, 'lehel tekkinud vead').toEqual([]);
          expect(screens, 'väited: iga väide, vastus ja vaikimine').toBeGreaterThan(60);
          expect(problems, `${problems.length} paigutuse viga`).toEqual([]);
        },
        { cost: 15, heavy: true },
      );
      for (let part = 0; part < 2; part++)
        sit(
          `auditi leiud ${part + 1}/2: ${layout.name}, ${lang}`,
          async () => {
            const { errors, problems, screens } = await checkWalk(layout, lang, (page) => walkFindings(page, part, 2));
            expect(errors, 'lehel tekkinud vead').toEqual([]);
            expect(screens, 'auditi leiud').toBeGreaterThan(125);
            expect(problems, `${problems.length} paigutuse viga`).toEqual([]);
          },
          { cost: 20, heavy: true },
        );
    }
});

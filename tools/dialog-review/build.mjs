// Builds the dialog review page (a private artifact, not part of the game) into dist-dialog-review/:
//   index.html    copied from this folder
//   patient.js    the game's own drawing of the patients
//   dialogs.json  one record per line: a whole visit, letter or phone call, in the order the player meets it
//   texts.json    one record per line: the texts the dialogs point to, in Estonian and English
// The game's content is loaded three times: in Estonian, in English and with a dictionary that returns the keys.
// The three are walked side by side, so every line has both languages, its names filled in, and its key.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, transformWithOxc } from 'vite';
import { scoreOf } from '../text-review/scores.mjs';
import { sureOf } from './scores.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const out = join(root, 'dist-dialog-review');

// ---------------------------------------------------------------- the content in three forms

/** Everything a reader of the texts needs, from one copy of the game. */
async function load(form) {
  const server = await createServer({ root, configFile: false, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, ws: false, hmr: false } });
  const get = (path) => server.ssrLoadModule(`/src/${path}.ts`);
  const { LOCALES, setLocale } = await get('i18n/index');
  const dicts = { et: { ...LOCALES.et.dict }, en: { ...LOCALES.en.dict } };
  if (form === 'key') LOCALES.et.dict = new Proxy({}, { get: (_, key) => key });
  setLocale(form === 'en' ? 'en' : 'et');
  const mod = {};
  for (const [name, path] of Object.entries({ days: 'content/days/index', same: 'content/sameDay', mail: 'content/messages', nurse: 'content/nurse', dilemmas: 'content/dilemmas', fates: 'content/fates', arcs: 'content/arcs/index', evening: 'rules/evening', echo: 'rules/echo', moods: 'content/moods', id: 'rules/idCode', i18n: 'i18n/index' })) mod[name] = await get(path);
  return { ...mod, dicts, DAYS: mod.days.DAYS, close: () => server.close() };
}
const [K, ET, EN] = await Promise.all(['key', 'et', 'en'].map(load));
const forms = [K, ET, EN];
const { et: etDict, en: enDict } = K.dicts;
const known = new Set(Object.keys(etDict));

const texts = [], textAt = new Map();
/** Index of a text. A line put together from several texts is known by the first of them. */
function ref(k, et, en) {
  const key = known.has(k) ? k : k.match(/[\w-]+(\.[\w-]+)+/g)?.find((x) => known.has(x));
  if (!key) return et === en ? et : { et, en };
  const id = `${key}\n${et}\n${en}`;
  if (!textAt.has(id)) {
    textAt.set(id, texts.length);
    texts.push({ k: key, et, en, ...scoreOf(key, etDict[key], enDict[key]) });
  }
  return textAt.get(id);
}
/** Three copies of the same content → one, in which every translated string is the index of its text. */
function zip(k, et, en) {
  if (typeof k === 'string') return ref(k, et, en);
  if (Array.isArray(k)) return k.map((x, i) => zip(x, et[i], en[i]));
  if (k && typeof k === 'object') return Object.fromEntries(Object.keys(k).map((x) => [x, zip(k[x], et[x], en[x])]));
  return k;
}
const each = (make) => zip(...forms.map(make));

// ---------------------------------------------------------------- what comes of it later

/** Flags that a choice sets → what the player reads about it later. */
const notes = new Map(), fates = [];
const note = (flag, x) => notes.set(flag, [...(notes.get(flag) ?? []), x]);
for (const flag of K.evening.FLAG_NOTES) if (known.has(`flagNote.${flag}`)) note(flag, ref(`flagNote.${flag}`, etDict[`flagNote.${flag}`], enDict[`flagNote.${flag}`]));
K.dilemmas.DILEMMA_NOTES.forEach((n, i) => note(n.flag, each((f) => f.dilemmas.DILEMMA_NOTES[i].text())));
K.arcs.ARCS.forEach((a, i) => (a.notes ?? []).forEach((n, j) => note(n.flag, each((f) => f.arcs.ARCS[i].notes[j].text))));
K.fates.FATES.forEach((fate, i) => fate.outcomes.forEach((o, j) => fates.push({ when: o.when ?? [], x: each((f) => f.fates.FATES[i].outcomes[j].text) })));

const flagsIn = (v, found = new Set()) => {
  if (v && typeof v === 'object') for (const [key, x] of Object.entries(v)) if (key === 'flag' && typeof x === 'string') found.add(x); else flagsIn(x, found);
  return found;
};
const later = (raw) => {
  const flags = [...flagsIn(raw)];
  return {
    evening: flags.flatMap((f) => notes.get(f) ?? []),
    ends: fates.filter((f) => f.when.some((w) => flags.includes(w))).map((f) => f.x),
  };
};

// ---------------------------------------------------------------- dialogs

const dialogs = [], setBy = new Map(); // flag → dialogs that can set it
const STAMPS = ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult', 'vastuvott'];
const some = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));
const replies = (reply = {}, meaning = {}, right = []) => STAMPS.filter((s) => reply[s] !== undefined).map((s) => some({ s, ok: right.includes(s), x: reply[s], tr: meaning?.[s] }));

function add(day, raw, d) {
  for (const f of flagsIn(raw)) setBy.set(f, [...(setBy.get(f) ?? []), d.id]);
  dialogs.push(some({ ...d, day: day.day, date: day.date, ...later(raw), needs: raw.ifFlag, not: raw.ifNotFlag }));
}

/** A visit or a letter. `raw` keeps ids and flags as they are in the content, `c` has the texts. */
function visit(day, make, { id, when } = {}) {
  const raw = make(ET), c = each(make);
  const code = raw.documents[0]?.fields.map((f) => f.value).find((v) => /^\d{11}$/.test(v));
  const born = code && K.id.parseIdCode(code)?.birthDate;
  const remote = raw.remote && some({ x: c.remote.text, channel: raw.remote.channel ?? 'padi', right: raw.remote.correct ?? raw.correct, replies: replies(c.remote.reply ?? c.reply, c.replyTranslation, raw.remote.correct ?? raw.correct), wrong: c.remote.wrongReason });
  add(day, raw, {
    id: id ?? raw.id,
    kind: raw.remote ? (raw.remote.channel === 'ode' ? 'nurse' : 'letter') : 'visit',
    name: raw.name, look: raw.look, mood: K.moods.moodOf(raw), when,
    age: born ? K.id.ageOn(born, new Date(day.date)) : undefined,
    who: c.companion, lang: raw.language, wants: c.wants, right: raw.correct,
    walk: raw.walkIn && some({ x: c.walkIn.triage, booked: c.walkIn.bookedReply, wrong: c.walkIn.wrongReason, today: raw.walkIn.sameDay }),
    remote, maie: c.maieNote, hint: c.maieHint,
    lines: c.lines.map((l) => some({ x: l.text, tr: l.translation, self: l.byPatient })),
    gift: c.bribe && some({ item: c.bribe.item, x: c.bribe.text, remark: c.bribe.remark }),
    papers: c.documents.map((p, i) => ({ id: raw.documents[i].kind === 'id' || undefined, title: p.title, rows: p.fields.map((f) => [f.label, f.value]) })),
    record: (c.digilugu ?? []).map((e) => [e.date, e.text]),
    exam: Object.entries(c.exam ?? {}).map(([tool, e]) => [tool, e.result]),
    asks: (c.followUps ?? []).map((f) => some({ q: f.question, a: f.answer, tr: f.translation, self: f.byPatient })),
    all: (raw.followUps ?? []).some((f) => f.key) || undefined,
    clash: (c.discrepancies ?? []).map((f) => some({ q: f.question, a: f.answer, tr: f.translation })),
    counsel: c.hesitant && { x: c.hesitant.worry, options: c.hesitant.options.map((o, i) => ({ q: o.text, a: o.reply, r: raw.hesitant.options[i].result })) },
    ai: c.ai?.text, replies: replies(c.reply, c.replyTranslation, raw.correct), wrong: c.wrongReason,
  });
}
function call(day, make, i, dilemma) {
  const raw = make(ET), c = each(make), key = make(K).text;
  add(day, raw, {
    id: known.has(key) ? `call-${key.replace(/\.text$/, '')}` : `call-${day.day}-${i}`,
    kind: 'call', name: c.caller, x: c.text, dilemma: dilemma || raw.dilemma || undefined,
    options: raw.options.map((_, j) => ({ q: c.options[j].label, a: c.options[j].reply })),
    missed: c.ignore?.note, silent: c.silent,
  });
}

K.DAYS.forEach((day, d) => {
  const nameOf = (id) => [...day.patients, ...(day.alternates ?? [])].find((p) => p.id === id)?.name;
  day.patients.forEach((_, i) => visit(day, (f) => f.DAYS[d].patients[i]));
  (day.alternates ?? []).forEach((a, i) => visit(day, (f) => f.DAYS[d].alternates[i], { when: `In some games instead of ${nameOf(a.alternateOf) ?? 'another patient'}` }));
  (day.reserve ?? []).forEach((_, i) => visit(day, (f) => f.DAYS[d].reserve[i], { when: 'Spare patient, not in the game right now' }));
  (day.calls ?? []).forEach((_, i) => call(day, (f) => f.DAYS[d].calls[i], i));
  K.dilemmas.dilemmaCalls(day.day).forEach((c, i) => { if (!(day.calls ?? []).some((x) => x.text === c.text)) call(day, (f) => f.dilemmas.dilemmaCalls(day.day)[i], i, true); });
});

/**
 * Same-day patients, letters and nurse's notes are put together from a pool by chance. Enough examples are taken to show
 * every text of the pool at least once.
 */
const covered = new Set();
const keysIn = (v, found = []) => { if (typeof v === 'string') { for (const x of v.match(/[\w-]+(\.[\w-]+)+/g) ?? []) if (known.has(x)) found.push(x); } else if (v && typeof v === 'object') Object.values(v).forEach((x) => keysIn(x, found)); return found; };
function examples(prefixes, candidates, when) {
  const fresh = (make) => new Set(keysIn(make(K)).filter((k) => prefixes.test(k) && !covered.has(k)));
  const pool = candidates.map((c) => ({ ...c, n: fresh(c.make) }));
  for (;;) {
    let best;
    for (const c of pool) { for (const k of c.n) if (covered.has(k)) c.n.delete(k); if (c.n.size > (best?.n.size ?? 0)) best = c; }
    if (!best) break;
    const k = best.make(K), first = keysIn(k.remote?.text ?? k.lines[0].text)[0] ?? k.id;
    let id = `example-${first}`;
    for (let n = 2; dialogs.some((d) => d.id === id); n++) id = `example-${first}-${n}`;
    best.n.forEach((x) => covered.add(x));
    visit(best.day, best.make, { id, when });
  }
}
const day = (f, n) => f.DAYS[n];
const fillers = [], back = [], mail = [], nurse = [];
K.DAYS.forEach((dd, d) => {
  // As in the game: before the nurse starts her own appointments, she sends everyone in.
  const modes = dd.day < K.nurse.NURSE_FROM_DAY ? ['koik'] : ['maie', 'maieta'];
  for (let i = 0; i < 24; i++) { const key = K.same.fillerKey(modes[i % modes.length], `naide.${i}`); fillers.push({ day: dd, make: (f) => f.same.fillerCase(day(f, d), key) }); }
  if (d > 5) [d - 4, d - 5].forEach((at, i) => day(K, at)?.patients.forEach((p, n) => {
    // A mood fits only a patient the doctor could have treated that way: refused rightly or by mistake, helped, or let off easily.
    if (K.echo.canReturn(p)) for (const mood of p.correct.includes('keeldu') ? ['keeldus', 'lihtne'] : ['aitas', 'eksis']) back.push({ day: dd, make: (f) => { const who = day(f, at).patients[n]; return f.same.fillerCase(day(f, d), `kaja.${i}`, { echo: { mood, caseId: who.id }, who }); } });
  }));
  for (let seed = 1; seed <= 12; seed++) {
    K.mail.dailyMessages(dd, seed).forEach((_, i) => mail.push({ day: dd, make: (f) => f.mail.dailyMessages(day(f, d), seed)[i] }));
    if (K.nurse.hasNurseNote(dd.day, seed)) nurse.push({ day: dd, make: (f) => f.nurse.nurseNote(day(f, d), seed) });
  }
});
examples(/^vaba\./, fillers, 'Example of a same-day patient. The game puts these together by chance');
examples(/^kaja\./, back, 'Example of a patient who comes back and remembers you');
examples(/^kiri\./, mail, 'Example of a letter. The game puts these together by chance');
examples(/^ode\./, nurse, 'Example of Maie’s own appointment');
await Promise.all(forms.map((f) => f.close()));

// ---------------------------------------------------------------- output
const ids = new Map(dialogs.map((d) => [d.id, d]));
if (ids.size !== dialogs.length) throw new Error('Two dialogs with one id');
for (const d of dialogs) {
  // Which earlier visit or call brings this one about.
  if (d.needs) d.after = [...new Set((setBy.get(d.needs) ?? []).filter((id) => id !== d.id && ids.get(id).day <= d.day))];
  if (d.needs && !d.after.length) d.maybe = true;
  if (d.not) d.maybe = true;
  delete d.needs; delete d.not;
}
for (const d of dialogs) { const sure = sureOf(d, texts); if (sure) d.sure = sure; }
const unscored = dialogs.filter((d) => !d.sure).map((d) => d.id);
if (process.argv.includes('--unscored') && unscored.length) console.log(`Not scored, or changed since:\n${unscored.join('\n')}`);
const labels = Object.fromEntries(['ref.stamp', 'ref.stampMark'].map((p) => [p, Object.fromEntries(STAMPS.map((s) => [s, [etDict[`${p}.${s}`], enDict[`${p}.${s}`]]]))]));
rmSync(out, { recursive: true, force: true });
mkdirSync(out);
const lines = (list) => `[\n${list.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`;
writeFileSync(join(out, 'dialogs.json'), lines(dialogs));
writeFileSync(join(out, 'texts.json'), lines(texts));
const art = join(root, 'src/art/patient.ts');
writeFileSync(join(out, 'patient.js'), (await transformWithOxc(readFileSync(art, 'utf8'), art, { sourcemap: false })).code + `\nexport const stamps = ${JSON.stringify(labels)};\n`);
copyFileSync(join(here, 'index.html'), join(out, 'index.html'));
const kinds = dialogs.reduce((n, d) => ({ ...n, [d.kind]: (n[d.kind] ?? 0) + 1 }), {});
console.log(`${dialogs.length} dialogs (${Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(', ')}), ${texts.length} texts, ${unscored.length} without a score → dist-dialog-review/`);

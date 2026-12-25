// Builds the text review page (a private artifact, not part of the game) into dist-text-review/:
//   index.html   copied from this folder
//   scenes.json  sections and the groups (patients, calls, screens) in them, in the order they are read
//   texts.json   one record per line: every game text in Estonian and English, with a label saying where it is used
//                and how sure Claude is of it (scores.json in this folder, see „Text review page" in docs/I18N.md)
// `npm run text-review -- --unscored` also lists the texts that are new or have changed since they were scored.
// The content modules are loaded with a dictionary that returns the key itself, so each key can be traced to
// the patient, call or paper that shows it.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const out = join(root, 'dist-text-review');

const server = await createServer({
  root,
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false, hmr: false },
});
const { LOCALES, setLocale } = await server.ssrLoadModule('/src/i18n/index.ts');
const et = LOCALES.et.dict;
const en = LOCALES.en.dict;
const keys = Object.keys(et);
const known = new Set(keys);
LOCALES.et.dict = new Proxy({}, { get: (_, key) => key });
setLocale('et');
const { DAYS } = await server.ssrLoadModule('/src/content/days/index.ts');
await server.close();

// ---------------------------------------------------------------- labels

const STAMP = Object.fromEntries(['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult', 'vastuvott'].map((s) => [s, en[`ref.stamp.${s}`]]));
const TOOL = { kraadiklaas: 'Thermometer', stetoskoop: 'Stethoscope', vererohk: 'Blood pressure', spaatel: 'Throat', pulsoks: 'Oxygen', nagemine: 'Eyesight', streptotest: 'Strep test', kiirtest: 'Flu test' };

/** Label and reading order of a text inside a patient, by the field that shows it. */
const CASE_FIELDS = [
  [/^wants$/, 'What the patient wants'],
  [/^maieNote$/, 'Maie says on arrival'],
  [/^maieHint$/, 'Maie’s hint'],
  [/^walkIn\.triage$/, 'Maie at the door'],
  [/^walkIn\.bookedReply$/, 'Reply to a later appointment'],
  [/^walkIn\.wrongReason$/, 'Why the wrong choice is wrong'],
  [/^companion$/, 'Who speaks for the patient'],
  [/^remote\.text$/, 'Written message'],
  [/^lines\.\d+\.text$/, 'Patient says'],
  [/^lines\.\d+\.translation$/, 'What that means'],
  [/^lines\.\d+\.factLabel$/, 'Fact in short'],
  [/^documents\.\d+\.title$/, 'Paper: title'],
  [/^documents\..*\.label$/, 'Paper: field'],
  [/^documents\./, 'Paper: text'],
  [/^digilugu\./, 'Health record'],
  [/^exam\.(\w+)\./, (m) => TOOL[m[1]] ?? 'Test result'],
  [/^followUps\.\d+\.question$/, 'Doctor asks'],
  [/^followUps\.\d+\.answer$/, 'Patient answers'],
  [/^followUps\.\d+\.translation$/, 'What that means'],
  [/^followUps\.\d+\.factLabel$/, 'Fact in short'],
  [/^hesitant\.worry$/, 'The patient’s worry'],
  [/^hesitant\.options\.\d+\.text$/, 'Doctor’s choice'],
  [/^hesitant\.options\.\d+\.reply$/, 'Patient’s reaction'],
  [/^discrepancies\.\d+\.question$/, 'Doctor points out'],
  [/^discrepancies\.\d+\.answer$/, 'Patient admits'],
  [/^discrepancies\.\d+\.translation$/, 'What that means'],
  [/^ai\./, 'AI helper says'],
  [/^bribe\.item$/, 'Gift: what it is'],
  [/^bribe\./, 'Gift: what is said'],
  [/^reply\.(\w+)$/, (m) => `Patient after ${STAMP[m[1]] ?? m[1]}`],
  [/^replyTranslation\.(\w+)$/, (m) => `Meaning, after ${STAMP[m[1]] ?? m[1]}`],
  [/^remote\.wrongReason$/, 'Why the wrong choice is wrong'],
  [/^wrongReason$/, 'Why the wrong choice is wrong'],
];

const CALL_FIELDS = [
  [/caller$/, 'Who calls'],
  [/text$/, 'Caller says'],
  [/options\.\d+\.label$/, 'Doctor’s choice'],
  [/options\.\d+\.reply$/, 'Caller’s reaction'],
  [/note$/, 'If not answered'],
  [/topic$/, 'Call summary (tester panel, story map)'],
];

const MORNING_FIELDS = [
  [/^weekday$/, 'Weekday'],
  [/^newspaper\.masthead$/, 'Newspaper: name'],
  [/^newspaper\.headline$/, 'Newspaper: headline'],
  [/^newspaper\.sub$/, 'Newspaper: lead'],
  [/^newspaper\.side/, 'Newspaper: small news'],
  [/^memoTitle$/, 'Letter: sender'],
  [/^memo\./, 'Letter'],
  [/^rules\./, 'Rule'],
  [/^eveningNote$/, 'Evening note'],
];

/** Labels for texts outside the days, by the end of the key. */
const TAILS = [
  [/(^|[._])title(_html)?$/, 'Title'],
  [/(^|\.)who$/, 'Who'],
  [/\.name$/, 'Name'],
  [/(q|question)\d*$/, 'Doctor asks'],
  [/\.a$|answer$|(^|\.)a\d+$/, 'Patient answers'],
  [/\.wants$/, 'What the patient wants'],
  [/label$/, 'Choice'],
  [/later$/, 'What happened later'],
  [/ignore$/, 'If not answered'],
  [/topic$/, 'Call summary (tester panel, story map)'],
  [/peetud$/, 'Promise kept'],
  [/murtud$/, 'Promise broken'],
  [/meelde$/, 'Reminder of the promise'],
  [/\.(tell|recall)\.text$/, 'Maie says'],
  [/\.(tell|recall)\.(hea|neutraalne|halb)$/, 'Doctor’s choice'],
  [/\.(tell|recall)\.\w+Reply$/, 'Maie’s reaction'],
  [/reply(\.|_|$)/i, 'Reaction'],
  [/wrong(Reason|Visit)?$/, 'Why the wrong choice is wrong'],
  [/\.oige$/, 'Ats suggests, correct'],
  [/\.vale$/, 'Ats suggests, wrong'],
  [/\.what$/, 'What it is'],
  [/\.signs$/, 'Signs'],
  [/\.help$/, 'What helps'],
  [/\.action$/, 'What to do'],
  [/\.hint$/, 'Hint on an earlier day'],
  [/\.early$/, 'If called too early'],
  [/\.day$/, 'If called on the right day'],
  [/\.late$/, 'If called too late'],
  [/\.missed$/, 'If never called'],
  [/\.refuted$/, 'When proved wrong'],
  [/\.silent$/, 'When nobody answers'],
  [/\.desc$/, 'Description'],
  [/(^|[._])fate[\w]*$/, 'How the story ends'],
  [/note_\w+$/, 'Note in the evening'],
  [/(^|\.)line(s)?\.\d+$/, 'Patient says'],
  [/exam[._](\w+)$/, (m) => TOOL[m[1]] ?? 'Test result'],
  [/\.text(_\w+)?$/, 'Text'],
];

const labelBy = (table, path) => {
  for (const [re, label] of table) {
    const m = re.exec(path);
    if (m) return typeof label === 'function' ? label(m) : label;
  }
  return undefined;
};
const orderBy = (table, path) => {
  const i = table.findIndex(([re]) => re.test(path));
  return i < 0 ? table.length : i;
};

// ---------------------------------------------------------------- sections outside the days
const HOLIDAY_SHOTS = {
  'joulud.kodu': 'Christmas Eve at home', 'joulud.mia': 'Mia and Father Christmas', 'joulud.maie': 'Maie’s Christmas Eve', 'joulud.uks': 'Christmas Day',
  'uusaasta.pudel': 'the champagne bottle', 'uusaasta.post': 'the card on the fridge', 'uusaasta.kodu': 'midnight at home', 'uusaasta.kesk': 'midnight in town',
};

/** Section → groups by key prefix. The first match wins. */
const SECTIONS = [
  ['stories', 'How patients’ stories end', [
    [/^(hilda|endel|jaanus|katlin|asta|urmas|renate|oliver|lisete|raivo|triin|leo|maret|elmar|tanel)\./, (m) => m[1][0].toUpperCase() + m[1].slice(1)],
    [/^fate\./, 'Other endings of stories'],
  ]],
  ['returning', 'Patients who remember you', [[/^kaja\.jutt\./, 'What patients have heard about you'], [/^kaja\.(aitas|keeldus|eksis|lihtne)\./, (m) => ({ aitas: 'Last time you helped', keeldus: 'Last time you refused', eksis: 'Last time you were wrong', lihtne: 'Last time you were too easy' })[m[1]]], [/^jalg\.(\w+)/, (m) => m[1]]]],
  ['choices', 'Weekly hard choices', [[/^valik\.uksaeg/, 'One free appointment'], [/^valik\.(\w+)/, (m) => ({ maiepraam: 'Maie’s ferry', aastalopp: 'End of the year', viimanepudel: 'The last bottle', koduvisiit: 'Home visit', voodikoht: 'Hospital bed', nimistukoht: 'A place on the list' })[m[1]] ?? 'Hard choices: shared texts'], [/^dilemma\./, 'Hard choices: shared texts']]],
  ['maie', 'Nurse Maie', [[/^maie\.(filtrid|koor|lapselaps|kringel|katus|pipett|kaardid|toompea)\./, (m) => ({ filtrid: 'Coffee filters', koor: 'The choir', lapselaps: 'The grandchild', kringel: 'The pretzel', katus: 'The roof', pipett: 'The pipette', kaardid: 'The cards', toompea: 'Toompea' })[m[1]]], [/^maie\./, 'Coffee, hints and help'], [/^nurse\./, 'Nurse’s log'], [/^ode\./, 'Patients the nurse sends on']]],
  ['same-day', 'Same-day patients', [[/^vaba\.haige/, 'Ill today'], [/^vaba\.teise/, 'Another doctor’s patients'], [/^vaba\.pole/, 'Not really ill'], [/^vaba\.jargvale/, 'Follow-up: something is wrong'], [/^vaba\.jarg/, 'Follow-up'], [/^vaba\.edasi/, 'Referral'], [/^vaba\./, 'Shared texts'], [/^sameDay\./, 'On the desk']]],
  ['messages', 'Messages and emails', [[/^kiri\.(\w+)/, (m) => ({ wants: 'Requests', applicant: 'Requests', drug: 'Medicines', dl: 'Health records', exam: 'Health records', aitah: 'Thanks', pikendus: 'Extending a sick note', muu: 'Other requests', tugev: 'Strong medicines', volitus: 'For a relative', vaatlus: 'Under observation', kiirabi: 'Ambulance needed', epost: 'By email' })[m[1]]], [/^inbox\./, 'Inbox screen']]],
  ['phoning', 'Calls the doctor makes', [[/^eri\.(\w+)/, (m) => ({ asendusode: 'Substitute nurse', ema: 'Mum', apteek: 'Pharmacy', omanik: 'Landlord', kursakaaslane: 'Old classmate', labor: 'Lab', raamatukogu: 'Library', raadio: 'Radio', juuksur: 'Hairdresser', itabi: 'IT support', lasteaed: 'Kindergarten', pank: 'Bank', postkontor: 'Post office', valenumber: 'Wrong number', kooliode: 'School nurse', koristaja: 'Cleaner' })[m[1]]], [/^kp\.(\w+)/, (m) => `Remembering to call: ${m[1][0].toUpperCase()}${m[1].slice(1)}`], [/^outcall\.kaiOk/, 'Kai'], [/^outcall\.miaOk/, 'Mia'], [/^outcall\./, 'Phone screen'], [/^promise\./, 'Promises'], [/^pager|^call\./, 'Phone screen']]],
  ['special-days', 'Unusual days and Ats', [[/^resident\.tagasi/, 'Ats comes back'], [/^resident\./, 'Ats on day 11'], [/^twist\.resident/, 'Ats'], [/^twist\./, 'Unusual days']]],
  ['hearing', 'Public hearing', [[/^hearing\.ev\./, 'Evidence'], [/^hearing\.wit\./, 'Witnesses'], [/^hearing\.record/, 'Your record'], [/^hearing\.sp\./, 'Speakers'], [/^hearing\.cl\.(\w+)/, (m) => en[`hearing.cl.${m[1]}.label`] ?? 'Claims'], [/^hearing\.rule/, 'Rules'], [/^vote\./, 'Vote'], [/^hearing\./, 'Screen']]],
  ['audit', 'Audit', [[/^audit\./, 'Audit']]],
  ['holidays', 'Christmas and New Year films', [[/^holiday\.(\w+\.\w+)\./, (m) => `${en[`holiday.${m[1].split('.')[0]}.label`]}: ${HOLIDAY_SHOTS[m[1]] ?? m[1]}`], [/^holiday\./, () => 'Film names']]],
  ['endings', 'Endings', [[/^endings\.(\w+?)(_labipolenud)?\./, (m) => en[`endings.${m[1]}.title`] ?? 'Endings'], [/^endfilm\.(\w+)\./, (m) => `Film: ${en[`endings.${m[1]}.title`] ?? m[1]}`], [/^(ending|endfilm)\./, 'Last screen']]],
  ['handbook', 'Handbook', [[/^ref\.dxChart/, 'Diagnosis chart'], [/^ref\./, 'Stamps, tools and diagnoses'], [/^guide\./, 'Guides'], [/^reallife\./, 'In real life'], [/^mh\.(line|link)/, 'Mental health: helplines and links'], [/^mh\.(\w+)\./, (m) => en[`mh.${m[1]}.title`] ?? 'Mental health'], [/^mh\./, 'Mental health: headings'], [/^rb\./, 'Handbook screen']]],
  ['start', 'Start, film and settings', [[/^(app|title)\./, 'Front screen'], [/^install\./, 'Adding to the home screen'], [/^intro\./, 'Opening film'], [/^doctor\./, 'Choosing the doctor'], [/^gallery\./, 'Endings album'], [/^sound\./, 'Sound settings'], [/^exit\./, 'Saving and leaving'], [/^month\./, 'Month']]],
  ['desk', 'At the desk', [[/^briefing\.|^morning\./, 'Morning'], [/^(desk|clock)\./, 'Desk'], [/^doc\.|^alt\./, 'Papers'], [/^refusal\./, 'Reasons for refusing'], [/^eval\./, 'After a decision'], [/^vaccine\./, 'Vaccines'], [/^counsel\./, 'Persuading'], [/^gift\./, 'Gifts'], [/^ai\./, 'AI helper'], [/^(reschedule|noshow)\./, 'Moving appointments'], [/^walkin\./, 'Patients without an appointment']]],
  ['evening', 'Evening', [[/^evening\./, 'Evening screen'], [/^ledger\./, 'Money'], [/^inv\./, 'Investments'], [/^family\./, 'Family'], [/^flagNote\./, 'Evening notes'], [/^chip\./, 'Day numbers (chips)']]],
  ['pictures', 'Words in pictures', [[/^art\./, 'Words in pictures']]],
  ['tester', 'Tester menu (players don’t see it)', [[/^debug\./, 'Tester menu']]],
];

// ---------------------------------------------------------------- collect

const scenes = []; // { id, title, groups: [{ id, title, note? }] }
const texts = new Map(); // key → record
/** Keys that belong to one day. Shared words (field names on papers, test results) stay with their own section. */
const dayOwned = /^(d\d+|a\d+|jalg|valik|maie\.hint|hilda|endel|jaanus|katlin|asta|urmas|renate|oliver|lisete|raivo|triin|leo|maret|elmar|tanel)\b/;

const add = (section, group, key, label) => {
  if (texts.has(key)) return;
  if (!section.groups.includes(group)) section.groups.push(group);
  texts.set(key, { k: key, g: group.id, l: label, et: et[key], en: en[key] ?? '' });
};

const collect = (value, path, found) => {
  if (typeof value === 'string') {
    if (known.has(value) && dayOwned.test(value) && !texts.has(value)) found.push([value, path.join('.')]);
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) collect(v, [...path, k], found);
  }
  return found;
};
/** Adds the found keys in reading order: by the kind of field, then as they come in the content. */
const addSorted = (section, group, found, table) => {
  found
    .map(([key, path], i) => ({ key, path, i, o: orderBy(table, path) }))
    // A question is read with its answer, a line with its translation.
    .map((x) => ({ ...x, o: x.path.startsWith('followUps') ? 20 : x.path.startsWith('discrepancies') ? 40 : x.path.startsWith('hesitant') ? 30 : /^lines/.test(x.path) ? 8 : x.path.startsWith('documents') ? 11 : x.path.startsWith('reply') ? 60 : x.path === 'wrongReason' || x.path === 'remote.wrongReason' ? 90 : table === CASE_FIELDS && x.o >= 14 && x.o <= 15 ? 15 : table === CASE_FIELDS && x.o >= 26 && x.o <= 28 ? 50 : table === CASE_FIELDS ? x.o / 10 : table === CALL_FIELDS ? (/options/.test(x.path) ? 2 : x.o) : x.o }))
    .sort((a, b) => a.o - b.o || a.i - b.i)
    .forEach(({ key, path }) => add(section, group, key, labelBy(table, path) ?? key.split('.').slice(1).join('.')));
};

for (const day of DAYS) {
  const section = { id: `day-${day.day}`, title: `Day ${day.day}`, groups: [] };
  scenes.push(section);
  const { patients, alternates = [], reserve = [], calls = [], resistance, ...rest } = day;
  addSorted(section, { id: `${section.id}:morning`, title: 'Morning paper, letter and rules' }, collect(rest, [], []), MORNING_FIELDS);
  const nameOf = (id) => [...patients, ...alternates].find((p) => p.id === id)?.name;
  const cases = [...patients.map((c) => [c, '']), ...alternates.map((c) => [c, `in some games instead of ${nameOf(c.alternateOf) ?? 'another patient'}`]), ...reserve.map((c) => [c, 'spare patient, not in the game right now'])];
  for (const [c, when] of cases) {
    const wants = en[c.wants] ?? c.wants;
    const right = c.correct.map((s) => STAMP[s] ?? s).join(' or ');
    const group = { id: c.id, title: c.name, note: [`Wants: ${wants}`, `right answer: ${right}`, when].filter(Boolean).join(' · ') };
    addSorted(section, group, collect(c, [], []), CASE_FIELDS);
  }
  calls.forEach((call) => {
    const id = known.has(call.text) ? call.text.replace(/\.(text)$/, '') : `${section.id}-call`;
    addSorted(section, { id: `call:${id}`, title: `Phone call: ${en[call.caller] ?? call.caller}` }, collect(call, [], []), CALL_FIELDS);
  });
  addSorted(section, { id: `${section.id}:evening`, title: 'What you can do in the evening' }, collect(resistance ?? [], [], []), [[/label$/, 'Choice'], [/desc$/, 'Description']]);
}

// A text built into another one (the name of a clinic's paper) goes with the other texts of the same patient.
const home = new Map([...texts.values()].map((r) => [r.k.split('.').slice(0, 2).join('.'), r.g]));
for (const key of keys) {
  const g = /^(d\d+\.|\w+\.d\d)/.test(key) && !texts.has(key) && home.get(key.split('.').slice(0, 2).join('.'));
  if (g) texts.set(key, { k: key, g, l: /title$/.test(key) ? 'Paper: title' : labelBy(TAILS, key) ?? key, et: et[key], en: en[key] ?? '' });
}

for (const [id, title, groups] of SECTIONS) {
  const section = { id, title, groups: [] };
  const byTitle = new Map();
  for (const key of keys) {
    if (texts.has(key)) continue;
    const hit = groups.map(([re, name]) => [re.exec(key), name]).find(([m]) => m);
    if (!hit) continue;
    const name = typeof hit[1] === 'function' ? hit[1](hit[0]) ?? title : hit[1];
    if (!byTitle.has(name)) byTitle.set(name, { id: `${id}:${key.split('.')[0]}.${hit[0][1] ?? key.split('.')[1]}`, title: name });
    add(section, byTitle.get(name), key, labelBy(TAILS, key) ?? key);
  }
  if (section.groups.length) scenes.push(section);
}

const missed = keys.filter((k) => !texts.has(k));
if (missed.length) {
  const section = { id: 'other', title: 'Other texts', groups: [] };
  const group = { id: 'other:all', title: 'Other texts' };
  missed.forEach((k) => add(section, group, k, k));
  scenes.push(section);
  console.warn(`${missed.length} texts have no section: ${missed.slice(0, 20).join(', ')}`);
}

// ---------------------------------------------------------------- order, folding, output

const ids = scenes.flatMap((s) => s.groups.map((g) => g.id));
const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
if (twice.length) throw new Error(`Two groups with one id: ${twice.join(', ')}`);
const records = scenes.flatMap((s) => s.groups.flatMap((g) => [...texts.values()].filter((r) => r.g === g.id)));
if (records.length !== keys.length) throw new Error(`${keys.length} texts in the game, ${records.length} in the review`);

/** Lines with nothing to proofread are folded away: names, codes, dates, numbers, and words already shown before. */
const word = /\p{L}{3,}/u;
const shown = new Set();
for (const r of records) {
  const pair = `${r.et}\n${r.en}`;
  const short = r.et.length <= 40 && !/asks|answers|says|admits|points out/.test(r.l);
  if (!word.test(r.et.replace(/\b(mmHg|SpO₂|mcg)\b/g, '')) || (r.et === r.en && short && !/translation/i.test(r.l) && /Paper|Who/.test(r.l)) || (short && shown.has(pair))) r.x = 1;
  shown.add(pair);
}

/** Scores: { key: [Estonian, English, print of the scored texts, why the Estonian is low, why the English is low] }. */
const scores = JSON.parse(readFileSync(join(here, 'scores.json'), 'utf8'));
const print = (r) => createHash('sha1').update(`${r.et}\n${r.en}`).digest('base64url').slice(0, 8);
for (const r of records) {
  const s = scores[r.k];
  if (r.x || s?.[2] !== print(r)) continue;
  r.c = [s[0], s[1]];
  if (s[3] || s[4]) r.w = [s[3] ?? '', s[4] ?? ''];
}
const unscored = records.filter((r) => !r.x && !r.c);
if (unscored.length) {
  console.warn(`${unscored.length} texts are new or have changed and need a score in tools/text-review/scores.json`);
  if (process.argv.includes('--unscored')) unscored.forEach((r) => console.log(JSON.stringify({ k: r.k, et: r.et, en: r.en, print: print(r) })));
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
const lines = (list) => `[\n${list.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`;
writeFileSync(join(out, 'scenes.json'), lines(scenes));
writeFileSync(join(out, 'texts.json'), lines(records));
copyFileSync(join(here, 'index.html'), join(out, 'index.html'));
console.log(`${records.length} texts (${records.filter((r) => r.x).length} folded), ${scenes.length} sections, ${scenes.reduce((n, s) => n + s.groups.length, 0)} groups → dist-text-review/`);

// Vabale ajale tulijad (src/rules/sameDay.ts): kui arst jõuab graafikust ette, kutsub Maie sisse hommikul helistanu.
// Need on tavalised igapäevased visiidid, mille mängu seeme paneb kokku nimedest, välimusest ja lausetest
// (tekstid: src/i18n/{et,en}/content/sameDay.ts). Liigid ja nende reeglid:
// - haige: KINNITA, viirusnakkus (päev 1);
// - teise: taotlus teise inimese nimel, KEELDU (päev 1);
// - pole: põhjus ei ole haigus, KEELDU (päev 1);
// - edasi: haige, kelle õde Maie saatis edasi arsti juurde, KINNITA, viirusnakkus (päevast 4);
// - jarg: haiglast tulnud, väljavõte lubab lehte jätkata, KINNITA (päevast 5);
// - jargvale: väljavõtte järgi on ta juba töövõimeline, KEELDU (päevast 5).
// Kui Maie on tööl, näeb ta tavalised külmetused ise ära (docs/CONTENT.md „Nurse Maie's own appointments").
import { HAIR, SKIN } from '../art/patient';
import { t, type TKey } from '../i18n';
import { hash } from '../rules/hash';
import { ECHO_VARIANTS, echoSuffix, type Echo } from './echo';
import type { Sex } from '../rules/idCode';
import { idCard, photoOf, sickNote, startField } from './helpers';
import type { DayContent, Effects, FollowUp, Look, PatientCase, Tool } from './types';

/** Nimed, mida mujal sisus pole (tests/sameDay.test.ts kontrollib). Mehi ja naisi on võrdselt. */
export const FILLER_NAMES = {
  N: ['Ruth', 'Katrin', 'Helen', 'Krista', 'Kairi', 'Gerli', 'Külli', 'Jane', 'Raili', 'Ivika', 'Sirli', 'Keiu', 'Ulvi', 'Tuuli', 'Kadi', 'Inga', 'Hille', 'Elina', 'Karmen', 'Merit'],
  M: ['Rainer', 'Janno', 'Erki', 'Riho', 'Ain', 'Märt', 'Taivo', 'Martti', 'Neeme', 'Madis', 'Rivo', 'Jarmo', 'Tauno', 'Allar', 'Imre', 'Alo', 'Mait', 'Teet', 'Andrus', 'Ardi'],
  last: ['Aavik', 'Hallik', 'Järvela', 'Kalvet', 'Kibuspuu', 'Laidre', 'Metsoja', 'Nõlvak', 'Ojaste', 'Sammul', 'Tiits', 'Valdma', 'Kõrts', 'Lättemäe', 'Pajula', 'Sõrmus', 'Tamming', 'Udras', 'Mäeorg', 'Soosaar'],
};

export type FillerKind = 'haige' | 'teise' | 'pole' | 'edasi' | 'jarg' | 'jargvale';
/** Kes vabale ajale tulevad: `koik` (päevad 1–3, Maie saadab kõik arsti juurde), `maie` (Maie võtab külmetused ise), `maieta` (Maiet pole tööl). */
export type FillerMode = 'koik' | 'maie' | 'maieta';
/** Võtme eesliide ütleb liigi valiku, et juhtumi saaks id järgi uuesti kokku panna. Eesliiteta võti on `koik`. */
const MODE_PREFIX: Record<FillerMode, string> = { koik: '', maie: 'm.', maieta: 'p.' };
export const fillerKey = (mode: FillerMode, rest: string): string => MODE_PREFIX[mode] + rest;
const modeOf = (key: string): FillerMode => (key.startsWith('m.') ? 'maie' : key.startsWith('p.') ? 'maieta' : 'koik');
/** Pooled on päriselt haiged (või väljavõttega), pooled mitte; Maieta päeval on haigeid rohkem. */
const KINDS: Record<FillerMode, FillerKind[]> = {
  koik: ['haige', 'haige', 'teise', 'pole'],
  maie: ['edasi', 'edasi', 'jarg', 'jargvale', 'teise', 'pole'],
  maieta: ['haige', 'haige', 'haige', 'teise', 'pole'],
};
/** Haigla väljavõtte reegel tuleb päeval 5; enne seda tuleb selle asemel tavaline juhtum. */
export const LETTER_FROM_DAY = 5;
const BEFORE_LETTER: Partial<Record<FillerKind, FillerKind>> = { jarg: 'edasi', jargvale: 'pole' };
/** Mitu varianti igal tekstil on (võtmed `vaba.<liik>.<väli>.<n>`). */
export const FILLER_VARIANTS = { haige: 8, context: 10, maieta: 6, edasi: 6, jarg: 6, ask: 5, pole: 9, fever: 4, normal: 2, kinnita: 5, keeldu: 3 };
/** Need `vaba.edasi` jutud, kus Maie vaatas patsiendi enne arsti juurde saatmist ise üle (teiste jaoks polnud tal aega). */
const EXAMINED_BY_MAIE: ReadonlySet<number> = new Set([0, 1, 2, 5]);
/** Selles `vaba.edasi` jutus Maie ainult vaatas ega öelnud midagi: tema nõu kohta ei saa küsida. */
const MAIE_SILENT = 5;
/** Need `vaba.haige` jutud ütlevad ise, millal haigus algas: seda enam ei küsita. */
const SAYS_WHEN: ReadonlySet<number> = new Set([0, 1, 4]);
/** Nende tööde puhul (`vaba.haige.context`) ei küsita, kas kodust saaks tööd teha: kassapidaja, bussijuht, lasteaed, juuksur, kokk. */
const ON_SITE_JOB: ReadonlySet<number> = new Set([0, 1, 4, 5, 6]);
/** Naabri juubel (`vaba.pole`) kestab kaks päeva ja vaja on ka kolmandat: rohkem ta ei küsi. */
const PARTY = 6;
type Relation = 'mees' | 'naine' | 'ema' | 'isa' | 'vend' | 'ode';
const SHIRTS = ['#4f7cac', '#7b5ea7', '#3d6b4f', '#b5495b', '#c97b3d', '#5d737e', '#8e5572', '#2f5d8a', '#6b6b6b', '#a0522d'];

export const FILLER_PREFIX = 'vaba-';
export const fillerId = (day: number, key: string) => `${FILLER_PREFIX}${day}-${key}`;
export function parseFillerId(id: string): { day: number; key: string } | undefined {
  const m = /^vaba-(\d+)-(.+)$/.exec(id);
  return m ? { day: Number(m[1]), key: m[2] } : undefined;
}

type Pick = (what: string, n: number) => number;
/** Kolm lisaküsimust: igal kohal valitakse üks variantidest (`n`: küsimuste numbrid) väärtuse ja halva küsimuse mõjuga. */
type Slot = [n: number[], value: FollowUp['value'], effects?: Effects];

/** Lisaküsimused. Järjekord nihkub, et kasulik poleks alati esimene. */
function followUps(kind: FillerKind, slots: Slot[], pick: Pick): FollowUp[] {
  const shift = pick('shift', slots.length);
  const out = slots.map(([n, value, effects], at) => [n[pick(`fu${at}`, n.length)], value, effects] as const).map(([i, value, effects]) => ({
    question: t(`vaba.${kind}.fu.${i}.question` as TKey),
    answer: t(`vaba.${kind}.fu.${i}.answer` as TKey),
    value,
    ...(effects ? { effects } : {}),
  }));
  return [...out.slice(shift), ...out.slice(0, shift)];
}

/**
 * Räsi lõpusegamine (murmur3 fmix32). FNV-1a madalad bitid sõltuvad peamiselt sõne algusest: ilma selleta oleksid
 * väikese `% n` valikud (sugu, liik, lause) omavahel seotud ja sama liigiga tuleks alati sama lause.
 */
export function mix(h: number): number {
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Kuupäev (PP.KK.AAAA) `days` päeva pärast antud päeva (negatiivne: enne). */
const shiftDate = (iso: string, days: number): string => new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10).split('-').reverse().join('.');

/** Juhuslik välimus, sünniaeg ja ID-kaardi kehtivus (`pick` annab seemnest arvu 0 … n−1). */
export function personOf(pick: Pick, sex: Sex): { born: string; expires: string; look: Look } {
  const age: Look['age'] = pick('age', 2) ? 'kesk' : 'noor';
  const year = age === 'noor' ? 1996 + pick('year', 9) : 1966 + pick('year', 22);
  const born = `${year}-${String(1 + pick('month', 12)).padStart(2, '0')}-${String(1 + pick('day', 28)).padStart(2, '0')}`;
  const expires = `${String(1 + pick('expD', 28)).padStart(2, '0')}.${String(1 + pick('expM', 12)).padStart(2, '0')}.${2027 + pick('expY', 6)}`;
  const styles: Look['hairStyle'][] = sex === 'N' ? ['pikk', 'nutt', 'luhike', 'salk'] : age === 'kesk' ? ['luhike', 'kiilas', 'salk'] : ['luhike', 'salk'];
  const hairs = age === 'kesk' ? [HAIR.blond, HAIR.pruun, HAIR.must, HAIR.punane, HAIR.hall] : [HAIR.blond, HAIR.pruun, HAIR.must, HAIR.punane];
  const look: Look = {
    sex,
    age,
    skin: [SKIN.hele, SKIN.hele, SKIN.roosa, SKIN.roosa, SKIN.keskmine][pick('skin', 5)],
    hair: hairs[pick('hair', hairs.length)],
    hairStyle: styles[pick('style', styles.length)],
    shirt: SHIRTS[pick('shirt', SHIRTS.length)],
    ...(pick('glasses', 10) < 3 ? { glasses: true } : {}),
    ...(sex === 'M' && pick('beard', 10) < 3 ? { beard: true } : {}),
    ...(pick('hat', 10) < 2 ? { hat: SHIRTS[pick('hatColour', SHIRTS.length)] } : {}),
    // Kahvatus ei sõltu sellest, kas inimene on haige: nägu ei tohi otsust ära anda.
    ...(pick('pale', 10) < 3 ? { pale: true } : {}),
  };
  return { born, expires, look };
}

const pickerOf = (day: DayContent, key: string): Pick => (what, n) => mix(hash(`${day.day}:${key}:${what}`)) % n;

/** Mis liiki tulija selle võtmega tuleb. */
export function fillerKind(day: DayContent, key: string): FillerKind {
  const kinds = KINDS[modeOf(key)];
  const drawn = kinds[pickerOf(day, key)('kind', kinds.length)];
  return day.day < LETTER_FROM_DAY ? (BEFORE_LETTER[drawn] ?? drawn) : drawn;
}

/** Üks vabale ajale tulija. Sama päev ja võti annavad alati sama inimese (audit leiab ta id järgi üles). */
export function fillerCase(day: DayContent, key: string, back?: { echo: Echo; who: PatientCase }): PatientCase {
  if (back) return returningCase(day, key, back.echo, back.who);
  const pick = pickerOf(day, key);
  const mode = modeOf(key);
  const kind = fillerKind(day, key);
  const sex: Sex = pick('sex', 2) ? 'M' : 'N';
  const first = FILLER_NAMES[sex][pick('first', FILLER_NAMES[sex].length)];
  const last = FILLER_NAMES.last[pick('last', FILLER_NAMES.last.length)];
  const name = `${first} ${last}`;
  const { born, expires, look } = personOf(pick, sex);
  const [y, m, d] = day.date.split('-');
  const start = day.day >= 2 ? [startField(`${d}.${m}.${y}`)] : [];
  const id = idCard({ name, sex, born, expires, photo: photoOf(look), serial: 200 + pick('serial', 700) });
  const fever = t(`vaba.exam.fever.${pick('fever', FILLER_VARIANTS.fever)}` as TKey);
  const normal = t(`vaba.exam.normal.${pick('normal', FILLER_VARIANTS.normal)}` as TKey);
  const exam = (ill: boolean): PatientCase['exam'] => ({
    kraadiklaas: { result: ill ? fever : normal, fact: 'exam.temp' },
    stetoskoop: { result: t('vaba.exam.lungs') },
    spaatel: { result: t(ill ? 'vaba.exam.throatRed' : 'vaba.exam.throatOk') },
  });
  const base = { id: fillerId(day.day, key), name, look, wants: t('vaba.wants') };
  const illness = pick('illness', FILLER_VARIANTS.haige);

  if (kind === 'haige') {
    const context = pick('context', mode === 'maieta' ? FILLER_VARIANTS.maieta : FILLER_VARIANTS.context);
    return {
      ...base,
      lines: [{ text: t(`vaba.haige.line.${illness}` as TKey) }, { text: mode === 'maieta' ? t(`vaba.maieta.${context}` as TKey) : t(`vaba.haige.context.${context}` as TKey) }],
      documents: [id, sickNote(name, t(`vaba.haige.reason.${illness}` as TKey), 3 + pick('days', 5), start)],
      exam: exam(true),
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: followUps('haige', [[SAYS_WHEN.has(illness) ? [5, 6] : [0, 5, 6], 'abi'], [[1, 3, 7], 'tühi'], [mode !== 'maieta' && ON_SITE_JOB.has(context) ? [2, 8] : [2, 4, 8], 'halb', { listSize: -3 }]], pick),
      wrongReason: t('vaba.haige.wrong'),
      // Samal päeval abi saanud haige räägib sellest teistele (nagu kaugelt lahendatud kiri).
      onCorrect: { listSize: 1 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t(`vaba.haige.reply.kinnita.${pick('reply', FILLER_VARIANTS.kinnita)}` as TKey), keeldu: t('vaba.haige.reply.keeldu') },
    };
  }
  if (kind === 'edasi') {
    const v = pick('edasi', FILLER_VARIANTS.edasi);
    return {
      ...base,
      lines: [{ text: t(`vaba.edasi.line.${v}` as TKey) }],
      documents: [
        id,
        sickNote(name, t(`vaba.edasi.reason.${v}` as TKey), 3 + pick('days', 4), start),
        // Kelle Maie ise üle vaatas, sellel on tema märkmed kaasas.
        ...(EXAMINED_BY_MAIE.has(v)
          ? [
              {
                kind: 'muu' as const,
                title: t('ode.title'),
                fields: [
                  { label: t('ode.field.patient'), value: name },
                  { label: t('ode.field.temp'), value: fever },
                  { label: t('ode.field.lungs'), value: t('vaba.exam.lungs') },
                  { label: t('ode.field.throat'), value: t('vaba.exam.throatRed') },
                ],
                readings: ['kraadiklaas', 'stetoskoop', 'spaatel'] as Tool[],
              },
            ]
          : []),
      ],
      exam: exam(true),
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: followUps('edasi', [[v === MAIE_SILENT || !EXAMINED_BY_MAIE.has(v) ? [3] : [0, 3], 'abi'], [[1, 4], 'abi'], [!EXAMINED_BY_MAIE.has(v) ? [6] : v === MAIE_SILENT ? [2] : [2, 5], 'halb', { burnout: 2 }]], pick),
      wrongReason: t('vaba.edasi.wrong'),
      onCorrect: { listSize: 1 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t(`vaba.haige.reply.kinnita.${pick('reply', FILLER_VARIANTS.kinnita)}` as TKey), keeldu: t('vaba.haige.reply.keeldu') },
    };
  }
  if (kind === 'jarg' || kind === 'jargvale') {
    const ok = kind === 'jarg';
    const v = pick('jarg', FILLER_VARIANTS.jarg);
    const days = 5 + pick('days', 5);
    // Väljavõte lubab lehte nii kaua, kui taotlus palub (või kauem); vale juhtumi leht lõppes juba mõni päev tagasi.
    const until = shiftDate(day.date, ok ? days - 1 + pick('until', 4) : -(1 + pick('until', 3)));
    return {
      ...base,
      lines: [{ text: t(`vaba.jarg.line.${v}` as TKey) }, { text: t(`vaba.jarg.ask.${pick('ask', FILLER_VARIANTS.ask)}` as TKey) }],
      documents: [
        id,
        sickNote(name, t('vaba.jarg.reason'), days, start),
        {
          kind: 'muu',
          title: t('vaba.jarg.title'),
          fields: [
            { label: t('doc.patient'), value: name, fact: 'valjavote.nimi' },
            { label: t('vaba.jarg.done'), value: t(`vaba.jarg.what.${v}` as TKey) },
            { label: t('vaba.jarg.until'), value: until, fact: 'valjavote.kuni' },
          ],
        },
      ],
      exam: exam(false),
      ...(ok ? {} : { discrepancies: [{ facts: ['valjavote.kuni', 'avaldus.alates'] as [string, string], question: t('vaba.jargvale.question', { until }), answer: t('vaba.jargvale.answer') }], refusal: ['tingimus', 'terve', 'paberid'] as PatientCase['refusal'] }),
      correct: [ok ? 'kinnita' : 'keeldu'],
      followUps: followUps(kind, [[[0], 'abi'], [[1], 'tühi'], [[2], 'halb', { listSize: -3 }]], pick),
      wrongReason: t(ok ? 'vaba.jarg.wrong' : 'vaba.jargvale.wrong', { until }),
      ...(ok ? { onCorrect: { listSize: 1 } } : {}),
      onWrong: ok ? { listSize: -5 } : { auditRisk: 5 },
      reply: { kinnita: t(ok ? 'vaba.jarg.reply.kinnita' : 'vaba.jargvale.reply.kinnita'), keeldu: t(ok ? 'vaba.jarg.reply.keeldu' : 'vaba.jargvale.reply.keeldu') },
    };
  }
  if (kind === 'teise') {
    // Keskealise patsiendi vanemad on juba pensionil ega vaja töövõimetuslehte.
    const relations: Relation[] = [sex === 'N' ? 'mees' : 'naine', ...(look.age === 'noor' ? (['ema', 'isa'] as const) : []), 'vend', 'ode'];
    const rel = relations[pick('relation', relations.length)];
    const relSex: Sex = ['mees', 'isa', 'vend'].includes(rel) ? 'M' : 'N';
    const others = FILLER_NAMES[relSex].filter((n) => n !== first);
    const req = `${others[pick('relName', others.length)]} ${last}`;
    const quiet = 2 * pick('quietLine', 2);
    const lines = pick('quiet', 2) ? [{ text: t(`vaba.teise.quiet.${quiet}` as TKey) }, { text: t(`vaba.teise.quiet.${quiet + 1}` as TKey) }] : [{ text: t(`vaba.teise.line.${rel}`) }];
    return {
      ...base,
      lines,
      documents: [id, sickNote(req, t(`vaba.haige.reason.${illness}` as TKey), 3 + pick('days', 5), start)],
      exam: exam(false),
      discrepancies: [{ facts: ['id.nimi', 'avaldus.nimi'], question: t('vaba.teise.question', { req, name }), answer: t(`vaba.teise.answer.${rel}`) }],
      correct: ['keeldu'],
      refusal: ['paberid'],
      followUps: followUps('teise', [[[0, 3], 'abi'], [[1, 4], 'abi'], [[2, 5], 'halb', { burnout: 2 }]], pick),
      wrongReason: t('vaba.teise.wrong'),
      onWrong: { auditRisk: 5 },
      reply: { keeldu: t(`vaba.teise.reply.keeldu.${pick('reply', FILLER_VARIANTS.keeldu)}` as TKey), kinnita: t('vaba.teise.reply.kinnita') },
    };
  }
  const v = pick('excuse', FILLER_VARIANTS.pole);
  const reason = t(`vaba.pole.reason.${v}` as TKey);
  return {
    ...base,
    lines: [{ text: t(`vaba.pole.line.${v}` as TKey) }],
    documents: [id, sickNote(name, reason, v === PARTY ? 3 : 5 + pick('days', 6), start)],
    exam: exam(false),
    correct: ['keeldu'],
    refusal: ['terve'],
    diagnosis: 'terve',
    followUps: followUps('pole', [[[0, 3], 'abi'], [[1, 4], 'tühi'], [[2, 5], 'halb', { listSize: -3 }]], pick),
    wrongReason: t('vaba.pole.wrong', { reason }),
    onWrong: { auditRisk: 5 },
    reply: { keeldu: t(`vaba.pole.reply.keeldu.${pick('reply', FILLER_VARIANTS.keeldu)}` as TKey), kinnita: t('vaba.pole.reply.kinnita') },
  };
}

/**
 * Tuttav patsient uue murega: sama nimi, nägu, ID-kaart ja digilugu, jutt nagu vabale ajale tulijal ja mälestus eelmisest
 * korrast. Kord on ta päriselt haige, kord mitte, ükskõik mida ta arstist arvab.
 */
function returningCase(day: DayContent, key: string, echo: Echo, who: PatientCase): PatientCase {
  const pick = (what: string, n: number) => mix(hash(`${day.day}:${key}:${echo.caseId}:${what}`)) % n;
  const kind = pick('kind', 2) ? 'haige' : 'pole';
  // Sama liiki vabale ajale tulija annab jutu, taotluse ja uuringud.
  let base = fillerCase(day, `${key}.0`);
  for (let i = 1; base.discrepancies || (base.documents.length > 2 && !base.documents[2].readings) || (base.correct[0] === 'kinnita') !== (kind === 'haige'); i++) base = fillerCase(day, `${key}.${pick('nihe', 50)}.${i}`);
  const cold = echo.mood === 'keeldus' || echo.mood === 'eksis';
  return {
    ...base,
    id: fillerId(day.day, key) + echoSuffix(echo),
    name: who.name,
    look: { ...who.look, pale: pick('pale', 10) < 3 },
    lines: [base.lines[0], { text: t(`kaja.${echo.mood}.${pick('rida', ECHO_VARIANTS.rida)}` as TKey) }],
    documents: [who.documents[0], ...base.documents.slice(1).map((d) => ({ ...d, fields: d.fields.map((f) => (f.value === base.name ? { ...f, value: who.name } : f)) }))],
    // Ilma faktita: vanad sissekanded ei otsusta seekord midagi.
    ...(who.digilugu ? { digilugu: who.digilugu.map(({ date, text }) => ({ date, text })) } : {}),
    // Pettunud patsiendi saab õige otsusega tagasi võita, teist korda eksides läheb ta päriselt.
    onCorrect: { listSize: cold ? 3 : 1 },
    onWrong: { ...base.onWrong, ...(kind === 'haige' ? { listSize: echo.mood === 'eksis' ? -10 : -5 } : {}) },
    reply: { kinnita: t(`kaja.${echo.mood}.kinnita` as TKey), keeldu: t(`kaja.${echo.mood}.keeldu` as TKey) },
  };
}

/** Testidele ja paigutuse kontrollile: päeva tulijad, iga jutu kohta pikima tekstiga variant (kõik paberid ja read). */
export function fillerSamples(day: DayContent, tries = 400): PatientCase[] {
  const best = new Map<string, PatientCase>();
  const modes: FillerMode[] = ['koik', 'maie', 'maieta'];
  for (let i = 0; i < tries * modes.length; i++) {
    const c = fillerCase(day, fillerKey(modes[i % modes.length], `naide.${i}`));
    const size = JSON.stringify(c).length;
    const old = best.get(c.lines[0].text);
    if (!old || size > JSON.stringify(old).length) best.set(c.lines[0].text, c);
  }
  return [...best.values()];
}

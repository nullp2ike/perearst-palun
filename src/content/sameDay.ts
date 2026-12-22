// Vabale ajale tulijad (src/rules/sameDay.ts): kui arst jõuab graafikust ette, kutsub Maie sisse hommikul helistanu.
// Need on tavalised igapäevased visiidid, mille mängu seeme paneb kokku nimedest, välimusest ja lausetest
// (tekstid: src/i18n/{et,en}/content/sameDay.ts). Kolm liiki, mille reeglid kehtivad kogu mängu (päeva 1 reeglid):
// haige (KINNITA, viirusnakkus), teise inimese nimel taotlus (KEELDU) ja põhjus, mis pole haigus (KEELDU).
import { HAIR, SKIN } from '../art/patient';
import { t, type TKey } from '../i18n';
import { hash } from '../rules/hash';
import { ECHO_VARIANTS, echoSuffix, type Echo } from './echo';
import type { Sex } from '../rules/idCode';
import { idCard, photoOf, sickNote, startField } from './helpers';
import type { DayContent, Effects, FollowUp, Look, PatientCase } from './types';

/** Nimed, mida mujal sisus pole (tests/sameDay.test.ts kontrollib). Mehi ja naisi on võrdselt. */
export const FILLER_NAMES = {
  N: ['Ruth', 'Katrin', 'Helen', 'Krista', 'Kairi', 'Gerli', 'Külli', 'Jane', 'Raili', 'Ivika', 'Sirli', 'Keiu', 'Ulvi', 'Tuuli', 'Kadi', 'Inga', 'Hille', 'Elina', 'Karmen', 'Merit'],
  M: ['Rainer', 'Janno', 'Erki', 'Riho', 'Ain', 'Märt', 'Taivo', 'Martti', 'Neeme', 'Madis', 'Rivo', 'Jarmo', 'Tauno', 'Allar', 'Imre', 'Alo', 'Mait', 'Teet', 'Andrus', 'Ardi'],
  last: ['Aavik', 'Hallik', 'Järvela', 'Kalvet', 'Kibuspuu', 'Laidre', 'Metsoja', 'Nõlvak', 'Ojaste', 'Sammul', 'Tiits', 'Valdma', 'Kõrts', 'Lättemäe', 'Pajula', 'Sõrmus', 'Tamming', 'Udras', 'Mäeorg', 'Soosaar'],
};

export type FillerKind = 'haige' | 'teise' | 'pole';
/** Pooled on päriselt haiged, pooled mitte. */
const KINDS: FillerKind[] = ['haige', 'haige', 'teise', 'pole'];
/** Mitu varianti igal tekstil on (võtmed `vaba.<liik>.<väli>.<n>`). */
export const FILLER_VARIANTS = { haige: 6, context: 5, pole: 6, fever: 4, normal: 2, kinnita: 3 };
type Relation = 'mees' | 'naine' | 'ema' | 'isa';
const SHIRTS = ['#4f7cac', '#7b5ea7', '#3d6b4f', '#b5495b', '#c97b3d', '#5d737e', '#8e5572', '#2f5d8a', '#6b6b6b', '#a0522d'];

export const FILLER_PREFIX = 'vaba-';
export const fillerId = (day: number, key: string) => `${FILLER_PREFIX}${day}-${key}`;
export function parseFillerId(id: string): { day: number; key: string } | undefined {
  const m = /^vaba-(\d+)-(.+)$/.exec(id);
  return m ? { day: Number(m[1]), key: m[2] } : undefined;
}

/** Lisaküsimused: väärtus ja halva küsimuse mõju. Järjekord nihkub, et kasulik poleks alati esimene. */
function followUps(kind: FillerKind, picks: [number, FollowUp['value'], Effects?][], shift: number): FollowUp[] {
  const out = picks.map(([i, value, effects]) => ({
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

/** Juhuslik välimus, sünniaeg ja ID-kaardi kehtivus (`pick` annab seemnest arvu 0 … n−1). */
export function personOf(pick: (what: string, n: number) => number, sex: Sex): { born: string; expires: string; look: Look } {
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

/** Üks vabale ajale tulija. Sama päev ja võti annavad alati sama inimese (audit leiab ta id järgi üles). */
export function fillerCase(day: DayContent, key: string, back?: { echo: Echo; who: PatientCase }): PatientCase {
  if (back) return returningCase(day, key, back.echo, back.who);
  const pick = (what: string, n: number) => mix(hash(`${day.day}:${key}:${what}`)) % n;
  const kind = KINDS[pick('kind', KINDS.length)];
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
  const shift = pick('shift', 3);
  const base = { id: fillerId(day.day, key), name, look, wants: t('vaba.wants') };
  const illness = pick('illness', FILLER_VARIANTS.haige);

  if (kind === 'haige') {
    return {
      ...base,
      lines: [{ text: t(`vaba.haige.line.${illness}` as TKey) }, { text: t(`vaba.haige.context.${pick('context', FILLER_VARIANTS.context)}` as TKey) }],
      documents: [id, sickNote(name, t(`vaba.haige.reason.${illness}` as TKey), 3 + pick('days', 5), start)],
      exam: exam(true),
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: pick('fuSet', 2)
        ? followUps('haige', [[0, 'abi'], [1, 'tühi'], [2, 'halb', { burnout: 2 }]], shift)
        : followUps('haige', [[5, 'abi'], [3, 'tühi'], [4, 'halb', { listSize: -3 }]], shift),
      wrongReason: t('vaba.haige.wrong'),
      // Samal päeval abi saanud haige räägib sellest teistele (nagu kaugelt lahendatud kiri).
      onCorrect: { listSize: 1 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t(`vaba.haige.reply.kinnita.${pick('reply', FILLER_VARIANTS.kinnita)}` as TKey), keeldu: t('vaba.haige.reply.keeldu') },
    };
  }
  if (kind === 'teise') {
    const relations: Relation[] = sex === 'N' ? ['mees', 'ema', 'isa'] : ['naine', 'ema', 'isa'];
    const rel = relations[pick('relation', relations.length)];
    const relSex: Sex = rel === 'mees' || rel === 'isa' ? 'M' : 'N';
    const others = FILLER_NAMES[relSex].filter((n) => n !== first);
    const req = `${others[pick('relName', others.length)]} ${last}`;
    const lines = pick('quiet', 2) ? [{ text: t('vaba.teise.quiet.0') }, { text: t('vaba.teise.quiet.1') }] : [{ text: t(`vaba.teise.line.${rel}`) }];
    return {
      ...base,
      lines,
      documents: [id, sickNote(req, t(`vaba.haige.reason.${illness}` as TKey), 3 + pick('days', 5), start)],
      exam: exam(false),
      discrepancies: [{ facts: ['id.nimi', 'avaldus.nimi'], question: t('vaba.teise.question', { req, name }), answer: t(`vaba.teise.answer.${rel}`) }],
      correct: ['keeldu'],
      refusal: ['paberid'],
      followUps: followUps('teise', [[0, 'abi'], [1, 'abi'], [2, 'halb', { burnout: 2 }]], shift),
      wrongReason: t('vaba.teise.wrong'),
      onWrong: { auditRisk: 5 },
      reply: { keeldu: t('vaba.teise.reply.keeldu'), kinnita: t('vaba.teise.reply.kinnita') },
    };
  }
  const v = pick('excuse', FILLER_VARIANTS.pole);
  const reason = t(`vaba.pole.reason.${v}` as TKey);
  return {
    ...base,
    lines: [{ text: t(`vaba.pole.line.${v}` as TKey) }],
    documents: [id, sickNote(name, reason, 5 + pick('days', 6), start)],
    exam: exam(false),
    correct: ['keeldu'],
    refusal: ['terve'],
    diagnosis: 'terve',
    followUps: followUps('pole', [[0, 'abi'], [1, 'tühi'], [2, 'halb', { listSize: -3 }]], shift),
    wrongReason: t('vaba.pole.wrong', { reason }),
    onWrong: { auditRisk: 5 },
    reply: { keeldu: t('vaba.pole.reply.keeldu'), kinnita: t('vaba.pole.reply.kinnita') },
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
  for (let i = 1; base.discrepancies || (base.correct[0] === 'kinnita') !== (kind === 'haige'); i++) base = fillerCase(day, `${key}.${pick('nihe', 50)}.${i}`);
  const note = base.documents[1];
  const cold = echo.mood === 'keeldus' || echo.mood === 'eksis';
  return {
    ...base,
    id: fillerId(day.day, key) + echoSuffix(echo),
    name: who.name,
    look: { ...who.look, pale: pick('pale', 10) < 3 },
    lines: [base.lines[0], { text: t(`kaja.${echo.mood}.${pick('rida', ECHO_VARIANTS.rida)}` as TKey) }],
    documents: [who.documents[0], { ...note, fields: note.fields.map((f) => (f.fact === 'avaldus.nimi' ? { ...f, value: who.name } : f)) }],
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
  for (let i = 0; i < tries; i++) {
    const c = fillerCase(day, `naide.${i}`);
    const size = JSON.stringify(c).length;
    const old = best.get(c.lines[0].text);
    if (!old || size > JSON.stringify(old).length) best.set(c.lines[0].text, c);
  }
  return [...best.values()];
}

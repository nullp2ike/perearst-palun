// Igapäevased PADI kirjad: arvutitöö põhiosa. Mängu seeme paneb need kokku nimedest, ravimitest ja lausetest
// (tekstid: src/i18n/{et,en}/content/messages.ts). Loo ja päeva enda kirjad on päevade failides.
// Reeglid kehtivad kõigil arvutitöö päevadel: retsept digiloo järgi, Tramadool 30 päeva, volitus, läbivaatust vajav
// mure (KUTSU VASTUVÕTULE) ja äge oht (KIIRABI).
import { t, type TKey } from '../i18n';
import { hash } from '../rules/hash';
import { makeIdCode, type Sex } from '../rules/idCode';
import { INBOX_FROM_DAY } from '../rules/inbox';
import { TWIST } from '../rules/twist';
import { greetingOf } from './echo';
import { rxRenewal } from './helpers';
import { FILLER_NAMES, mix, personOf } from './sameDay';
import type { DayContent, DigiluguEntry, PatientCase } from './types';

/** Perekonnanimed, mida mujal sisus (ka vabale ajale tulijatel) pole. */
export const MESSAGE_SURNAMES = ['Aruste', 'Einmaa', 'Kuuseoks', 'Ilisson', 'Jõeveer', 'Sepamaa', 'Kivimets', 'Orumets', 'Lehtsaar', 'Luhamaa', 'Murumets', 'Nurmsalu', 'Oolup', 'Pihlamägi', 'Rannaste', 'Roosileht', 'Sinimets', 'Tammik', 'Uibopuu', 'Lepiku', 'Veskimets', 'Õispuu'];

/** Mitu kirja on päevas kindlasti (koos päeva enda kirjadega): koormus kasvab kuu jooksul. Epideemia ajal on ootesaal täis. */
export const messagesPerDay = (day: number): number => messageSlots(day) - (day === 14 ? 1 : 0); // õde on haige: ootesaalis on tema patsiendid
/** Kirjade järjekorranumbrid (id järgi peab sama kiri uuesti välja tulema, ka siis, kui päevas on kirju vähem). */
const messageSlots = (day: number): number =>
  day < INBOX_FROM_DAY || day >= 30 ? 0 : day >= 21 && day <= 25 ? 2 : day >= 26 ? 4 : day >= 16 ? 5 : day >= 9 ? 4 : 3;
/** Kõige rohkem lisakirju päevas: need tulevad ainult siis, kui postkast on tühi ja aega on (DaySession.refillInbox). */
export const EXTRA_MESSAGES = 6;

export type MessageKind = 'pikendus' | 'muu' | 'tugevOk' | 'tugev' | 'volitusOk' | 'volitus' | 'vaatlus' | 'kiirabi' | 'epost';
/** Üks ring kirju segatakse seemne järgi; pooled soovid on korras. */
const BAG: MessageKind[] = ['pikendus', 'pikendus', 'pikendus', 'pikendus', 'pikendus', 'muu', 'muu', 'tugevOk', 'tugev', 'volitusOk', 'volitus', 'vaatlus', 'kiirabi', 'epost'];
/** Millal reegel mängu tuleb (volitus päeval 8, e-posti reegel päeval 13). Varem tuleb selle asemel `INSTEAD`. */
const FROM: Partial<Record<MessageKind, number>> = { volitusOk: 8, volitus: 8, epost: 13 };
const INSTEAD: Partial<Record<MessageKind, MessageKind>> = { volitusOk: 'pikendus', volitus: 'muu', epost: 'muu' };
/** Mitu varianti igal tekstil on (võtmed `kiri.<liik>.<n>`). */
export const MESSAGE_VARIANTS = { pikendus: 12, muu: 7, tugev: 6, volitus: 6, vaatlus: 6, kiirabi: 6, epost: 5, drug: 8, aitah: 4, kohal: 3 };
const textOf = (k: MessageKind) => (k === 'tugevOk' ? 'tugev' : k === 'volitusOk' ? 'volitus' : k);

export const MESSAGE_PREFIX = 'kiri-';
export function parseMessageId(id: string): { day: number; seed: number; index: number } | undefined {
  const m = /^kiri-(\d+)-(\d+)-(\d+)(?:~.+)?$/.exec(id);
  return m ? { day: Number(m[1]), seed: Number(m[2]), index: Number(m[3]) } : undefined;
}

/** Need `kiri.muu` kirjad küsivad uut ravimit; ülejäänud väidavad, et võtavad seda juba. */
const NEW_DRUG: ReadonlySet<number> = new Set([1, 3, 4]);
/** Kirjad, mille lause kõneldes ei sobi: kohal ütleb kirjutaja seda teisiti (võti `….kohal`). */
const OWN_SPOKEN: ReadonlySet<string> = new Set(['pikendus.0', 'pikendus.4', 'pikendus.6', 'pikendus.7', 'pikendus.10', 'pikendus.11', 'muu.6', 'vaatlus.4', 'epost.0', 'epost.1', 'epost.3', 'epost.4']);
/** Pärast vastamata kirja või kutset tuleb kirjutaja ise: seda tänu, mis kiidab kirja teel säästetud aega, ta siis ei ütle. */
const LETTER_ONLY_THANKS = 2;

const DAY_MS = 86_400_000;
const before = (date: string, days: number) => new Date(Date.parse(date) - days * DAY_MS).toISOString().slice(0, 10);
/** Visiidi kuupäev digiloos: nädalavahetusel ja suurel pühal on praksis kinni, siis loeb eelmine tööpäev. */
const HOLIDAYS = ['01-01', '02-24', '05-01', '06-23', '06-24', '08-20', '12-24', '12-25', '12-26'];
const visit = (date: string, days: number): string => {
  const iso = before(date, days);
  return [0, 6].includes(new Date(iso).getUTCDay()) || HOLIDAYS.includes(iso.slice(5)) ? visit(iso, 1) : iso;
};
const dmy = (iso: string) => iso.split('-').reverse().join('.');

function shuffled<T>(items: T[], key: string): T[] {
  return items.map((x, i) => [mix(hash(`${key}:${i}`)), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

/** Mitmes kiri kuu jooksul on selle päeva esimene (kõik päevad loevad täis arvu, et päevade kirjad ei sõltuks üksteisest). */
const firstOf = (day: number, extra: boolean) => extra ? EXTRA_MESSAGES * (day - 1) : Array.from({ length: day - 1 }, (_, i) => messageSlots(i + 1)).reduce((a, b) => a + b, 0);

/** Retsept on kuueks kuuks: kes seda pikendab, sai eelmise ligi pool aastat tagasi. */
const RX_AGE = 170;
/** Opioidi pikenduse reegel: nii mitu päeva peab eelmisest retseptist möödas olema. */
const OPIOID_DAYS = 30;
/**
 * Mitu kalendripäeva pärast kirja võib selle kirjutaja kõige hiljem kohale tulla: 5 tööpäeva ootamist, jõulude ja
 * aastavahetuse ajal kaks nädalat. Selle ajaga ei tohi õige otsus muutuda (tests/logic-bugs.test.ts).
 */
export const longestWait = (day: number): number => (day <= 10 ? 14 : 7);

/** Kirja `n` liik ja teksti number: samasugune kiri kordub alles siis, kui kõik variandid on olnud. */
function slot(seed: number, n: number, day: number, extra: boolean): { kind: MessageKind; variant: number } {
  const kinds: MessageKind[] = [];
  for (let round = 0; kinds.length <= n; round++) kinds.push(...shuffled(BAG, `${seed}:${extra ? 'lisa' : 'kiri'}:${round}`));
  const fit = (k: MessageKind) => (day < (FROM[k] ?? 0) ? INSTEAD[k]! : k);
  const kind = fit(kinds[n]);
  const text = textOf(kind);
  // Loeme ainult seda, mis enne oli: varasemate päevade asendusi pole vaja teada, piisab samast loendusest.
  const nth = kinds.slice(0, n).filter((k) => textOf(k) === text || textOf(INSTEAD[k] ?? k) === text).length;
  const count = MESSAGE_VARIANTS[text];
  const order = shuffled(Array.from({ length: count }, (_, i) => i), `${seed}:tekst:${text}`);
  return { kind, variant: order[(nth + (extra ? count >> 1 : 0)) % count] };
}

/** Lisakirjade järjekorranumbrid algavad siit (id järgi leitakse sama kiri uuesti). */
const EXTRA_FROM = 100;

/** Lisakirjad kiirele arstile: tulevad ükshaaval, kui postkast on tühi. */
export function extraMessages(day: DayContent, seed: number): PatientCase[] {
  if (!seed || !messagesPerDay(day.day)) return [];
  return Array.from({ length: EXTRA_MESSAGES }, (_, i) => messageCase(day, seed, EXTRA_FROM + i));
}

export const isExtraMessage = (c: PatientCase): boolean => (parseMessageId(c.id)?.index ?? 0) >= EXTRA_FROM;

/** Selle päeva igapäevased kirjad. Seeme 0 (testid) mängib ainult päeva enda kirju. */
export function dailyMessages(day: DayContent, seed: number): PatientCase[] {
  if (!seed) return [];
  const own = day.patients.filter((p) => p.remote && !p.ifFlag).length;
  const count = Math.max(0, messagesPerDay(day.day) - own);
  return Array.from({ length: count }, (_, i) => messageCase(day, seed, i));
}

/** Kiri järjekorranumbri järgi (ka lisakiri). */
export function messageCase(day: DayContent, seed: number, index: number): PatientCase {
  const extra = index >= EXTRA_FROM;
  const n = firstOf(day.day, extra) + (extra ? index - EXTRA_FROM : index);
  const { kind, variant } = slot(seed, n, day.day, extra);
  const pick = (what: string, m: number) => mix(hash(`${seed}:${day.day}:${index}:${what}`)) % m;
  // Nimi ei kordu mängu jooksul: 22 perekonnanime ja 20 eesnime käivad ringi eri sammuga. Lisakirjade paaritu nihe
  // annab alati teise paari kui päeva kirjadel.
  const sex: Sex = pick('sex', 2) ? 'M' : 'N';
  const lasts = shuffled(MESSAGE_SURNAMES, `${seed}:perenimi`);
  const last = lasts[n % lasts.length];
  const first = shuffled(FILLER_NAMES[sex], `${seed}:eesnimi:${sex}`)[(n + (extra ? 7 : 0)) % FILLER_NAMES[sex].length];
  const name = `${first} ${last}`;
  const { look } = personOf(pick, sex);
  const at = extra ? 0 : arrival(day, index, pick('at', 1000) / 1000);
  const text = (vars: Record<string, string> = {}) => t(`kiri.${textOf(kind)}.${variant}` as TKey, { name, first, ...vars });
  const d = pick('drug', MESSAGE_VARIANTS.drug);
  const drug = t(`kiri.drug.${d}.name` as TKey);
  const why = t(`kiri.drug.${d}.why` as TKey);
  const longTerm = (dg: string, reason: string, days: number): DigiluguEntry[] => [
    { date: visit(day.date, 500 + pick('since', 900)), text: t('kiri.dl.longTerm', { drug: dg, why: reason }), fact: 'dl.pysiravi' },
    { date: before(day.date, days), text: t('kiri.dl.rx', { drug: dg }), fact: 'dl.retsept' },
  ];
  const base = {
    id: `${MESSAGE_PREFIX}${day.day}-${seed}-${index}`,
    name,
    look,
    // Ükski kuupäev ei tee kirja ägedaks: paberiasi võib oodata, äge oht ütleb seda õige templiga.
    acute: false,
  };
  const nthThanks = pick('thanks', MESSAGE_VARIANTS.aitah);
  const thanks = t(`kiri.aitah.${nthThanks}` as TKey);
  const thanksHere = t(`kiri.aitah.${nthThanks === LETTER_ONLY_THANKS ? nthThanks + 1 : nthThanks}` as TKey);
  const remote = (over: object = {}) => ({ text: text(), ...(at ? { atMinute: at } : {}), ...over });
  // Kohale tulnu tervitab ja räägib sama juttu: kirja tekst ilma tervituse ja allkirjata või oma sõnastus (`….kohal`),
  // kui kirja lause kõneldes ei sobi.
  const spoken = (vars: Record<string, string> = {}) => {
    const key = `kiri.${textOf(kind)}.${variant}`;
    if (OWN_SPOKEN.has(`${textOf(kind)}.${variant}`)) return t(`${key}.kohal` as TKey, vars);
    const letter = t(key as TKey, { name: '', first, ...vars }).trim();
    return letter.slice(greetingOf(letter).length);
  };
  const lines = (vars?: Record<string, string>) => [{ text: t(`kiri.kohal.${pick('kohal', MESSAGE_VARIANTS.kohal)}` as TKey) }, { text: spoken(vars) }];

  switch (kind) {
    case 'pikendus':
      return {
        ...base, wants: t('kiri.wants.rx'), remote: remote({ reply: { kinnita: thanks, keeldu: t('kiri.pikendus.keeldu') } }), lines: lines(),
        documents: [rxRenewal(name, drug)], digilugu: longTerm(drug, why, RX_AGE + pick('last', 14)),
        correct: ['kinnita'], wrongReason: t('kiri.pikendus.wrong', { drug }), onWrong: { listSize: -3 },
        reply: { kinnita: thanksHere, keeldu: t('kiri.pikendus.keelduKohal') },
      };
    case 'muu': {
      // Üks küsib „oma“ rohtu, teine uut, mida soovitas naabrinaine või äpp.
      const refused = t(NEW_DRUG.has(variant) ? 'kiri.muu.keeldu' : 'kiri.muu.keelduPikendus');
      const o = (d + 2 + pick('other', MESSAGE_VARIANTS.drug - 3)) % MESSAGE_VARIANTS.drug;
      const other = t(`kiri.drug.${o}.name` as TKey);
      return {
        ...base, wants: t('kiri.wants.rx'), remote: remote({ reply: { kinnita: thanks, keeldu: refused } }), lines: lines(),
        documents: [rxRenewal(name, drug)], digilugu: longTerm(other, t(`kiri.drug.${o}.why` as TKey), RX_AGE + pick('last', 14)),
        correct: ['keeldu'], refusal: ['tingimus', 'ohtlik'], wrongReason: t('kiri.muu.wrong', { drug }), onWrong: { auditRisk: 5 },
        reply: { keeldu: refused, kinnita: thanksHere },
      };
    }
    case 'tugev':
    case 'tugevOk': {
      const ok = kind === 'tugevOk';
      // Kutsutud või vastuseta jäänud kirjutaja tuleb kohale päevi hiljem: ka siis peab 30 päeva veel täis olemata olema.
      const days = ok ? OPIOID_DAYS + 2 + pick('days', 12) : 10 + pick('days', OPIOID_DAYS - 10 - longestWait(day.day));
      const strong = t('kiri.drug.strong');
      return {
        ...base, wants: t('kiri.wants.painkiller'), remote: remote({ reply: { kinnita: thanks, keeldu: t('kiri.tugev.keeldu') } }), lines: lines(),
        documents: [rxRenewal(name, strong)],
        digilugu: [
          { date: visit(day.date, days + 40), text: t('kiri.dl.back') },
          { date: before(day.date, days), text: t('kiri.dl.strong', { drug: strong }), fact: 'dl.tramadool' },
        ],
        correct: [ok ? 'kinnita' : 'keeldu'], ...(ok ? {} : { refusal: ['ohtlik', 'tingimus'] as const satisfies PatientCase['refusal'] }),
        wrongReason: t(ok ? 'kiri.tugev.wrongOk' : 'kiri.tugev.wrong', { date: dmy(before(day.date, days)) }), onWrong: ok ? { listSize: -3 } : { auditRisk: 6 },
        reply: { kinnita: thanksHere, keeldu: t('kiri.tugev.keeldu') },
      };
    }
    case 'volitus':
    case 'volitusOk': {
      const ok = kind === 'volitusOk';
      const mother = variant % 2 === 0;
      const refused = t(ok ? 'kiri.volitus.keelduKehtiv' : 'kiri.volitus.keeldu');
      const relSex: Sex = mother ? 'N' : 'M';
      const others = FILLER_NAMES[relSex].filter((x) => x !== first);
      const relative = `${others[pick('relative', others.length)]} ${last}`;
      const until = dmy(before(day.date, ok ? -(60 + pick('until', 300)) : 5 + pick('until', 60)));
      return {
        ...base, wants: t(mother ? 'kiri.wants.mother' : 'kiri.wants.father'), remote: remote({ reply: { kinnita: thanks, keeldu: refused } }), lines: lines(),
        documents: [rxRenewal(relative, drug, [{ label: t('kiri.applicant'), value: name, fact: 'retsept.taotleja' }])],
        dlSubject: { name: relative, code: makeIdCode(relSex, `${1940 + pick('relYear', 16)}-0${1 + pick('relMonth', 9)}-1${pick('relDay', 10)}`, 311) },
        digilugu: [
          { date: before(day.date, 400), text: t(ok ? 'kiri.dl.authValid' : 'kiri.dl.authExpired', { name, until }), fact: 'dl.volitus' },
          ...longTerm(drug, why, RX_AGE + pick('last', 14)).slice(1),
        ],
        correct: [ok ? 'kinnita' : 'keeldu'], ...(ok ? {} : { refusal: ['paberid', 'tingimus'] as const satisfies PatientCase['refusal'] }),
        wrongReason: t(ok ? 'kiri.volitus.wrongOk' : 'kiri.volitus.wrong', { name, until }), onWrong: ok ? { listSize: -3 } : { auditRisk: 6 },
        reply: { kinnita: thanksHere, keeldu: refused },
      };
    }
    case 'vaatlus':
      return {
        ...base, wants: t('kiri.wants.antibiotic'),
        remote: remote({ correct: ['vastuvott'], wrongReason: t('kiri.vaatlus.wrong'), reply: { keeldu: t('kiri.vaatlus.keeldu'), kinnita: thanks } }), lines: lines(),
        documents: [rxRenewal(name, t('kiri.drug.antibiotic'))], digilugu: [{ date: visit(day.date, 200 + pick('visit', 200)), text: t('kiri.dl.healthy') }],
        exam: { kraadiklaas: { result: t('kiri.exam.temp') }, stetoskoop: { result: t('vaba.exam.lungs') }, spaatel: { result: t('vaba.exam.throatRed') } },
        correct: ['keeldu'], refusal: ['tingimus', 'ohtlik', 'terve'], wrongReason: t('kiri.vaatlus.wrongVisit'), onWrong: { auditRisk: 5 },
        reply: { keeldu: t('kiri.vaatlus.keelduKohal'), kinnita: thanksHere },
      };
    case 'kiirabi':
      return {
        ...base, acute: true, look: { ...look, pale: true }, wants: t(`kiri.kiirabi.${variant}.wants` as TKey), remote: remote(), lines: [],
        documents: [], digilugu: [{ date: visit(day.date, 200 + pick('visit', 200)), text: t('kiri.dl.healthy') }],
        correct: ['kiirabi'], ...(variant < 3 ? { diagnosis: 'infarkt' as const } : {}),
        wrongReason: t(variant < 3 ? 'kiri.kiirabi.wrongHeart' : variant < 5 ? 'kiri.kiirabi.wrongBreath' : 'kiri.kiirabi.wrongRash'), onWrong: { listSize: -10, burnout: 4 },
        reply: { kiirabi: t('kiri.kiirabi.ok'), kinnita: t('kiri.kiirabi.bad'), keeldu: t('kiri.kiirabi.bad') },
      };
    case 'epost': {
      const others = [...FILLER_NAMES.N, ...FILLER_NAMES.M].filter((x) => x !== first);
      const about = `${others[pick('about', others.length)]} ${lasts[(n + 7) % lasts.length]}`;
      return {
        ...base, wants: t('kiri.wants.data'), remote: { ...remote({ channel: 'epost', noInvite: true, wrongReason: t('kiri.epost.wrong') }), text: text({ about }) }, lines: lines({ about }),
        documents: [], correct: ['keeldu'], refusal: ['paberid', 'tingimus'], wrongReason: t('kiri.epost.wrongVisit'), onWrong: { auditRisk: 8 },
        reply: { keeldu: t('kiri.epost.keeldu'), kinnita: t('kiri.epost.kinnita') },
      };
    }
  }
}

/**
 * Millal kiri saabub: iga teine on hommikul arvutis, ülejäänud tulevad päeva jooksul ja viimane alles pärast vastuvõttu.
 * Elektrikatkestuse päeval tulevad kõik pärast voolu tagasitulekut.
 */
function arrival(day: DayContent, index: number, r: number): number {
  const at = index === 1 ? 365 + Math.round(r * 35) : index % 2 ? 60 + Math.round(r * 260) : 0;
  return day.twist === 'elekter' ? Math.max(at, TWIST.powerBackAt + 5 + index * 12) : at;
}

/** Testidele ja paigutuse kontrollile: iga liigi ja tekstivariandi pikim näide. */
export function messageSamples(days: DayContent[], seeds = 40): { day: number; c: PatientCase }[] {
  const best = new Map<string, { day: number; c: PatientCase }>();
  for (const d of days)
    for (let seed = 1; seed <= seeds; seed++)
      for (const c of [...dailyMessages(d, seed), ...extraMessages(d, seed)]) {
        const key = `${c.wants}:${c.correct}:${c.remote!.text.slice(0, 25)}`;
        const old = best.get(key);
        if (!old || JSON.stringify(c).length > JSON.stringify(old.c).length) best.set(key, { day: d.day, c });
      }
  return [...best.values()];
}

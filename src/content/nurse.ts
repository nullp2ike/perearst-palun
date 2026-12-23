// Õde Maie oma vastuvõtt (docs/CONTENT.md „Nurse Maie's own appointments"). Päris Eestis näeb pereõde külmetused, kõhuviirused,
// vererõhud ja vaktsineerimised iseseisvalt ära ja kaasab arsti, kui midagi teeb muret (Tervisekassa „Pereõenduse tegevusjuhend").
// Kuni Maie on tööl, jõuab lihtne külmetus arstini harva; kui teda pole, tulevad need kõik arsti ukse taha.
import { getLocale, t, type TKey } from '../i18n';
import { hash } from '../rules/hash';
import type { Sex } from '../rules/idCode';
import { FILLER_NAMES, mix, personOf } from './sameDay';
import type { DayContent, DocField, PatientCase, Stamp } from './types';

/** Esimesed kolm päeva saadab Maie kõik uue arsti juurde, et arst oma nimistut tundma õpiks; siit alates võtab ta oma patsiendid ise. */
export const NURSE_FROM_DAY = 4;
/** Sellest päevast saadab Maie oma vastuvõtu märkmed PADIs, et arst kinnitaks lehe. */
export const NURSE_NOTES_FROM_DAY = 7;
/**
 * Päevad, mille märkmete peale võib vaja minna inimest enda juurde kutsuda. Kutsutu tuleb järgmisel hommikul, seepärast peab
 * järgmine päev olema kergem: muidu jääks tema pärast mõni ajaga (tõendiga või äge) patsient vastu võtmata. Neil päevadel
 * tulevad märkmed sagedamini.
 */
export const INVITE_DAYS: ReadonlySet<number> = new Set([9, 15, 19, 28]);
/** Mitmel päeval sajast on postkastis Maie märkmed (esimesel päeval alati). */
export const NURSE_NOTES_CHANCE = { visit: 75, other: 45 };

/** Järgmisel päeval on Maie ise haige: siis on arstil tema patsientidegi töö ja kutsutut pole kuhugi panna. */
const DAY_BEFORE_SICK_DAY = 13;

/** Lihtsad külmetused, kes tulevad arsti juurde ainult siis, kui Maiet tööl ei ole (muidu näeb ta nad ise ära). Varupatsient käib algse järgi. */
export const NURSE_CASES: ReadonlySet<string> = new Set(['d20-johanna', 'd21-sirje', 'd22-anu', 'd24-kaido', 'd26-ingrid']);
export const isNurseCase = (c: Pick<PatientCase, 'id' | 'alternateOf'>): boolean => NURSE_CASES.has(c.alternateOf ?? c.id);

/** Perekonnanimed, mida mujal sisus pole (tests/nurse.test.ts kontrollib). */
export const NOTE_SURNAMES = ['Kaljula', 'Kuusmaa', 'Laasik', 'Mäeots', 'Niinemaa', 'Paasik', 'Raudmets', 'Saarniit', 'Sillamaa', 'Toominga', 'Ülemaa', 'Ristmaa', 'Pärnasalu', 'Liivamets', 'Kadakas', 'Heinmaa', 'Suurväli', 'Alliksaar', 'Kasemägi', 'Remmelga', 'Paekivi', 'Tuisksaar'];

/** Mis Maie märkmetes kirjas on. `kutsu`: lehte ei saa kinnitada enne, kui arst on inimese üle vaadanud. */
export type NoteKind = 'kylm' | 'koht' | 'kurk' | 'korge' | 'palavik' | 'koha' | 'raginad';
const NOTES: Record<NoteKind, { days: [number, number]; temp: [number, number]; lungs: 'puhtad' | 'raginad'; ask: [number, number]; kutsu?: true }> = {
  kylm: { days: [2, 3], temp: [373, 379], lungs: 'puhtad', ask: [2, 4] },
  koht: { days: [1, 2], temp: [373, 379], lungs: 'puhtad', ask: [2, 3] },
  kurk: { days: [2, 3], temp: [376, 383], lungs: 'puhtad', ask: [3, 5] },
  // Kõrge palavik ehmatab, aga on alles teist päeva: kinnitada võib.
  korge: { days: [1, 2], temp: [388, 394], lungs: 'puhtad', ask: [4, 5] },
  palavik: { days: [4, 5], temp: [380, 387], lungs: 'puhtad', ask: [4, 6], kutsu: true },
  koha: { days: [9, 13], temp: [370, 374], lungs: 'puhtad', ask: [3, 5], kutsu: true },
  raginad: { days: [2, 3], temp: [378, 385], lungs: 'raginad', ask: [4, 6], kutsu: true },
};
export const NOTE_KINDS = Object.keys(NOTES) as NoteKind[];

export const NOTE_PREFIX = 'ode-';
export function parseNoteId(id: string): { day: number; seed: number } | undefined {
  const m = /^ode-(\d+)-(\d+)$/.exec(id);
  return m ? { day: Number(m[1]), seed: Number(m[2]) } : undefined;
}

/** Kas sel päeval on postkastis Maie märkmed (kui ta on tööl). Seeme 0 (testid) neid ei saa. */
export const hasNurseNote = (day: number, seed: number): boolean =>
  !!seed && day >= NURSE_NOTES_FROM_DAY && day < 30 && day !== DAY_BEFORE_SICK_DAY && (day === NURSE_NOTES_FROM_DAY || mix(hash(`${seed}:${day}:ode`)) % 100 < (INVITE_DAYS.has(day) ? NURSE_NOTES_CHANCE.visit : NURSE_NOTES_CHANCE.other));

function shuffled<T>(items: readonly T[], key: string): T[] {
  return items.map((x, i) => [mix(hash(`${key}:${i}`)), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

/** Mitu neist päevadest sajast (kui märkmed üldse tulevad) toob inimese, keda peab ise nägema. */
const INVITE_CHANCE = 90;
const CONFIRM_KINDS = NOTE_KINDS.filter((k) => !NOTES[k].kutsu);
const INVITE_KINDS = NOTE_KINDS.filter((k) => NOTES[k].kutsu);
const needsVisit = (day: number, seed: number): boolean => INVITE_DAYS.has(day) && mix(hash(`${seed}:${day}:ode:kutsu`)) % 100 < INVITE_CHANCE;

/** Mis liiki märkmed sel päeval on: sama liik ei kordu enne, kui teised on käinud (loeme kõiki päevi, et päev ei sõltuks Maie äraolekust). */
function kindOf(day: number, seed: number): NoteKind {
  // Esimesel korral on kõik korras: Maie seletab, kuidas uus asi käib.
  if (day === NURSE_NOTES_FROM_DAY) return 'kylm';
  const visit = needsVisit(day, seed);
  const n = Array.from({ length: day - NURSE_NOTES_FROM_DAY - 1 }, (_, i) => NURSE_NOTES_FROM_DAY + 1 + i).filter((d) => hasNurseNote(d, seed) && needsVisit(d, seed) === visit).length;
  // Räginad tulevad mängus ühe korra: röntgen maksab uuringufondist.
  if (visit && n >= INVITE_KINDS.length) return n % 2 ? 'palavik' : 'koha';
  const pool = visit ? INVITE_KINDS : CONFIRM_KINDS;
  return shuffled(pool, `${seed}:ode:${visit}:${Math.floor(n / pool.length)}`)[n % pool.length];
}

/** Maie märkmed ühe patsiendi kohta: kinnita leht või kutsu inimene enda juurde. */
export function nurseNote(day: DayContent, seed: number): PatientCase {
  const pick = (what: string, n: number) => mix(hash(`${seed}:${day.day}:ode:${what}`)) % n;
  const between = (what: string, [a, b]: [number, number]) => a + pick(what, b - a + 1);
  const kind = kindOf(day.day, seed);
  const n = NOTES[kind];
  const sex: Sex = pick('sex', 2) ? 'M' : 'N';
  const first = shuffled(FILLER_NAMES[sex], `${seed}:ode:eesnimi:${sex}`)[day.day % FILLER_NAMES[sex].length];
  const name = `${first} ${shuffled(NOTE_SURNAMES, `${seed}:ode:perenimi`)[day.day % NOTE_SURNAMES.length]}`;
  const { look } = personOf(pick, sex);
  const temp = (x: number) => (x / 10).toFixed(1).replace('.', getLocale() === 'en' ? '.' : ',');
  const degrees = between('temp', n.temp);
  const field = (key: string, value: string, fact?: string): DocField => ({ label: t(`ode.field.${key}` as TKey), value, ...(fact ? { fact } : {}) });
  const correct: Stamp[] = kind === 'raginad' ? ['saatekiri'] : ['kinnita'];
  const intro = day.day === NURSE_NOTES_FROM_DAY ? `${t('ode.intro')} ` : '';
  return {
    id: `${NOTE_PREFIX}${day.day}-${seed}`,
    name,
    look,
    acute: false,
    wants: t('ode.wants'),
    remote: {
      channel: 'ode',
      text: `${intro}${t(`ode.${kind}.text`, { name })} ${t(`ode.ask.${pick('ask', 3)}` as TKey)}`,
      // Maie kirjutab märkmed pärast oma hommikust vastuvõttu: need ei katkesta arsti visiite.
      atMinute: 340 + pick('at', 18),
      // Räginatega võib arst saata ka otse röntgenisse: Maie on kopse kuulanud.
      ...(n.kutsu ? { correct: kind === 'raginad' ? ['vastuvott', 'saatekiri'] : ['vastuvott'], wrongReason: t(`ode.${kind}.wrong` as TKey) } : {}),
      reply: { kinnita: t(`ode.thanks.${pick('thanks', 2)}` as TKey), keeldu: t('ode.refused'), saatekiri: t('ode.referred'), vastuvott: t('ode.invited') },
    },
    // Vastuvõtule kutsutu räägib ise.
    lines: [{ text: t(n.kutsu ? (`ode.${kind}.line` as TKey) : 'ode.line') }],
    documents: [
      {
        kind: 'muu',
        title: t('ode.title'),
        fields: [
          field('patient', name, 'avaldus.nimi'),
          field('complaint', t(`ode.${kind}.complaint` as TKey)),
          field('since', t('ode.days', { n: between('days', n.days) })),
          field('temp', `${temp(degrees)} °C`),
          field('lungs', t(`ode.lungs.${n.lungs}` as TKey)),
          field('ask', t('ode.sick', { n: between('leht', n.ask) })),
        ],
        readings: ['kraadiklaas', 'stetoskoop'],
      },
    ],
    exam: {
      // Järgmisel päeval on palavik sama või veidi väiksem.
      kraadiklaas: { result: `${temp(Math.max(372, degrees - (kind === 'raginad' ? 0 : 4)))} °C`, fact: 'exam.temp' },
      stetoskoop: { result: t(kind === 'raginad' ? 'ode.exam.raginad' : 'vaba.exam.lungs'), fact: 'exam.kopsud' },
      spaatel: { result: t(kind === 'kurk' || kind === 'kylm' || kind === 'koha' ? 'vaba.exam.throatRed' : 'vaba.exam.throatOk') },
    },
    correct,
    diagnosis: kind === 'raginad' ? 'kopsupoletik' : 'viirus',
    wrongReason: t(n.kutsu ? (`ode.${kind}.wrongVisit` as TKey) : 'ode.wrong'),
    onWrong: { listSize: kind === 'raginad' ? -10 : -4 },
    reply: { kinnita: t('ode.visit.kinnita'), keeldu: t('ode.visit.keeldu'), ...(kind === 'raginad' ? { saatekiri: t('ode.visit.saatekiri') } : {}) },
  };
}

/** Testidele ja paigutuse kontrollile: iga liigi pikim näide. */
export function noteSamples(days: DayContent[], seeds = 60): { day: number; c: PatientCase }[] {
  const best = new Map<string, { day: number; c: PatientCase }>();
  for (const d of days)
    for (let seed = 1; seed <= seeds; seed++) {
      if (!hasNurseNote(d.day, seed)) continue;
      const c = nurseNote(d, seed);
      const key = d.day === NURSE_NOTES_FROM_DAY ? 'esimene' : kindOf(d.day, seed);
      const old = best.get(key);
      if (!old || JSON.stringify(c).length > JSON.stringify(old.c).length) best.set(key, { day: d.day, c });
    }
  return [...best.values()];
}

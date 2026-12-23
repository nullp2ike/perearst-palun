import { alliesOf } from './allies';
import { perksOf } from './doctors';
import { sumOf } from './investments';
import { BOND, bondLevel, COLD, isCold, kaiBuysFood, LEFT_FLAG } from './family';
import { addBond, emptyMonth, type GameState, type MonthStats } from '../state/gameState';
import { localeTag, t } from '../i18n';

/**
 * Perearsti raha tuleb Tervisekassast kuu kaupa, mitte visiidi eest (patsient visiidi eest ei maksa).
 * Mängus on kuu tasu jagatud tööpäevadele: pearaha iga nimistupatsiendi eest ja baasraha praksise ülalpidamiseks.
 * Lisaks kuu lõpus kvaliteeditasu ja mõne teenuse (eluviisi nõustamine) eest eraldi tasu.
 */
export const CAPITATION_PER_PATIENT = 0.06;
/** Baasraha päeva kohta (ei sõltu nimistust ega patsientide arvust). */
export const BASE_FEE = 34;

export interface LedgerLine {
  id: string;
  label: string;
  amount: number; // + tulu, - kulu
  optional?: boolean;
}

export interface Income {
  /** Eraldi makstavate teenuste (eluviisi nõustamine) tasud. */
  serviceFees: number;
  fines: number;
  /** Tervisekassa päeva lisatasu (epideemia). */
  extraPay?: number;
  /** Kuu kvaliteeditasu (ainult kuu viimasel tööpäeval). */
  quality?: { date: string; month: MonthStats };
}

export function dailyIncome(s: GameState, i: Income): LedgerLine[] {
  const lines: LedgerLine[] = [
    { id: 'pearaha', label: t('ledger.capitation', { n: s.listSize }), amount: Math.round(s.listSize * CAPITATION_PER_PATIENT) },
    { id: 'baasraha', label: t('ledger.baseFee'), amount: BASE_FEE },
  ];
  if (i.serviceFees > 0) lines.push({ id: 'teenused', label: t('ledger.services'), amount: i.serviceFees });
  if (i.extraPay) lines.push({ id: 'lisatasu', label: t('ledger.epidemicPay'), amount: i.extraPay });
  if (i.quality) {
    const m = i.quality.month;
    const month = new Date(i.quality.date).toLocaleString(localeTag(), { month: 'long' });
    const share = m.seen ? Math.round((100 * m.correct) / m.seen) : 0;
    lines.push({ id: 'kvaliteet', label: t('ledger.quality', { month, share, prevention: m.prevention, violations: m.violations }), amount: qualityBonus(m) });
  }
  if (i.fines > 0) lines.push({ id: 'trahvid', label: t('ledger.fines'), amount: -i.fines });
  return lines;
}

/**
 * Kvaliteeditasu (päriselt kvaliteedisüsteemi lisatasu): õigete otsuste osakaal annab aluse,
 * ennetus (vaktsineeritud, eluviisi muutma veendunud) lisab, ooteaja rikkumised võtavad maha.
 */
export const QUALITY = {
  /** Alla selle õigete otsuste osakaalu tasu ei maksta; 100% korral `max` eurot, vahepeal lineaarselt. */
  minShare: 0.7,
  max: 120,
  perPrevention: 8,
  perViolation: -10,
};

export function qualityBonus(m: MonthStats): number {
  const share = m.seen ? m.correct / m.seen : 0;
  const base = Math.max(0, (share - QUALITY.minShare) / (1 - QUALITY.minShare)) * QUALITY.max;
  return Math.max(0, Math.round(base + m.prevention * QUALITY.perPrevention + m.violations * QUALITY.perViolation));
}

/** Kas see tööpäev on kuu viimane (järgmine on teises kuus või mängu viimane päev). */
export function isMonthEnd(date: string, next: string | undefined): boolean {
  return !next || next.slice(0, 7) !== date.slice(0, 7);
}

/** Õe palk: Maie tavapalk (sama palga eest tuleb ta ka tagasi), tõstetud palk (kui jäi: usaldusega vähem, ilma selleta rohkem) või agentuuri õde (kui lahkus). */
export const NURSE = { base: 25, raised: 35, raisedFriend: 30, raisedStranger: 45, agency: 30, agencyBurnout: 2 };

/** Kas Maie koha peal on agentuuri õde. Lahkumise ja naasmise päeval otsustab `DayResult.agencyNurse`: kes hommikul tööle tuli. */
const agencyHired = (s: GameState) => s.flags.includes('maie_lahkus') && !s.flags.includes('maie_tagasi');

function nurseLine(s: GameState, agency: boolean): LedgerLine {
  if (agency) return { id: 'ode', label: t('ledger.nurseAgency'), amount: -NURSE.agency };
  if (s.flags.includes('maie_palk')) return { id: 'ode', label: t('ledger.nurseRaised'), amount: -(s.nurseWage ?? NURSE.raised) };
  return { id: 'ode', label: t('ledger.nurse'), amount: -NURSE.base };
}

export const HEATING = 10;
export const FOOD = 12;

export function dailyExpenses(s: GameState, agency = agencyHired(s)): LedgerLine[] {
  const lines: LedgerLine[] = [
    { id: 'laen', label: t('ledger.loan'), amount: -45 },
    { id: 'rent', label: t('ledger.rent'), amount: -20 },
    nurseLine(s, agency),
    { id: 'kute', label: t('ledger.heating'), amount: -HEATING, optional: true },
    kaiBuysFood(s) ? { id: 'toit', label: t('ledger.foodKai'), amount: 0 } : { id: 'toit', label: t('ledger.food'), amount: -FOOD, optional: true },
  ];
  const { studyLoan } = perksOf(s);
  if (studyLoan) lines.splice(3, 0, { id: 'oppelaen', label: t('ledger.studyLoan'), amount: -studyLoan });
  const upkeep = sumOf(s, 'upkeep');
  if (upkeep) lines.splice(3, 0, { id: 'ulalpidamine', label: t('ledger.upkeep'), amount: -upkeep });
  if (s.family.childSick) lines.push({ id: 'rohud', label: t('ledger.childMeds'), amount: -15, optional: true });
  return lines;
}

export interface EveningChoice {
  kute: boolean;
  toit: boolean;
  rohud: boolean;
}

/** Rakendab õhtused valikud perele ja läbipõlemisele. Tagastab kirjelduse. */
export function applyFamily(s: GameState, ch: EveningChoice, agency = agencyHired(s)): string[] {
  const notes: string[] = [];
  const f = s.family;
  // Rohtu saab anda ainult lapsele, kes oli juba haige (arvel on siis rohtude rida).
  const wasSick = f.childSick;
  if (ch.toit) f.hungry = 0;
  else {
    f.hungry++;
    s.burnout = Math.min(100, s.burnout + 8);
    addBond(s, BOND.hungry);
    notes.push(f.hungry > 1 ? t('family.hungryLong') : t('family.hungry'));
  }
  if (ch.kute) {
    if (isCold(f)) notes.push(t('family.warming'));
    f.cold = Math.max(0, f.cold - COLD.warm);
  } else {
    f.cold = Math.min(COLD.sick + 1, f.cold + COLD.evening);
    s.burnout = Math.min(100, s.burnout + COLD.burnout);
    addBond(s, BOND.cold);
    notes.push(t('family.cold'));
    if (f.cold >= COLD.sick && !f.childSick) {
      f.childSick = true;
      notes.push(t('family.childGotSick'));
    }
  }
  if (wasSick) {
    if (ch.rohud) {
      f.childSick = false;
      notes.push(t('family.childHealing'));
    } else {
      s.burnout = Math.min(100, s.burnout + 10);
      addBond(s, BOND.sick);
      notes.push(t('family.childSick'));
    }
  }
  // Iga tööpäev väsitab; ilma Maieta veel rohkem.
  s.burnout = Math.min(100, s.burnout + perksOf(s).dailyBurnout + (agency ? NURSE.agencyBurnout : 0));
  return notes;
}

/** Iga vaba päev (nädalavahetus, pühad) enne järgmist tööpäeva võtab läbipõlemist maha. */
export const REST_PER_DAY_OFF = 8;

/** Vabad päevad kahe tööpäeva vahel (kuupäevad kujul YYYY-MM-DD). */
export function daysOffBetween(date: string, next: string | undefined): number {
  if (!next) return 0;
  const gap = Math.round((Date.parse(next) - Date.parse(date)) / 86_400_000);
  return Math.max(0, gap - 1);
}

/** Arst lubas laupäeval tööd teha (`ResistanceAction.saturday`; selle väsimus on tegevuse mõjus). Kehtib järgmise nädalavahetuseni. */
export const SATURDAY_FLAG = 'laupaev_tool';

/** Vabad päevad puhkavad: läbipõlemine langeb. Tagastab öise teate või undefined. */
export function applyRest(s: GameState, date: string, next: string | undefined): string | undefined {
  const off = daysOffBetween(date, next);
  if (!off) return undefined;
  const worked = s.flags.includes(SATURDAY_FLAG);
  if (worked) s.flags = s.flags.filter((f) => f !== SATURDAY_FLAG);
  // Tavaline nädalavahetus on just nii puhkav, kui kodus on hea olla.
  const level = off > 2 || worked ? 2 : bondLevel(s);
  s.burnout = Math.max(0, s.burnout - off * (REST_PER_DAY_OFF + (level === 3 ? BOND.rest.close : level < 2 ? BOND.rest.distant : 0)));
  return t(off > 2 ? 'family.restLong' : worked ? 'family.restWorked' : level === 3 && !s.family.childSick ? 'family.restClose' : level < 2 ? 'family.restDistant' : 'family.rest', { n: off });
}

/**
 * Uuringufond: päriselt 39% nimistu pearahast aastas. Mängus on see kuu osa, mis sõltub nimistu suurusest:
 * `perList` patsiendi kohta `base` eurot (mängu mõõtkavas, et röntgenid oleksid valik).
 * Jaanuarist kaetakse fondist ka e-konsultatsioonid, seepärast on uue kuu osa suurem kui detsembri 180 €.
 */
export const FUND = { base: 480, perList: 1400 };

/** Kuu uuringufond selle nimistu jaoks (ümardatud 10 euroni). */
export function monthlyFund(listSize: number): number {
  return Math.round((FUND.base * listSize) / FUND.perList / 10) * 10;
}

/** Uus kuu järgmisel tööpäeval → uus uuringufondi osa nimistu järgi, kvaliteedinäitajad algavad nullist. Tagastab öise teate või undefined. */
export function applyNewMonth(s: GameState, date: string, next: string | undefined): string | undefined {
  if (!next || next.slice(0, 7) === date.slice(0, 7)) return undefined;
  s.budget = monthlyFund(s.listSize);
  s.month = emptyMonth();
  return t('family.newMonth', { n: s.budget, list: s.listSize });
}

/** Ülemeelitamine: iga vastuvõtmata patsient läheb üle tee. */
export const POACH_PER_UNSEEN = 4;
/** Õhtune vastuvõtt hoiab patsiente, aga väsitab. */
export const EVENING_HOURS_SAVE = 8;
export const EVENING_HOURS_BURNOUT = 2;
/** Iga liitlane hoiab iga päev ühe patsiendi, kõige rohkem nii mitu. */
export const ALLY_SAVE_MAX = 5;

/** Mitu patsienti MegaKliinik täna õhtul üle meelitab. */
export function poachingLoss(s: GameState, base: number | undefined, unseen: number): number {
  if (!base) return 0;
  const evening = s.flags.includes('ohtune_vastuvott') ? EVENING_HOURS_SAVE : 0;
  const loss = Math.max(0, base + unseen * POACH_PER_UNSEEN - evening - Math.min(alliesOf(s).length, ALLY_SAVE_MAX) - sumOf(s, 'keep'));
  return Math.ceil(loss * perksOf(s).poaching);
}

/** Rakendab ülemeelitamise. Tagastab öise teate või undefined. */
export function applyPoaching(s: GameState, base: number | undefined, unseen: number): string | undefined {
  if (!base) return undefined;
  const loss = poachingLoss(s, base, unseen);
  if (s.flags.includes('ohtune_vastuvott')) s.burnout = Math.min(100, s.burnout + EVENING_HOURS_BURNOUT);
  s.listSize = Math.max(0, s.listSize - loss);
  return loss ? t('family.poached', { n: loss }) : t('family.poachedNone');
}

/** Raha alla selle → pankrot (õhtul). */
export const BANKRUPT_BELOW = -60;
/** Nimistu alla selle: lõpp „nimistu kadunud". */
export const LIST_LOST_BELOW = 900;
/** Läbipõlemine sellest alates: lõpp „läbipõlemine". */
export const BURNOUT_LIMIT = 100;

/** Lõpud, mis käivituvad näitajate piirväärtustest (kontrollitakse igal õhtul selles järjekorras). */
export const ENDING_RULES: { ending: string; stat: string; test: string; hit: (s: GameState) => boolean }[] = [
  { ending: 'labipolemine', stat: 'Läbipõlemine', test: '≥ 100', hit: (s) => s.burnout >= BURNOUT_LIMIT },
  { ending: 'pankrot', stat: 'Raha', test: '< −60 €', hit: (s) => s.money < BANKRUPT_BELOW },
  { ending: 'pere_lahkus', stat: 'Pere nälgib', test: '≥ 3 päeva järjest', hit: (s) => s.family.hungry >= 3 },
  { ending: 'pere_lahkus', stat: 'Side perega', test: `ei parane ${BOND.patience} päevaga pärast hoiatust`, hit: (s) => s.flags.includes(LEFT_FLAG) },
  { ending: 'nimistu_kadunud', stat: 'Nimistu', test: '< 900 patsienti', hit: (s) => s.listSize < LIST_LOST_BELOW },
];

export function checkEnding(s: GameState): string | undefined {
  if (s.pendingEnding) return s.pendingEnding;
  return ENDING_RULES.find((r) => r.hit(s))?.ending;
}

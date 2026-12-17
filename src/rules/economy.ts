import type { GameState } from '../state/gameState';
import { t } from '../i18n';

/** Pearaha päeva kohta ühe nimistupatsiendi eest (lihtsustatud, satiiriline). */
export const CAPITATION_PER_PATIENT = 0.06;

export interface LedgerLine {
  id: string;
  label: string;
  amount: number; // + tulu, - kulu
  optional?: boolean;
}

export function dailyIncome(s: GameState, visitFees: number, fines: number, bonusFees = 0): LedgerLine[] {
  const lines: LedgerLine[] = [
    { id: 'pearaha', label: t('ledger.capitation', { n: s.listSize }), amount: Math.round(s.listSize * CAPITATION_PER_PATIENT) },
    { id: 'visiidid', label: t('ledger.visits'), amount: visitFees },
  ];
  if (bonusFees > 0) lines.push({ id: 'lisatasu', label: t('ledger.visitBonus'), amount: bonusFees });
  if (fines > 0) lines.push({ id: 'trahvid', label: t('ledger.fines'), amount: -fines });
  return lines;
}

/** Õe palk: Maie tavapalk, tõstetud palk (kui jäi) või agentuuri õde (kui lahkus). */
export const NURSE = { base: 25, raised: 35, agency: 30, agencyBurnout: 2 };

function nurseLine(s: GameState): LedgerLine {
  if (s.flags.includes('maie_tagasi')) return { id: 'ode', label: t('ledger.nurseRaised'), amount: -NURSE.raised };
  if (s.flags.includes('maie_lahkus')) return { id: 'ode', label: t('ledger.nurseAgency'), amount: -NURSE.agency };
  if (s.flags.includes('maie_palk')) return { id: 'ode', label: t('ledger.nurseRaised'), amount: -NURSE.raised };
  return { id: 'ode', label: t('ledger.nurse'), amount: -NURSE.base };
}

export function dailyExpenses(s: GameState): LedgerLine[] {
  const lines: LedgerLine[] = [
    { id: 'laen', label: t('ledger.loan'), amount: -45 },
    { id: 'rent', label: t('ledger.rent'), amount: -20 },
    nurseLine(s),
    { id: 'kute', label: t('ledger.heating'), amount: -10, optional: true },
    { id: 'toit', label: t('ledger.food'), amount: -12, optional: true },
  ];
  if (s.family.childSick) lines.push({ id: 'rohud', label: t('ledger.childMeds'), amount: -15, optional: true });
  return lines;
}

export interface EveningChoice {
  kute: boolean;
  toit: boolean;
  rohud: boolean;
}

/** Rakendab õhtused valikud perele ja läbipõlemisele. Tagastab kirjelduse. */
export function applyFamily(s: GameState, ch: EveningChoice): string[] {
  const notes: string[] = [];
  const f = s.family;
  // Rohtu saab anda ainult lapsele, kes oli juba haige (arvel on siis rohtude rida).
  const wasSick = f.childSick;
  if (ch.toit) f.hungry = 0;
  else {
    f.hungry++;
    s.burnout = Math.min(100, s.burnout + 8);
    notes.push(f.hungry > 1 ? t('family.hungryLong') : t('family.hungry'));
  }
  if (ch.kute) f.cold = 0;
  else {
    f.cold++;
    notes.push(t('family.cold'));
    if (f.cold >= 2 && !f.childSick) {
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
      notes.push(t('family.childSick'));
    }
  }
  // Iga tööpäev väsitab; ilma Maieta veel rohkem.
  s.burnout = Math.min(100, s.burnout + 4 + (s.flags.includes('maie_lahkus') && !s.flags.includes('maie_tagasi') ? NURSE.agencyBurnout : 0));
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

/** Vabad päevad puhkavad: läbipõlemine langeb. Tagastab öise teate või undefined. */
export function applyRest(s: GameState, date: string, next: string | undefined): string | undefined {
  const off = daysOffBetween(date, next);
  if (!off) return undefined;
  s.burnout = Math.max(0, s.burnout - off * REST_PER_DAY_OFF);
  return t(off > 2 ? 'family.restLong' : 'family.rest', { n: off });
}

/**
 * Uuringufond: päriselt 39% nimistu pearahast aastas. Mängus on see kuu osa, mis sõltub nimistu suurusest:
 * `perList` patsiendi kohta `base` eurot (mängu mõõtkavas, et röntgenid oleksid valik).
 */
export const FUND = { base: 180, perList: 1400 };

/** Kuu uuringufond selle nimistu jaoks (ümardatud 10 euroni). */
export function monthlyFund(listSize: number): number {
  return Math.round((FUND.base * listSize) / FUND.perList / 10) * 10;
}

/** Uus kuu järgmisel tööpäeval → uus uuringufondi osa nimistu järgi. Tagastab öise teate või undefined. */
export function applyNewMonth(s: GameState, date: string, next: string | undefined): string | undefined {
  if (!next || next.slice(0, 7) === date.slice(0, 7)) return undefined;
  s.budget = monthlyFund(s.listSize);
  return t('family.newMonth', { n: s.budget, list: s.listSize });
}

/** Ülemeelitamine: iga vastuvõtmata patsient läheb üle tee. */
export const POACH_PER_UNSEEN = 4;
/** Õhtune vastuvõtt hoiab patsiente, aga väsitab. */
export const EVENING_HOURS_SAVE = 8;
export const EVENING_HOURS_BURNOUT = 2;
/** Liitlased (seltsi, blogi, kolleegide toetus) kaitsevad kuni nii mitme patsiendi võrra. */
export const ALLY_SAVE_MAX = 5;

/** Mitu patsienti MegaKliinik täna õhtul üle meelitab. */
export function poachingLoss(s: GameState, base: number | undefined, unseen: number): number {
  if (!base) return 0;
  const evening = s.flags.includes('ohtune_vastuvott') ? EVENING_HOURS_SAVE : 0;
  return Math.max(0, base + unseen * POACH_PER_UNSEEN - evening - Math.min(s.allies, ALLY_SAVE_MAX));
}

/** Rakendab ülemeelitamise. Tagastab öise teate või undefined. */
export function applyPoaching(s: GameState, base: number | undefined, unseen: number): string | undefined {
  if (!base) return undefined;
  const loss = poachingLoss(s, base, unseen);
  if (s.flags.includes('ohtune_vastuvott')) s.burnout = Math.min(100, s.burnout + EVENING_HOURS_BURNOUT);
  s.listSize = Math.max(0, s.listSize - loss);
  return loss ? t('family.poached', { n: loss }) : t('family.poachedNone');
}

/** Lõpud, mis käivituvad näitajate piirväärtustest (kontrollitakse igal õhtul selles järjekorras). */
export const ENDING_RULES: { ending: string; stat: string; test: string; hit: (s: GameState) => boolean }[] = [
  { ending: 'labipolemine', stat: 'Läbipõlemine', test: '≥ 100', hit: (s) => s.burnout >= 100 },
  { ending: 'pankrot', stat: 'Raha', test: '< −60 €', hit: (s) => s.money < -60 },
  { ending: 'pere_lahkus', stat: 'Pere nälgib', test: '≥ 3 päeva järjest', hit: (s) => s.family.hungry >= 3 },
  { ending: 'nimistu_kadunud', stat: 'Nimistu', test: '< 900 patsienti', hit: (s) => s.listSize < 900 },
];

export function checkEnding(s: GameState): string | undefined {
  if (s.pendingEnding) return s.pendingEnding;
  return ENDING_RULES.find((r) => r.hit(s))?.ending;
}

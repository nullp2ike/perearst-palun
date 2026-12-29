// Õhtune arveldus ilma kasutajaliideseta. Õhtustseen (scenes/evening.ts) ja simulaator kasutavad mõlemad seda.
import { logDay } from './month';
import { ARCS } from '../content/arcs';
import { DILEMMA_NOTES } from '../content/dilemmas';
import { DAYS } from '../content/days';
import { dateCallNotes } from '../content/dateCalls';
import { isClinicWeekday } from '../content/helpers';
import type { DayContent, ResistanceAction } from '../content/types';
import { t } from '../i18n';
import { ICON, type LogLine } from './dayLog';
import { fulfilPromise, PROMISE_GRACE, promiseActions, promisePending, settlePromises } from './promises';
import { applyEffects, type GameState } from '../state/gameState';
import { applyFamily, applyNewMonth, isMonthEnd, applyPoaching, applyRest, checkEnding, dailyExpenses, dailyIncome, SATURDAY_FLAG, type EveningChoice, type LedgerLine } from './economy';
import { DAY_LENGTH, type DayResult } from './session';
import { bondLevel, kaiBuysFood, settleHome } from './family';
import { canInvest, INVESTMENTS, investmentOffers, type InvestmentId } from './investments';
import { newAllyNotes } from './allies';
import { CAMPAIGN_FLAG, countsAtHearing } from './forecast';

/** Üldised tagajärjed, mis jõuavad sinuni õhtul (üks kord). Tekst: `flagNote.<lipp>`. */
export const FLAG_NOTES = ['mia_unustatud', 'mia_toodud', 'mia_ema', 'mia_pidu_kaisid', 'mia_pidu_puudus', 'mia_lumi_kaisid', 'mega_info', 'keeldus_loobumast', 'spioon_nahtud', 'ants_paastetud', 'ants_suri', 'kuusk_raakis', 'artikkel_ilmus', 'ohtune_vastuvott', 'avaldused_teatatud', 'apiblogi', 'keeldus_teist_korda', 'leida_jaab', 'leida_myys', 'kertu_toetatud', 'kiirretsept_teatatud', 'maie_palk', 'maie_lahkus', 'triin_kaitse', 'triin_appi', 'oie_paastetud', 'kart_keeldutud', 'kaust_korras', 'mihkel_abi', 'keeldus_kolmandat_korda', 'tugigrupp', 'maie_tagasi', 'maie_tunnistab', 'kone_valmis', 'artikkel_teine', 'kart_head_onne', 'noustatud_urve', 'noustatud_allan', 'noustatud_kalev', 'noustatud_mattias', 'noustatud_tiia', 'isadus_oige', 'isadus_voltsitud', 'ti_pimesi'] as const;

/**
 * Teated, mis samal õhtul oleksid võimatud: „kolm päeva suitsuta" nõustamise õhtul, asendusõde lahkumisavalduse päeval
 * või Maie tagasi enne, kui ta tööle tuli. Need tulevad järgmise tööpäeva õhtul.
 */
export const NEXT_DAY_NOTES: ReadonlySet<string> = new Set<(typeof FLAG_NOTES)[number]>(['maie_lahkus', 'maie_tagasi', 'noustatud_urve', 'noustatud_mattias', 'noustatud_tiia', 'isadus_oige', 'isadus_voltsitud']);

/** Märkmed, kus Kai on soe: nõrga sideme korral räägib neist teine tekst (`flagNote.<lipp>.kauge`). */
const DISTANT_NOTES = ['keeldus_loobumast', 'kone_valmis'] as const;
const isDistantNote = (flag: string): flag is (typeof DISTANT_NOTES)[number] => (DISTANT_NOTES as readonly string[]).includes(flag);

/** Märge, mille tekst sõltub veel ühest lipust: kes kohvri ära andis, sellel seda enam ei ole. */
function noteText(flag: (typeof FLAG_NOTES)[number], s: GameState): string {
  if (flag === 'isadus_oige' && s.flags.includes('isadus_kohver')) return t('flagNote.isadus_oige.kohver');
  return isDistantNote(flag) && bondLevel(s) < 2 ? t(`flagNote.${flag}.kauge`) : t(`flagNote.${flag}`);
}

type NoteFlag = (typeof FLAG_NOTES)[number];
/** Ikoon õhtusel kaardil: kelle või mille lugu see on. Nimekirjas olemata märge on patsiendi lugu. */
const NOTE_ICONS: Partial<Record<keyof typeof ICON, readonly NoteFlag[]>> = {
  home: ['mia_unustatud', 'mia_toodud', 'mia_ema', 'mia_pidu_kaisid', 'mia_pidu_puudus', 'mia_lumi_kaisid', 'keeldus_loobumast', 'keeldus_teist_korda', 'kone_valmis'],
  mega: ['spioon_nahtud', 'kuusk_raakis', 'avaldused_teatatud', 'apiblogi', 'leida_myys', 'kiirretsept_teatatud', 'kart_keeldutud', 'keeldus_kolmandat_korda', 'kart_head_onne'],
  press: ['artikkel_ilmus', 'kertu_toetatud', 'artikkel_teine'],
  evidence: ['mega_info', 'triin_kaitse', 'kaust_korras'],
  work: ['ohtune_vastuvott', 'leida_jaab', 'maie_palk', 'maie_lahkus', 'triin_appi', 'tugigrupp', 'maie_tagasi', 'maie_tunnistab'],
  mistake: ['ti_pimesi'],
};
const noteIcon = (flag: string): string => flag.includes('maiepraam') ? ICON.work : ICON[(Object.keys(NOTE_ICONS) as (keyof typeof ICON)[]).find((k) => (NOTE_ICONS[k] as readonly string[]).includes(flag)) ?? 'patient'];

/** Kõik õhtused märkmed: üldised + korduvate tegelaste lugudest. */
const NOTES: { flag: string; from?: number; text: (s: GameState) => string }[] = [...DILEMMA_NOTES, ...FLAG_NOTES.map((flag) => ({ flag, text: (s: GameState) => noteText(flag, s) })), ...ARCS.flatMap((a) => a.notes ?? []).map((n) => ({ flag: n.flag, text: () => n.text }))];

/** Uued õhtused märkmed (iga märge tuleb üks kord). Märgib need teatatuks. Kuupäevakõnede vihjed käivad siit samuti:
 * neil on tavaline patsiendi ikoon, sest kuupäeva peab mängija ise meeles pidama. */
export function takeEveningStories(s: GameState): LogLine[] {
  const out: LogLine[] = [];
  for (const { flag, from, text } of NOTES) {
    if (s.day < (from ?? 0) || !s.flags.includes(flag) || s.flags.includes(`teatatud:${flag}`)) continue;
    if (NEXT_DAY_NOTES.has(flag) && !s.flags.includes(`ootel:${flag}`)) {
      s.flags.push(`ootel:${flag}`);
      continue;
    }
    out.push({ icon: noteIcon(flag), text: text(s) });
    s.flags.push(`teatatud:${flag}`);
  }
  return [...out, ...dateCallNotes(s).map((text) => ({ icon: ICON.patient, text }))];
}

/** Samad märkmed ainult tekstina. */
export const takeEveningNotes = (s: GameState): string[] => takeEveningStories(s).map((x) => x.text);

/** Kuulamise jaoks korda seatud tõendite kaust (päev 25, vt rules/vote.ts). */
const FOLDER_FLAG = 'kaust_korras';

export interface Ledger {
  income: LedgerLine[];
  expenses: LedgerLine[];
}

export function ledger(s: GameState, r: DayResult, day: DayContent): Ledger {
  const expenses = dailyExpenses(s, r.agencyNurse);
  if (r.ownTests) expenses.splice(3, 0, { id: 'uuringud', label: t('ledger.ownTests'), amount: -r.ownTests });
  if (r.aiFees) expenses.splice(3, 0, { id: 'ti', label: t('ledger.aiFees'), amount: -r.aiFees });
  if (r.agencyFee) expenses.splice(expenses.findIndex((l) => l.id === 'ode') + 1, 0, { id: 'asendus', label: t('ledger.agencyDay'), amount: -r.agencyFee });
  const quality = isMonthEnd(day.date, nextDate(day)) ? { date: day.date, month: s.month } : undefined;
  return { income: dailyIncome(s, { serviceFees: r.serviceFees, fines: r.fines, extraPay: day.epidemicPay, quality }), expenses };
}

/** Järgmise tööpäeva kuupäev (`undefined` mängu viimasel päeval). */
const nextDate = (day: DayContent) => DAYS.find((d) => d.day === day.day + 1)?.date;

export function isPaid(l: LedgerLine, choice: EveningChoice): boolean {
  return !l.optional || (choice as unknown as Record<string, boolean>)[l.id] !== false;
}

/** Tänased vastupanu tegevused, mis mängijale pakkumisel on (lipp ja tõendite arv). */
export function availableActions(day: DayContent, s: GameState): ResistanceAction[] {
  // Lubatud asjad on nimekirjas esimesed.
  return [...promiseActions(s.day, s), ...(day.resistance ?? [])].filter((a) => (!a.ifFlag || s.flags.includes(a.ifFlag)) && s.evidence >= (a.minEvidence ?? 0));
}

/** Õhtune vaba aeg: kell neli lahkudes 4 tundi, iga hilinetud (alustatud) tund võtab ühe ära. Mõni minut üle nelja ei loe, nagu lubaduste juures. */
export const EVENING = {
  /** Vaba aeg, kui lahkud kell 16 või varem. */
  hours: 4,
  /** Vähemalt nii palju jääb alati. */
  minHours: 1,
  /** Õhtune vastuvõtt (teisipäeval ja neljapäeval kuni 20) võtab nii mitu tundi. */
  clinicHours: 2,
  /** Millal õhtune vastuvõtt lõpeb (mänguminutites, 0 = 08:00). */
  clinicEnd: 720,
  /** Kasutamata vaba aeg on puhkus: iga kahe tunni eest väheneb läbipõlemine ühe võrra. */
  restHoursPerPoint: 2,
};

export interface EveningHours {
  /** Kell mitu (mänguminutites, 0 = 08:00) arst töölt lahkus. Õhtuse vastuvõtu päeval pärast seda. */
  leftAt: number;
  /** Mitu tundi võttis hilinemine (nii, et 4 tundi miinus kõik read ongi `total`). */
  late: number;
  /** Mitu tundi võttis õhtune vastuvõtt. */
  clinic: number;
  total: number;
}

/** Kas täna on õhtune vastuvõtt (teisipäev või neljapäev, kui see on avatud). */
function clinicEvening(day: DayContent, s: GameState): boolean {
  return s.flags.includes('ohtune_vastuvott') && isClinicWeekday(day.date);
}

/** Mitu tundi on täna õhtul vaba aega. */
export function eveningHours(day: DayContent, s: GameState, r: DayResult): EveningHours {
  const deskAt = r.leftAt ?? DAY_LENGTH;
  const late = Math.ceil(Math.max(0, deskAt - DAY_LENGTH - PROMISE_GRACE) / 60);
  const clinic = clinicEvening(day, s) ? EVENING.clinicHours : 0;
  const total = Math.max(EVENING.minHours, EVENING.hours - late - clinic);
  const leftAt = clinic ? EVENING.clinicEnd + (late ? deskAt - DAY_LENGTH : 0) : deskAt;
  return { leftAt, late: Math.min(late, EVENING.hours - clinic - total), clinic, total };
}

/**
 * Mida kaart „Pärast tööd" valikute kohta ütleb: kõike ei jõua, kõik mahub, midagi ei mahu; valikuteta õhtul, et saab
 * investeerida või et midagi pole ette võtta. Lubatud asi (`promised`) on ise õhtu plaan.
 */
export type EveningPlan = 'some' | 'all' | 'tooShort' | 'invest' | 'promised' | 'none';
export function eveningPlan(actions: ResistanceAction[], total: number, canBuy: boolean, promised: boolean): EveningPlan {
  if (!actions.length) return promised ? 'promised' : canBuy ? 'invest' : 'none';
  if (actions.every((a) => a.hours > total)) return 'tooShort';
  return actions.reduce((sum, a) => sum + a.hours, 0) > total ? 'some' : 'all';
}

/** Mida tegevus näitajaga päriselt teeb: läbipõlemine ja auditirisk ei lange alla nulli. */
export function realEffect(s: GameState, key: 'evidence' | 'listSize' | 'burnout' | 'auditRisk', n: number): number {
  return key === 'burnout' || key === 'auditRisk' ? Math.max(n, -s[key]) : n;
}

/** Läbipõlemise vähenemine kasutamata tundidest. */
export const restFrom = (freeHours: number) => Math.floor(freeHours / EVENING.restHoursPerPoint);

export function actionsHours(actions: ResistanceAction[], chosen: ReadonlySet<string>): number {
  return actions.filter((a) => chosen.has(a.id)).reduce((sum, a) => sum + a.hours, 0);
}

/** Valitud tegevused, mis mahuvad vabasse aega (järjekorras; üle jääjad jäävad tegemata). */
export function fitActions(actions: ResistanceAction[], chosen: ReadonlySet<string>, hours: number): ResistanceAction[] {
  const out: ResistanceAction[] = [];
  let left = hours;
  for (const a of actions) {
    if (!chosen.has(a.id) || a.hours > left) continue;
    out.push(a);
    left -= a.hours;
  }
  return out;
}

export function actionsCost(actions: ResistanceAction[], chosen: ReadonlySet<string>): number {
  return actions.filter((a) => chosen.has(a.id)).reduce((sum, a) => sum + (a.cost ?? 0), 0);
}

/** Raha pärast õhtust arveldust. */
export function closingBalance(s: GameState, l: Ledger, choice: EveningChoice, actionCost: number): number {
  return s.money + l.income.reduce((sum, x) => sum + x.amount, 0) + l.expenses.filter((x) => isPaid(x, choice)).reduce((sum, x) => sum + x.amount, 0) - actionCost;
}

/** „Mine magama": raha, vastupanu tegevused, investeering ja pere. Tagastab öised teated. */
export function settleEvening(s: GameState, day: DayContent, r: DayResult, choice: EveningChoice, chosen: ReadonlySet<string>, invest?: InvestmentId): string[] {
  const { total, late } = eveningHours(day, s, r);
  const books = ledger(s, r, day);
  // Kai otsus toidu osta sõltub rahast enne arveldust (sama mis arvel).
  const fed = choice.toit || kaiBuysFood(s);
  // Ost peab mahtuma õhtusse ja säästudesse (stseen ei lase muud valida); ülejäänud aeg jääb tegevustele.
  // Ka valitud tegevused maksavad: mõlema jaoks peab raha jätkuma.
  const offers = availableActions(day, s);
  const spent = (list: ResistanceAction[]) => list.reduce((sum, a) => sum + (a.cost ?? 0), 0);
  const buys = (id: InvestmentId) =>
    investmentOffers(s).includes(id) && !canInvest(id, closingBalance(s, books, choice, spent(fitActions(offers, chosen, total - INVESTMENTS[id].hours))), total);
  const buy = invest && buys(invest) ? INVESTMENTS[invest] : undefined;
  const hours = total - (buy?.hours ?? 0);
  const done = fitActions(offers, chosen, hours);
  const ids = new Set(done.map((a) => a.id));
  s.money = closingBalance(s, books, choice, spent(done) + (buy?.price ?? 0));
  const toHearing = done.some((a) => countsAtHearing(a, s));
  for (const a of done) {
    applyEffects(s, a.effects);
    fulfilPromise(s, a.keeps);
  }
  if (toHearing && !s.flags.includes(CAMPAIGN_FLAG)) s.flags.push(CAMPAIGN_FLAG);
  if (done.some((a) => a.saturday)) applyEffects(s, { flag: SATURDAY_FLAG });
  const free = hours - actionsHours(done, ids);
  const notes: string[] = [];
  for (const { id, keeps, note, missed } of offers) {
    if (keeps && promisePending(s, keeps)) continue;
    if (ids.has(id)) notes.push(...(note ? [note] : []));
    else if (missed) {
      applyEffects(s, missed.effects);
      notes.push(missed.note);
    }
  }
  notes.push(...settlePromises(s, { at: 'night', free }), ...applyFamily(s, { ...choice, toit: fed }, r.agencyNurse));
  // Pere ees peetud sõna tuleb tagasi: kes läks laste peole, selle kausta paneb lähedane Kai ise kokku.
  if (offers.some((a) => a.effects.flag === FOLDER_FLAG) && !s.flags.includes(FOLDER_FLAG) && done.some((a) => a.keeps === 'mia_lumi') && bondLevel(s) === 3) {
    applyEffects(s, { flag: FOLDER_FLAG });
    notes.push(t('family.folder'));
  }
  notes.push(...newAllyNotes(s));
  notes.push(...settleHome(s, { late, free, together: done.some((a) => (a.effects.bond ?? 0) > 0), last: !nextDate(day) }));
  const poached = applyPoaching(s, day.poaching, r.unseen + r.left);
  if (poached) notes.push(poached);
  // Ost hakkab mõjuma homsest.
  if (buy) {
    s.investments = [...(s.investments ?? []), invest!];
    notes.push(t(`inv.${invest!}.night`));
  }
  // Lõpud kontrollitakse tänase õhtu seisu järgi, enne kui nädalavahetus või pühad läbipõlemist vähendavad.
  const ending = checkEnding(s);
  if (ending) {
    s.pendingEnding = ending;
    logDay(s, r);
    return notes;
  }
  // Kasutamata vaba aeg on puhkus (nagu nädalavahetus: alles pärast lõppude kontrolli).
  s.burnout = Math.max(0, s.burnout - restFrom(free));
  const next = nextDate(day);
  for (const note of [applyRest(s, day.date, next), applyNewMonth(s, day.date, next)]) if (note) notes.push(note);
  logDay(s, r);
  return notes;
}

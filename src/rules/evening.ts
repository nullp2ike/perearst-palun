// Õhtune arveldus ilma kasutajaliideseta. Õhtustseen (scenes/evening.ts) ja simulaator kasutavad mõlemad seda.
import { ARCS } from '../content/arcs';
import { DAYS } from '../content/days';
import type { DayContent, ResistanceAction } from '../content/types';
import { t } from '../i18n';
import { applyEffects, type GameState } from '../state/gameState';
import { applyFamily, applyNewMonth, isMonthEnd, applyPoaching, applyRest, checkEnding, dailyExpenses, dailyIncome, type EveningChoice, type LedgerLine } from './economy';
import type { DayResult } from './session';

/** Üldised tagajärjed, mis jõuavad sinuni õhtul (üks kord). Tekst: `flagNote.<lipp>`. */
export const FLAG_NOTES = ['mia_unustatud', 'mia_toodud', 'mia_ema', 'mia_pidu_kaisid', 'mia_pidu_puudus', 'mega_info', 'keeldus_loobumast', 'spioon_nahtud', 'ants_paastetud', 'ants_suri', 'kuusk_raakis', 'artikkel_ilmus', 'ohtune_vastuvott', 'avaldused_teatatud', 'apiblogi', 'keeldus_teist_korda', 'leida_jaab', 'leida_myys', 'kertu_toetatud', 'kiirretsept_teatatud', 'maie_palk', 'maie_lahkus', 'triin_kaitse', 'triin_appi', 'kiirabi_tanab', 'oie_paastetud', 'kart_keeldutud', 'kaust_korras', 'mihkel_abi', 'keeldus_kolmandat_korda', 'tugigrupp', 'maie_tagasi', 'maie_tunnistab', 'kone_valmis', 'artikkel_teine', 'kart_head_onne', 'noustatud_urve', 'noustatud_allan', 'noustatud_kalev', 'noustatud_mattias', 'noustatud_tiia', 'ti_pimesi'] as const;

/** Kõik õhtused märkmed: üldised + korduvate tegelaste lugudest. */
const NOTES = [...FLAG_NOTES.map((flag) => ({ flag, text: () => t(`flagNote.${flag}`) })), ...ARCS.flatMap((a) => a.notes ?? []).map((n) => ({ flag: n.flag, text: () => n.text }))];

/** Uued õhtused märkmed (iga märge tuleb üks kord). Märgib need teatatuks. */
export function takeEveningNotes(s: GameState): string[] {
  const out: string[] = [];
  for (const { flag, text } of NOTES) {
    if (s.flags.includes(flag) && !s.flags.includes(`teatatud:${flag}`)) {
      out.push(text());
      s.flags.push(`teatatud:${flag}`);
    }
  }
  return out;
}

export interface Ledger {
  income: LedgerLine[];
  expenses: LedgerLine[];
}

export function ledger(s: GameState, r: DayResult, day: DayContent): Ledger {
  const expenses = dailyExpenses(s);
  if (r.ownTests) expenses.splice(3, 0, { id: 'uuringud', label: t('ledger.ownTests'), amount: -r.ownTests });
  if (r.aiFees) expenses.splice(3, 0, { id: 'ti', label: t('ledger.aiFees'), amount: -r.aiFees });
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
  return (day.resistance ?? []).filter((a) => (!a.ifFlag || s.flags.includes(a.ifFlag)) && s.evidence >= (a.minEvidence ?? 0));
}

export function actionsCost(actions: ResistanceAction[], chosen: ReadonlySet<string>): number {
  return actions.filter((a) => chosen.has(a.id)).reduce((sum, a) => sum + (a.cost ?? 0), 0);
}

/** Raha pärast õhtust arveldust. */
export function closingBalance(s: GameState, l: Ledger, choice: EveningChoice, actionCost: number): number {
  return s.money + l.income.reduce((sum, x) => sum + x.amount, 0) + l.expenses.filter((x) => isPaid(x, choice)).reduce((sum, x) => sum + x.amount, 0) - actionCost;
}

/** „Mine magama": raha, vastupanu tegevused ja pere. Tagastab öised teated. */
export function settleEvening(s: GameState, day: DayContent, r: DayResult, choice: EveningChoice, chosen: ReadonlySet<string>): string[] {
  const actions = availableActions(day, s);
  s.money = closingBalance(s, ledger(s, r, day), choice, actionsCost(actions, chosen));
  for (const a of actions) if (chosen.has(a.id)) applyEffects(s, a.effects);
  const notes = applyFamily(s, choice);
  const poached = applyPoaching(s, day.poaching, r.unseen + r.left);
  if (poached) notes.push(poached);
  // Lõpud kontrollitakse tänase õhtu seisu järgi, enne kui nädalavahetus või pühad läbipõlemist vähendavad.
  const ending = checkEnding(s);
  if (ending) {
    s.pendingEnding = ending;
    return notes;
  }
  const next = nextDate(day);
  for (const note of [applyRest(s, day.date, next), applyNewMonth(s, day.date, next)]) if (note) notes.push(note);
  return notes;
}

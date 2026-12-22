// Investeeringud: õhtul saab säästude eest osta midagi praksisele. Igaühel on püsiv kasu ja püsiv hind
// (raha, aeg või tempo), kõige rohkem üks ost õhtus ja tagasi müüa ei saa. Tekstid: `inv.<id>.*` (src/i18n/*/ui.ts).
import type { GameState } from '../state/gameState';

export const INVESTMENT_IDS = ['aparaat', 'kohvinurk', 'raamatupidaja', 'ootesaal'] as const;
export type InvestmentId = (typeof INVESTMENT_IDS)[number];

export interface Investment {
  /** Mis õhtust saab osta. */
  from: number;
  price: number;
  /** Mitu tundi ostmise õhtust kulub (kohalevedu, värvimine, paigaldus). */
  hours: number;
  /** Iga päeva kulu (€). */
  upkeep?: number;
  /** Vahendite kasutamise aja kordaja. */
  tools?: number;
  /** Maie usalduse kasvu kordaja ja mitu minutit kohvipaus pikemaks läheb. */
  trustGain?: number;
  coffee?: number;
  /** Kui palju kõrgemast auditiriskist audiitor tuleb. */
  auditAt?: number;
  /** Mitu patsienti vähem MegaKliinik õhtus üle meelitab ja mitu minutit iga vastuvõtt pikemaks venib. */
  keep?: number;
  smallTalk?: number;
}

export const INVESTMENTS: Record<InvestmentId, Investment> = {
  aparaat: { from: 2, price: 60, hours: 1, upkeep: 1, tools: 0.5 },
  kohvinurk: { from: 2, price: 60, hours: 1, trustGain: 1.5, coffee: 5 },
  raamatupidaja: { from: 2, price: 40, hours: 1, upkeep: 2, auditAt: 15 },
  ootesaal: { from: 9, price: 110, hours: 3, keep: 6, smallTalk: 1 },
};

/** Viimane õhtu, mil ostmisel on veel mõtet (järgmine päev on kuulamine). */
export const LAST_INVEST_DAY = 28;

type Owner = { investments?: InvestmentId[] };
export const owned = (s: Owner): InvestmentId[] => (s.investments ?? []).filter((id) => id in INVESTMENTS);
export const owns = (s: Owner, id: InvestmentId): boolean => owned(s).includes(id);

/** Omatud investeeringute mõju kokku. */
export function sumOf(s: Owner, key: 'upkeep' | 'coffee' | 'auditAt' | 'keep' | 'smallTalk'): number {
  return owned(s).reduce((n, id) => n + (INVESTMENTS[id][key] ?? 0), 0);
}
export function productOf(s: Owner, key: 'tools' | 'trustGain'): number {
  return owned(s).reduce((n, id) => n * (INVESTMENTS[id][key] ?? 1), 1);
}

/** Mida õhtul näidatakse: kõik, mida veel ei ole, ka see, milleks raha ei jätku või mis avaneb hiljem. */
export function investmentList(s: Pick<GameState, 'day' | 'investments'>): InvestmentId[] {
  const first = Math.min(...INVESTMENT_IDS.map((id) => INVESTMENTS[id].from));
  return s.day < first || s.day > LAST_INVEST_DAY ? [] : INVESTMENT_IDS.filter((id) => !owns(s, id));
}

/** Kodu ostud (koer, madrats, koduabiline, soojuspump) on mängust eemaldatud: vana salvestus saab nende hinna tagasi. */
const REMOVED: Record<string, number> = { koer: 50, madrats: 80, koduabi: 20, soojuspump: 120 };
export function refundRemoved<T extends Pick<GameState, 'money' | 'investments'>>(s: T): T {
  const gone = (s.investments ?? []).filter((id) => (id as string) in REMOVED);
  return gone.length ? { ...s, money: s.money + gone.reduce((n, id) => n + REMOVED[id], 0), investments: owned(s) } : s;
}

/** Mida täna õhtul osta saab (raha ja aega vaatab õhtustseen). */
export function investmentOffers(s: Pick<GameState, 'day' | 'investments'>): InvestmentId[] {
  if (s.day > LAST_INVEST_DAY) return [];
  return INVESTMENT_IDS.filter((id) => INVESTMENTS[id].from <= s.day && !owns(s, id));
}

/** Kas ost mahub tänasesse õhtusse: raha ei tohi pärast arveldust miinusesse minna. */
export const canInvest = (id: InvestmentId, closing: number, hoursLeft: number): 'raha' | 'aeg' | undefined =>
  closing < INVESTMENTS[id].price ? 'raha' : INVESTMENTS[id].hours > hoursLeft ? 'aeg' : undefined;

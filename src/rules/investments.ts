// Investeeringud: õhtul saab säästude eest osta midagi praksisele või koju. Igaühel on püsiv kasu ja püsiv hind
// (raha, aeg või tempo), kõige rohkem üks ost õhtus ja tagasi müüa ei saa. Tekstid: `inv.<id>.*` (src/i18n/*/ui.ts).
import type { GameState } from '../state/gameState';

export const INVESTMENT_IDS = ['aparaat', 'kohvinurk', 'raamatupidaja', 'ootesaal', 'koer', 'madrats', 'koduabi', 'soojuspump'] as const;
export type InvestmentId = (typeof INVESTMENT_IDS)[number];

export interface Investment {
  place: 'praksis' | 'kodu';
  /** Mis õhtust saab osta. */
  from: number;
  price: number;
  /** Mitu tundi ostmise õhtust kulub (kohalevedu, värvimine, paigaldus). */
  hours: number;
  /** Iga päeva kulu (€). */
  upkeep?: number;
  /** Ühekordne läbipõlemine ostmise õhtul. */
  burnout?: number;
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
  /** Iga tööpäeva väsimuse muutus. */
  dailyBurnout?: number;
  /** Iga õhtu vaba aja muutus (h). */
  evening?: number;
  /** Mitu minutit pärast kella 8 tööpäev algab. */
  lateStart?: number;
  /** Kütte hind päevas (muidu 10 €). */
  heating?: number;
}

export const INVESTMENTS: Record<InvestmentId, Investment> = {
  aparaat: { place: 'praksis', from: 2, price: 90, hours: 1, upkeep: 2, tools: 0.5 },
  kohvinurk: { place: 'praksis', from: 3, price: 60, hours: 1, trustGain: 1.5, coffee: 5 },
  raamatupidaja: { place: 'praksis', from: 5, price: 40, hours: 1, upkeep: 3, auditAt: 15 },
  ootesaal: { place: 'praksis', from: 9, price: 110, hours: 3, keep: 6, smallTalk: 1 },
  koer: { place: 'kodu', from: 2, price: 50, hours: 1, upkeep: 3, dailyBurnout: -2, evening: -1 },
  madrats: { place: 'kodu', from: 3, price: 80, hours: 0, dailyBurnout: -1, lateStart: 10 },
  koduabi: { place: 'kodu', from: 4, price: 20, hours: 0, upkeep: 4, evening: 1 },
  soojuspump: { place: 'kodu', from: 5, price: 120, hours: 2, burnout: 4, heating: 2 },
};

/** Viimane õhtu, mil ostmisel on veel mõtet (järgmine päev on kuulamine). */
export const LAST_INVEST_DAY = 28;

type Owner = { investments?: InvestmentId[] };
export const owned = (s: Owner): InvestmentId[] => (s.investments ?? []).filter((id) => id in INVESTMENTS);
export const owns = (s: Owner, id: InvestmentId): boolean => owned(s).includes(id);

/** Omatud investeeringute mõju kokku. */
export function sumOf(s: Owner, key: 'upkeep' | 'coffee' | 'auditAt' | 'keep' | 'smallTalk' | 'dailyBurnout' | 'evening' | 'lateStart'): number {
  return owned(s).reduce((n, id) => n + (INVESTMENTS[id][key] ?? 0), 0);
}
export function productOf(s: Owner, key: 'tools' | 'trustGain'): number {
  return owned(s).reduce((n, id) => n * (INVESTMENTS[id][key] ?? 1), 1);
}
export const heatingPrice = (s: Owner, base: number): number => owned(s).reduce((n, id) => INVESTMENTS[id].heating ?? n, base);

/** Mida täna õhtul osta saab (raha ja aega vaatab õhtustseen). */
export function investmentOffers(s: Pick<GameState, 'day' | 'investments'>): InvestmentId[] {
  if (s.day > LAST_INVEST_DAY) return [];
  return INVESTMENT_IDS.filter((id) => INVESTMENTS[id].from <= s.day && !owns(s, id));
}

/** Kas ost mahub tänasesse õhtusse: raha ei tohi pärast arveldust miinusesse minna. */
export const canInvest = (id: InvestmentId, closing: number, hoursLeft: number): 'raha' | 'aeg' | undefined =>
  closing < INVESTMENTS[id].price ? 'raha' : INVESTMENTS[id].hours > hoursLeft ? 'aeg' : undefined;

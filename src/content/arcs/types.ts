import type { Look, PatientCase, PhoneCall } from '../types';

/** Korduva tegelase visiit: tavaline juhtum + päev, mil see järjekorda tuleb. */
export interface ArcVisit extends PatientCase {
  day: number;
  /** Koht päeva järjekorras (0 = esimene). Puudub → päeva lõppu. */
  slot?: number;
}

export interface ArcCall extends PhoneCall {
  day: number;
}

export interface FateOutcome {
  /** Kõik lipud peavad olema seatud. Esimene sobiv võidab. */
  when: string[];
  text: string;
  tone: 'good' | 'bad' | 'neutral';
}

/** Õhtune märge, mis kuvatakse üks kord, kui lipp on seatud. */
export interface ArcNote {
  flag: string;
  text: string;
}

/**
 * Üks korduv tegelane koos kogu oma looga: visiidid eri päevadel, kõned,
 * õhtused tagajärjed ja lõpu „Mis neist sai?" saatused.
 */
export interface Arc {
  id: string;
  who: string;
  look: Look;
  visits: ArcVisit[];
  calls?: ArcCall[];
  notes?: ArcNote[];
  fates: FateOutcome[];
}

/** Loob loo lipud kujul `<loo id>_<nimi>`. */
export function arcFlags<const T extends readonly string[]>(arc: string, names: T): { readonly [K in T[number]]: string } {
  return Object.fromEntries(names.map((n) => [n, `${arc}_${n}`])) as { [K in T[number]]: string };
}

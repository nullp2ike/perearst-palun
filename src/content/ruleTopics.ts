// Käsiraamatu filtrid: iga reegel kuulub ühte või mitmesse teemasse. Uus reegel vajab siin teemat
// (tests/ruleTopics.test.ts kontrollib). Võti on reegli tõlkevõti, nii et sildid töötavad igas keeles.
import { t, type TKey } from '../i18n';
import type { PatientCase, Stamp } from './types';
import { isSickNote } from './helpers';

export type RuleTopic = 'tvl' | 'rx' | 'dx' | 'sk' | 'kiir' | 'toend' | 'ennetus' | 'vaimne' | 'dok' | 'kord';

export const TOPIC_ORDER: RuleTopic[] = ['tvl', 'rx', 'dx', 'sk', 'kiir', 'toend', 'ennetus', 'vaimne', 'dok', 'kord'];

const R: Record<string, RuleTopic[]> = {
  'd1.rules.0': ['tvl'], 'd1.rules.1': ['tvl'], 'd1.rules.2': ['dok'], 'd1.rules.3': ['dok'],
  'd2.rules.1': ['rx'], 'd2.rules.2': ['rx'], 'd2.rules.3': ['dx'], 'd2.rules.4': ['tvl'], 'd2.rules.5': ['tvl'],
  'd3.rules.1': ['dx'], 'd3.rules.2': ['dx'], 'd3.rules.3': ['dx', 'tvl'],
  'd4.rules.1': ['sk'], 'd4.rules.2': ['sk'], 'd4.rules.3': ['sk'], 'd4.rules.4': ['sk', 'dok'], 'd4.rules.5': ['kord', 'tvl'],
  'd5.rules.1': ['kiir'], 'd5.rules.2': ['kiir'], 'd5.rules.3': ['rx', 'dx'], 'd5.rules.4': ['kiir'], 'd5.rules.5': ['tvl'],
  'd6.rules.1': ['kord'], 'd6.rules.2': ['kord'], 'd6.rules.3': ['dx', 'kord'], 'd6.rules.4': ['kord'], 'd6.rules.5': ['kord'], 'd6.rules.6': ['kord', 'kiir'],
  'd7.rules.1': ['toend'], 'd7.rules.2': ['toend'], 'd7.rules.3': ['toend'], 'd7.rules.4': ['dx', 'kiir'], 'd7.rules.5': ['ennetus', 'rx'], 'd7.rules.6': ['kord', 'tvl'],
  'd8.rules.1': ['rx', 'dok'], 'd8.rules.2': ['rx', 'dok'], 'd8.rules.3': ['kord', 'kiir'], 'd8.rules.4': ['kord'], 'd8.rules.5': ['sk', 'kiir'],
  'd9.rules.1': ['kiir'], 'd9.rules.2': ['kiir'],
  'd10.rules.1': ['dok'], 'd10.rules.2': ['dok'], 'd10.rules.3': ['ennetus'], 'd10.rules.4': ['sk', 'kiir'],
  'd11.rules.1': ['dok', 'sk'], 'd11.rules.2': ['dok'], 'd11.rules.3': ['dx', 'sk', 'kiir'], 'd11.rules.4': ['rx'],
  'd12.rules.1': ['ennetus'], 'd12.rules.2': ['ennetus'], 'd12.rules.3': ['ennetus'], 'd12.rules.4': ['ennetus'], 'd12.rules.5': ['rx', 'dx'], 'd12.rules.6': ['rx', 'dok'],
  'd13.rules.1': ['dok'], 'd13.rules.2': ['dok'], 'd13.rules.3': ['sk'], 'd13.rules.4': ['dok', 'kord'], 'd13.rules.5': ['sk', 'kiir'],
  'd14.rules.1': ['dx'],
  'd15.rules.1': ['toend'], 'd15.rules.2': ['kord'], 'd15.rules.3': ['rx', 'kiir'],
  'd16.rules.1': ['rx', 'dx'], 'd16.rules.2': ['dx', 'rx', 'kiir'], 'd16.rules.3': ['kord', 'kiir'], 'd16.rules.4': ['rx', 'sk'],
  'd17.rules.1': ['tvl'], 'd17.rules.2': ['tvl'], 'd17.rules.3': ['sk', 'rx'],
  'd18.rules.1': ['toend'], 'd18.rules.2': ['toend'], 'd18.rules.3': ['rx', 'dx'], 'd18.rules.4': ['sk', 'kiir'],
  'd19.rules.1': ['rx'], 'd19.rules.2': ['rx', 'sk'],
  'd20.rules.1': ['kord', 'kiir'], 'd20.rules.2': ['rx', 'dx', 'kiir'],
  'd21.rules.1': ['rx'], 'd21.rules.2': ['rx'], 'd21.rules.3': ['dx', 'rx'], 'd21.rules.4': ['rx', 'sk', 'kiir'],
  'd22.rules.1': ['kiir', 'dx'], 'd22.rules.2': ['rx', 'dx'], 'd22.rules.3': ['sk'],
  'd23.rules.1': ['sk', 'dx'], 'd23.rules.2': ['tvl'], 'd23.rules.3': ['sk', 'kiir'], 'd23.rules.4': ['rx'],
  'd24.rules.1': ['dok', 'kiir'], 'd24.rules.2': ['dok'],
  'd25.rules.1': ['ennetus'], 'd25.rules.2': ['dx', 'rx'], 'd25.rules.3': ['sk', 'rx'],
  'd26.rules.1': ['vaimne'], 'd26.rules.2': ['vaimne', 'kiir'], 'd26.rules.3': ['vaimne'], 'd26.rules.4': ['vaimne', 'sk'],
  'd27.rules.1': ['toend'], 'd27.rules.2': ['toend'], 'd27.rules.3': ['rx'],
  'd28.rules.1': ['rx'], 'd28.rules.2': ['rx'], 'd28.rules.3': ['rx'],
  'd29.rules.1': ['sk'], 'd29.rules.2': ['rx', 'kiir'],
  'd30.rules.1': ['kord'],
};

export const RULE_TOPIC_KEYS = Object.keys(R);

let byText: Map<string, RuleTopic[]> | null = null;

/** Reegli teemad (reegli teksti järgi, praeguses keeles). Tundmatu reegel: tühi loend. */
export function topicsOf(rule: string): RuleTopic[] {
  byText ??= new Map(Object.entries(R).map(([k, v]) => [t(k as TKey), v]));
  return byText.get(rule) ?? [];
}

export const topicLabel = (x: RuleTopic): string => t(`rb.topic.${x}` as TKey);

/**
 * Juhtumi teemad (õhtuse kokkuvõtte päriselu linkide jaoks): mida patsient taotles ja mis oli õige tempel.
 * Tühi loend, kui midagi ei klapi.
 */
export function caseTopics(c: PatientCase, stamp?: Stamp): RuleTopic[] {
  const out = new Set<RuleTopic>();
  const stamps = [...c.correct, ...(stamp ? [stamp] : [])];
  if (c.condition) out.add('vaimne');
  if (c.vaccine || c.hesitant) out.add('ennetus');
  for (const d of c.documents) {
    if (d.kind === 'retsept') out.add('rx');
    if (d.kind === 'saatekiri_soov') out.add('sk');
    if (isSickNote(d)) out.add('tvl');
  }
  if (stamps.some((x) => x === 'saatekiri' || x === 'ekonsult')) out.add('sk');
  if (c.diagnosis && out.size === 0) out.add('dx');
  if (stamps.includes('kiirabi')) out.add('kiir');
  // Tõendid, andmepäringud, nimistu muutused: üldine perearsti töökord ja digilugu.
  if (out.size === 0) out.add('dok').add('kord');
  return [...out];
}

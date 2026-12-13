import { t } from '../i18n';
import { HAIR, SKIN } from '../art/patient';
import type { Look } from './types';
import { HILDA } from './days/day02';

export interface FateOutcome {
  /** Kõik lipud peavad olema seatud. Esimene sobiv võidab. */
  when: string[];
  text: string;
  tone: 'good' | 'bad' | 'neutral';
}

export interface Fate {
  who: string;
  look: Look;
  outcomes: FateOutcome[];
}

/** „Mis neist sai?" — kuvatakse lõpus nende kohta, kellega kohtusid. */
export const FATES: Fate[] = [
  {
    who: 'Hilda Tamm',
    look: HILDA,
    outcomes: [
      { when: ['hilda_suri'], tone: 'bad', text: t('fates.hilda.0.text') },
      { when: ['hilda_paastetud'], tone: 'neutral', text: t('fates.hilda.1.text') },
      { when: ['hilda_suunatud', 'hilda_solvatud'], tone: 'neutral', text: t('fates.hilda.2.text') },
      { when: ['hilda_suunatud'], tone: 'good', text: t('fates.hilda.3.text') },
    ],
  },
  {
    who: 'Endel Mets',
    look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true },
    outcomes: [
      { when: ['endel_spiraal'], tone: 'bad', text: t('fates.endel.0.text') },
      { when: ['endel_ravile'], tone: 'good', text: t('fates.endel.1.text') },
      { when: ['endel_hylatud'], tone: 'bad', text: t('fates.endel.2.text') },
      { when: ['endel_teine_ei', 'endel_vastamisi'], tone: 'neutral', text: t('fates.endel.3.text') },
      { when: ['endel_teine_ei'], tone: 'neutral', text: t('fates.endel.4.text') },
      { when: ['endel_keelatud'], tone: 'neutral', text: t('fates.endel.5.text') },
    ],
  },
  {
    who: 'Jaanus Põder',
    look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d', hat: '#d9632b' },
    outcomes: [
      { when: ['jaanus_teine_leht', 'altkaemaks_angerjas'], tone: 'bad', text: t('fates.jaanus.0.text') },
      { when: ['jaanus_teine_leht'], tone: 'neutral', text: t('fates.jaanus.1.text') },
      { when: ['jaanus_aidatud'], tone: 'good', text: t('fates.jaanus.2.text') },
      { when: ['jaanus_b_ravitud'], tone: 'good', text: t('fates.jaanus.3.text') },
      { when: ['jaanus_keelatud'], tone: 'bad', text: t('fates.jaanus.4.text') },
    ],
  },
  {
    who: 'Kevin Raud',
    look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#c43b3b' },
    outcomes: [
      { when: ['kevin_leht2'], tone: 'bad', text: t('fates.kevin.0.text') },
      { when: ['kevin_umbusk'], tone: 'bad', text: t('fates.kevin.1.text') },
      { when: ['kevin_ravitud'], tone: 'good', text: t('fates.kevin.2.text') },
      { when: ['kevin_lopuks_ei'], tone: 'neutral', text: t('fates.kevin.3.text') },
      { when: ['kevin_keelatud'], tone: 'neutral', text: t('fates.kevin.4.text') },
      { when: ['kevin_leht'], tone: 'neutral', text: t('fates.kevin.5.text') },
    ],
  },
  {
    who: 'Ants Kägu',
    look: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#5b6e3a', beard: true, hat: '#3b4a2a' },
    outcomes: [
      { when: ['ants_kopsud_ravimata'], tone: 'bad', text: t('fates.ants.0.text') },
      { when: ['ants_kopsud_ravitud'], tone: 'neutral', text: t('fates.ants.1.text') },
      { when: ['ants_ravitud'], tone: 'good', text: t('fates.ants.2.text') },
      { when: ['ants_haige'], tone: 'bad', text: t('fates.ants.3.text') },
    ],
  },
  {
    who: 'Urmas Kivi',
    look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7a3b2e', beard: true },
    outcomes: [
      { when: ['urmas_suri'], tone: 'bad', text: t('fates.urmas.0.text') },
      { when: ['urmas_paastetud'], tone: 'good', text: t('fates.urmas.1.text') },
    ],
  },
  {
    who: 'Rene Sepp',
    look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#2e8b9a' },
    outcomes: [
      { when: ['rene_tagantjarele'], tone: 'bad', text: t('fates.rene.0.text') },
      { when: ['rene_keelatud', 'rene_tenerife'], tone: 'good', text: t('fates.rene.1.text') },
      { when: ['rene_keelatud'], tone: 'neutral', text: t('fates.rene.2.text') },
    ],
  },
  {
    who: 'Oliver Raudsepp',
    look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' },
    outcomes: [
      { when: ['oliver_leht'], tone: 'bad', text: t('fates.oliver.0.text') },
      { when: ['oliver_keelatud'], tone: 'good', text: t('fates.oliver.1.text') },
    ],
  },
];

export function resolveFates(flags: string[]): { fate: Fate; outcome: FateOutcome }[] {
  const out: { fate: Fate; outcome: FateOutcome }[] = [];
  for (const fate of FATES) {
    const outcome = fate.outcomes.find((o) => o.when.every((f) => flags.includes(f)));
    if (outcome) out.push({ fate, outcome });
  }
  return out;
}

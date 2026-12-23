import { HAIR, SKIN } from '../art/patient';
import { t } from '../i18n';
import { ARCS } from './arcs';
import { RESIDENT_LOOK } from '../art/inspector';
import { partnerLook } from './doctor';
import { TAUGHT_FLAG } from './resident';
import type { Arc, FateOutcome } from './arcs/types';

export type { FateOutcome } from './arcs/types';
export type Fate = Pick<Arc, 'id' | 'who' | 'look'> & { outcomes: FateOutcome[] };

/** „Mis neist sai?" — kuvatakse lõpus nende kohta, kellega kohtusid. */
export const FATES: Fate[] = [
  ...ARCS.map((a) => ({ id: a.id, who: a.who, look: a.look, outcomes: a.fates })),
  // Sinu enda laps: päeva 3 kõne lasteaiast.
  {
    id: 'mia',
    who: t('fate.mia.who'),
    look: { sex: 'N', age: 'laps', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#e88aa8' },
    outcomes: [
      // Kogu kuu: kuidas kodus lõpuks oli (rules/family.ts `HOME_FLAGS`). Tavalise sideme korral räägib üksik hetk.
      { when: ['kodu_hea', 'mia_lumi_kaisid'], text: t('fate.mia.lumi'), tone: 'good' },
      { when: ['kodu_hea'], text: t('fate.mia.hea'), tone: 'good' },
      { when: ['kodu_nork'], text: t('fate.mia.nork'), tone: 'bad' },
      { when: ['mia_pidu_kaisid'], text: t('fate.mia.pidu'), tone: 'good' },
      { when: ['mia_toodud'], text: t('fate.mia.toodud'), tone: 'good' },
      { when: ['mia_ema'], text: t('fate.mia.ema'), tone: 'neutral' },
      { when: ['mia_unustatud'], text: t('fate.mia.unustatud'), tone: 'bad' },
    ],
  },
  {
    id: 'kai',
    who: t('fate.kai.who'),
    look: partnerLook(0),
    outcomes: [
      { when: ['kodu_hea'], text: t('fate.kai.hea'), tone: 'good' },
      { when: ['kodu_tavaline'], text: t('fate.kai.tavaline'), tone: 'neutral' },
      { when: ['kodu_nork'], text: t('fate.kai.nork'), tone: 'bad' },
    ],
  },
  // Resident Ats: mida ta sinult päeval 11 õppis (content/resident.ts).
  {
    id: 'ats',
    who: t('fate.ats.who'),
    look: RESIDENT_LOOK,
    outcomes: [
      { when: [TAUGHT_FLAG.oppis], text: t('fate.ats.oppis'), tone: 'good' },
      { when: [TAUGHT_FLAG.pimesi], text: t('fate.ats.pimesi'), tone: 'bad' },
      { when: [TAUGHT_FLAG.poolik], text: t('fate.ats.poolik'), tone: 'neutral' },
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

import { HAIR, SKIN } from '../art/patient';
import { t } from '../i18n';
import { ARCS } from './arcs';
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
      { when: ['mia_pidu_kaisid'], text: t('fate.mia.pidu'), tone: 'good' },
      { when: ['mia_toodud'], text: t('fate.mia.toodud'), tone: 'good' },
      { when: ['mia_ema'], text: t('fate.mia.ema'), tone: 'neutral' },
      { when: ['mia_unustatud'], text: t('fate.mia.unustatud'), tone: 'bad' },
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

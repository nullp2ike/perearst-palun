import { ARCS } from './arcs';
import type { Arc, FateOutcome } from './arcs/types';

export type { FateOutcome } from './arcs/types';
export type Fate = Pick<Arc, 'who' | 'look'> & { outcomes: FateOutcome[] };

/** „Mis neist sai?" — kuvatakse lõpus nende kohta, kellega kohtusid. */
export const FATES: Fate[] = ARCS.map((a) => ({ who: a.who, look: a.look, outcomes: a.fates }));

export function resolveFates(flags: string[]): { fate: Fate; outcome: FateOutcome }[] {
  const out: { fate: Fate; outcome: FateOutcome }[] = [];
  for (const fate of FATES) {
    const outcome = fate.outcomes.find((o) => o.when.every((f) => flags.includes(f)));
    if (outcome) out.push({ fate, outcome });
  }
  return out;
}

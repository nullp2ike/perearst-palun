import type { GameState } from '../state/gameState';
import type { Claim } from '../content/hearing';
import { HearingSession, type Answer } from './hearing';
import { tallyVote, type VoteTally } from './vote';

/**
 * Jagab tunnistajad väidete vahel nii, et hääli tuleks kõige rohkem: iga tunnistaja räägib ühe korra, nii et
 * mitmele väitele sobiv tunnistaja läheb sinna, kus kaalul on rohkem. Tagastab väite id → tunnistaja id.
 */
function assignWitnesses(claims: Claim[], witnesses: string[]): Map<string, string> {
  let best = new Map<string, string>();
  let bestSum = 0;
  const plan = new Map<string, string>();
  const walk = (i: number, sum: number): void => {
    if (sum > bestSum) {
      bestSum = sum;
      best = new Map(plan);
    }
    if (i >= witnesses.length) return;
    for (const c of claims) {
      if (plan.has(c.id) || !c.witnesses.includes(witnesses[i])) continue;
      plan.set(c.id, witnesses[i]);
      walk(i + 1, sum + c.swing);
      plan.delete(c.id);
    }
    walk(i + 1, sum);
  };
  walk(0, 0);
  return best;
}

/**
 * Parim vastus praegusele väitele: õige tõend (seda saab kasutada korduvalt), muidu tunnistaja, kui teda pole
 * mõne hilisema väite juures rohkem vaja, muidu vaikus.
 */
export function bestAnswer(ses: HearingSession): Answer {
  const c = ses.current!;
  const hasEvidence = (x: Claim) => ses.evidence.find((e) => x.refutedBy.includes(e.id));
  const ev = hasEvidence(c);
  if (ev) return { kind: 'evidence', id: ev.id };
  const open = ses.claims.slice(ses.claims.indexOf(c)).filter((x) => !hasEvidence(x));
  const wit = assignWitnesses(open, ses.availableWitnesses().map((w) => w.id)).get(c.id);
  return wit ? { kind: 'witness', id: wit } : { kind: 'silent' };
}

/**
 * Hääletuse seis, kui kuulamine oleks täna ja arst vastaks igale väitele nii hästi, kui tal praegu on millega.
 * Päris kuulamisel saab ainult kaotada (vale tõend, kasutamata vastus), nii et see on ülempiir, mitte lubadus.
 */
export function forecastVote(s: GameState): VoteTally {
  // Koopia: pooleli kuulamise vastuseid ei loeta ja seisu ei muudeta.
  const now: GameState = { ...s, hearingAnswers: undefined };
  const ses = new HearingSession(now);
  for (let guard = 0; !ses.done && guard < 100; guard++) ses.present(bestAnswer(ses));
  return tallyVote(now, ses.result());
}

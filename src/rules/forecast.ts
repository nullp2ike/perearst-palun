import { t } from '../i18n';
import type { GameState } from '../state/gameState';
import type { Claim } from '../content/hearing';
import { claimsFor, HearingSession, type Answer } from './hearing';
import { tallyVote, VOTE, type VoteTally } from './vote';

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

export interface PollChange {
  reason: string;
  votes: number;
}

/** Hommikulehe häältelugeja. */
export interface Poll {
  /** Omandipiirangu säilitamise poolt. */
  against: number;
  for: number;
  need: number;
  seats: number;
  /** Muutus eelmise hommikuga võrreldes (esimesel päeval puudub). */
  delta?: number;
  /** Mis seisu muutis, suurim muutus ees. */
  why: PollChange[];
}

const byKey = (v: VoteTally): Record<string, number> => Object.fromEntries(v.lines.map((l) => [l.key, l.votes]));

/** Miks rida muutus: lehe sõnadega. Väited nimetatakse nende pealkirja järgi. */
function whyLine(s: GameState, key: string, d: number): string {
  const [kind, id] = key.split(':');
  const label = id ? (claimsFor(s).find((c) => c.id === id)?.label ?? '') : '';
  switch (kind) {
    case 'claim':
      return t(d > 0 ? 'poll.why.claim' : 'poll.why.claimLost', { label });
    case 'attack':
      // Vastamata rünnak võtab hääli; tunnistaja leidmisel või tingimuse kadumisel tulevad need tagasi.
      return d < 0 ? t('poll.why.attack', { label }) : label ? t('poll.why.attackAnswered', { label }) : t('poll.why.attackGone');
    case 'allies':
      return t(d > 0 ? 'poll.why.alliesUp' : 'poll.why.alliesDown');
    case 'list':
      return t(d > 0 ? 'poll.why.listUp' : 'poll.why.listDown');
    case 'audit':
      return t(d < 0 ? 'poll.why.auditUp' : 'poll.why.auditDown');
    case 'media':
      return t('vote.media');
    case 'media2':
      return t('vote.media2');
    case 'speech':
      return t('vote.speech');
    case 'folder':
      return t('vote.folder');
    default:
      return t('poll.why.other');
  }
}

/**
 * Tänase hommiku seis ja muutus eilsega võrreldes. Jätab seisu meelde (`s.poll`), et homme oleks, millega
 * võrrelda; sama hommiku uuesti avamine (lehe laadimine) näitab sama muutust.
 */
export function readPoll(s: GameState): Poll {
  const v = forecastVote(s);
  const now = byKey(v);
  if (s.poll?.day !== s.day) s.poll = { day: s.day, now, before: s.poll && s.poll.day < s.day ? s.poll.now : undefined };
  else s.poll.now = now;
  const before = s.poll.before;
  const why: PollChange[] = [];
  if (before) {
    for (const key of new Set([...Object.keys(before), ...Object.keys(now)])) {
      const d = (now[key] ?? 0) - (before[key] ?? 0);
      if (d) why.push({ reason: whyLine(s, key, d), votes: d });
    }
    why.sort((a, b) => Math.abs(b.votes) - Math.abs(a.votes));
  }
  const sum = (m: Record<string, number>) => Math.max(0, Math.min(VOTE.seats, Object.values(m).reduce((a, b) => a + b, 0)));
  return { against: v.against, for: v.for, need: VOTE.majority, seats: VOTE.seats, delta: before ? v.against - sum(before) : undefined, why };
}

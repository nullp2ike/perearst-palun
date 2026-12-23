// Lubaduste kontroll. Seis on lippudes: `lubadus:<id>` (antud), `…:tehtud` (kõnele vastatud või tegevus tehtud) ja
// lõpuks `…:peetud` või `…:murtud`. Iga lubadus lõpeb täpselt ühe õhtuse reaga.
import { findCase } from '../content/days';
import { isSickNote } from '../content/helpers';
import { FREE_PROMISES, promiseAction, promiseRule, PROMISE_IDS, type FreePromise, type PromiseId } from '../content/promises';
import type { ResistanceAction } from '../content/types';
import { t } from '../i18n';
import { applyEffects, type GameState } from '../state/gameState';

type Flags = Pick<GameState, 'flags'>;
const flag = (id: PromiseId) => `lubadus:${id}`;
const outcome = (id: PromiseId, kept: boolean) => `${flag(id)}:${kept ? 'peetud' : 'murtud'}`;

/** Nii mitu minutit pärast kokkulepitud aega loetakse veel õigeks ajaks. */
export const PROMISE_GRACE = 5;

export function makePromise(s: Flags, id: PromiseId | undefined): void {
  if (id && !s.flags.includes(flag(id))) s.flags.push(flag(id));
}

/** Lubadus on antud ja selle tulemus pole veel selgunud. */
export const promisePending = (s: Flags, id: PromiseId): boolean =>
  s.flags.includes(flag(id)) && !s.flags.includes(outcome(id, true)) && !s.flags.includes(outcome(id, false));

/** Lubatud asi sai tehtud (kõnele vastatud, õhtune tegevus valitud). */
export function fulfilPromise(s: Flags, id: PromiseId | undefined): void {
  if (id && promisePending(s, id) && !s.flags.includes(`${flag(id)}:tehtud`)) s.flags.push(`${flag(id)}:tehtud`);
}

/** Tänased õhtused tegevused, mis täidavad antud lubaduse. */
export const promiseActions = (day: number, s: Flags): ResistanceAction[] =>
  PROMISE_IDS.flatMap((id) => {
    const { action, by } = promiseRule(id);
    return action && promisePending(s, id) && day >= action.from && day <= by! ? [promiseAction(id)!] : [];
  });

/** Täna õhtuks antud lubadused, mille jaoks peab vähemalt tund vabaks jääma: kaart „Pärast tööd" tuletab neid meelde. */
export const freeHourPromises = (day: number, s: Flags): FreePromise[] =>
  FREE_PROMISES.filter((id) => promisePending(s, id) && day >= (promiseRule(id).by ?? 0));

/** `leftAt`: millal arst töölt läks; `unseen`: abita jäänud ägedad (päeva lõpus). `free`: kasutamata õhtutunnid (magama minnes). */
export type PromiseMoment = { at: 'closing'; leftAt: number; unseen: number } | { at: 'night'; free: number };

const NIGHT = ['evidence', 'free', 'action'];

function kept(s: GameState, id: PromiseId, m: PromiseMoment): boolean {
  const { check } = promiseRule(id);
  switch (check.kind) {
    case 'leftBy': return m.at === 'closing' && m.leftAt <= check.minute + PROMISE_GRACE;
    case 'acute': return m.at === 'closing' && !m.unseen;
    case 'sickNotes': return !s.history.some((h) => {
      const c = h.day >= check.from && h.stamp === 'kinnita' && !h.correct ? findCase(h.caseId) : undefined;
      return !!c && !c.correct.includes('kinnita') && c.documents.some(isSickNote);
    });
    case 'evidence': return s.evidence > 0;
    case 'free': return m.at === 'night' && m.free >= 1;
    case 'call':
    case 'action': return s.flags.includes(`${flag(id)}:tehtud`);
  }
}

/** Kontrollib lubadusi, mille tähtaeg on käes, rakendab tagajärjed ja tagastab õhtused read. */
export function settlePromises(s: GameState, m: PromiseMoment): string[] {
  const out: string[] = [];
  for (const id of PROMISE_IDS) {
    const { by, check, ...rule } = promiseRule(id);
    if (!promisePending(s, id) || NIGHT.includes(check.kind) !== (m.at === 'night')) continue;
    const ok = kept(s, id, m);
    // Õhtune tegevus täidab lubaduse kohe, kui see on tehtud; muud ootavad tähtpäeva.
    if (s.day < (by ?? 0) && !(ok && check.kind === 'action')) continue;
    applyEffects(s, ok ? rule.kept : rule.broken);
    s.flags.push(outcome(id, ok));
    out.push(t(ok ? 'promise.kept' : 'promise.broken', { text: t(`promise.${id}.${ok ? 'peetud' : 'murtud'}`) }));
  }
  return out;
}

import { alliesOf, winningSteps } from '../rules/allies';
import { ARCS } from '../content/arcs';
import { DAYS } from '../content/days';
import { CLAIMS } from '../content/hearing';
import { EVIDENCE, WITNESSES } from '../content/hearing/evidence';
import { DOCTOR_IDS, perksOf } from '../rules/doctors';
import { claimsFor, heldEvidence } from '../rules/hearing';
import { tallyVote } from '../rules/vote';
import { FLAG_NOTES } from '../rules/evening';
import { simulate, STRATEGIES } from '../sim/simulate';
import type { GameState } from '../state/gameState';
import type { DebugStart } from './types';

/** Testija vaikimisi mängustiil: kõik õigesti, kogub tõendeid ja teeb õhtuseid tegevusi (jõuab kuulamiseni). */
export const DEFAULT_STRATEGY = 'perfect, activist (evidence + evening actions)';

export const strategyNames = (): string[] => STRATEGIES.map((s) => s.name);

/** Kõik lipud, mida sisu seab või loeb (testija lipuvälja soovitused). */
export function knownFlags(): string[] {
  const out = new Set<string>(FLAG_NOTES);
  const KEYS = new Set(['flag', 'ifFlag', 'ifNotFlag', 'orFlag', 'steps', 'from']);
  const seen = new WeakSet<object>();
  const walk = (v: unknown, key = ''): void => {
    if (typeof v === 'string') {
      if (KEYS.has(key)) out.add(v);
      return;
    }
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (Array.isArray(v)) {
      v.forEach((x) => walk(x, key === 'when' ? 'flag' : key));
      return;
    }
    for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk([DAYS, ARCS, CLAIMS, EVIDENCE, WITNESSES]);
  return [...out].filter((f) => /^[a-z0-9_:õäöü-]+$/i.test(f)).sort();
}

/**
 * Testija seis: mängustiil mängib päevad 1…N−1 läbi (nagu `?paev=N`), siis kirjutatakse üle valitud näitajad ja lipud.
 * `ended`: simulatsioon jõudis enne alguspäeva lõpuni (testija näeb seda märkusena; seis jätkub sellest hoolimata).
 */
export function buildDebugState(o: DebugStart): { state: GameState; ended?: { day: number; ending: string } } {
  const st = STRATEGIES.find((x) => x.name === o.strategy) ?? STRATEGIES.find((x) => x.name === DEFAULT_STRATEGY)!;
  const day = Math.max(1, Math.min(DAYS.length, Math.round(o.day) || 1));
  const days = o.mode === 'hearing' ? DAYS.length : day - 1;
  const run = simulate(st, o.seed || 1, { days, doctor: DOCTOR_IDS.find((id) => id === o.doctor) });
  const s = o.mode === 'hearing' ? run.hearingState : run.state;
  const ended = run.ending !== 'jatkub' && run.days.length < days ? { day: run.days.length, ending: run.ending } : undefined;
  // Testija tahab mängida edasi: simulatsiooni lõpp ei lõpeta testimängu.
  delete s.pendingEnding;
  delete s.shownEnding;
  if (o.mode !== 'hearing') {
    delete s.hearingEnding;
    delete s.hearingAnswers;
  }
  s.day = o.mode === 'hearing' ? DAYS.length : day;
  for (const [k, v] of Object.entries(o.set)) if (typeof v === 'number' && Number.isFinite(v)) (s as unknown as Record<string, number>)[k] = v;
  s.flags = [...new Set([...s.flags.filter((f) => !o.removeFlags.includes(f)), ...o.addFlags])];
  if (o.audit) s.auditRisk = Math.max(s.auditRisk, perksOf(s).auditAt);
  return { state: s, ended };
}

/** Mis selle valikuga tuleb: kas simulatsioon jõudis enne alguspäeva lõpuni, ja kuulamisel tõendid, tunnistajad, väited ja algseis. */
export interface DebugPreview {
  ended?: { day: number; ending: string };
  hearing?: { evidence: number; witnesses: number; claims: number; votes: number };
}

export function previewDebug(o: DebugStart): DebugPreview {
  const { state: s, ended } = buildDebugState(o);
  if (o.mode !== 'hearing') return { ended };
  const votes = tallyVote(s, { outcomes: [], wrong: 0 }).against;
  return { ended, hearing: { evidence: heldEvidence(s).length, witnesses: alliesOf(s).length, claims: claimsFor(s).length, votes } };
}

/**
 * Eelseade „Kõik tõendid ja tunnistajad": vaikimisi mängustiil kuulamiseni ja lipud tõenditele ning tunnistajatele, mida
 * see ise ei kogu (mõni tuleb loo teisest harust, mida ükski mäng korraga ei näe).
 */
export function allEvidencePreset(): DebugStart {
  const base: DebugStart = { kind: 'debug', mode: 'hearing', day: DAYS.length, strategy: DEFAULT_STRATEGY, seed: 1, audit: false, save: false, set: {}, addFlags: [], removeFlags: [] };
  const s = buildDebugState(base).state;
  const have = new Set(s.flags);
  const addFlags = [...EVIDENCE.map((e) => e.from), ...WITNESSES.flatMap(winningSteps)].filter((f) => !have.has(f));
  const removeFlags = s.flags.filter((f) => f === 'leida_myys' || /^lubadus:(leida_\w+|triin_abi):murtud$/.test(f));
  return { ...base, addFlags: [...new Set(addFlags)], removeFlags };
}

/** Puhas vorm: päev 1, vaikimisi mängustiil, seeme 1, muutusteta. */
export const DEBUG_DEFAULTS: DebugStart = { kind: 'debug', mode: 'day', day: 1, strategy: DEFAULT_STRATEGY, seed: 1, audit: false, save: false, set: {}, addFlags: [], removeFlags: [] };

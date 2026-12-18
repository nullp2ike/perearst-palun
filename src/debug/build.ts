import { ARCS } from '../content/arcs';
import { DAYS } from '../content/days';
import { CLAIMS } from '../content/hearing';
import { EVIDENCE, WITNESSES } from '../content/hearing/evidence';
import { AUDIT } from '../rules/audit';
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
  const KEYS = new Set(['flag', 'ifFlag', 'ifNotFlag', 'orFlag', 'unless', 'from']);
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
  const run = simulate(st, o.seed || 1, { days });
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
  if (o.audit) s.auditRisk = Math.max(s.auditRisk, AUDIT.threshold);
  return { state: s, ended };
}

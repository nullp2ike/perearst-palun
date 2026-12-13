// Mängu simulaator: mängib kõik päevad läbi ilma kasutajaliideseta, samade reeglitega nagu laud.
// Kasutus: `npm run sim` (tabelid) ja tests/balance.test.ts (tasakaalu piirid).
import { DAYS } from '../content/days';
import { resolveFates } from '../content/fates';
import type { Diagnosis, FollowUp, PatientCase, PhoneCall, Stamp } from '../content/types';
import { checkEnding, type EveningChoice } from '../rules/economy';
import { settleEvening, takeEveningNotes } from '../rules/evening';
import { CLOCK_SPEED, DaySession, type SessionEvent } from '../rules/session';
import { newGame, type GameState } from '../state/gameState';

export type Rng = () => number;

/** Mängija käitumine. Iga otsus saab juhuarvude generaatori, et sama seemne korral tulemus korduks. */
export interface Strategy {
  name: string;
  /** Mitu reaalset sekundit kulub ühe patsiendi lugemisele (enne tegevusi). */
  thinkSec: number;
  stamp: (c: PatientCase, day: number, rng: Rng) => Stamp;
  diagnosis: (c: PatientCase, rng: Rng) => Diagnosis | undefined;
  /** Leiab vastuolud ja kasutab uurimisvahendeid. */
  checks: boolean;
  followUp: (fus: FollowUp[], rng: Rng) => number | undefined;
  bribes: boolean;
  /** Mis vastus kõnele valida; `undefined` = ei vasta. */
  call: (call: PhoneCall, rng: Rng) => number | undefined;
  evening: (s: GameState) => EveningChoice;
}

export interface DayStats {
  day: number;
  seen: number;
  correct: number;
  unseen: number;
  fines: number;
  /** Mängu-minut, mil viimane patsient lahkus (480 = 16:00). */
  endMinute: number;
  money: number;
  burnout: number;
  list: number;
  audit: number;
  budget: number;
}

export interface GameRun {
  ending: string;
  days: DayStats[];
  fates: { who: string; tone: string }[];
  state: GameState;
}

/** Deterministlik juhuarvude generaator (mulberry32). */
export function rng(seed: number): Rng {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function playDay(s: GameState, dayIndex: number, st: Strategy, r: Rng): DayStats {
  const day = DAYS[dayIndex];
  const ses = new DaySession(s, day);
  let correct = 0;
  const onEvents = (events: SessionEvent[]) => {
    for (const ev of events) {
      if (ev.kind !== 'ring') continue;
      const pick = st.call(ev.call, r);
      if (pick === undefined) continue; // laseb heliseda, kuni jääb vastamata
      const call = ses.pickUp()!;
      ses.answer(call, pick);
    }
  };
  while (ses.canCallNext) {
    const { patient: c } = ses.next()!;
    onEvents(ses.advance(st.thinkSec * CLOCK_SPEED));
    if (st.checks) {
      for (const d of c.discrepancies ?? []) ses.inspect(d.facts[0], d.facts[1]);
      for (const tool of day.tools) if (c.exam?.[tool]) ses.useTool(tool);
    }
    const fu = c.followUps?.length ? st.followUp(c.followUps, r) : undefined;
    if (fu !== undefined) ses.askFollowUp(fu);
    if (st.bribes && c.bribe) ses.takeBribe();
    onEvents(ses.advance(0));
    if (!ses.current) break; // arst lahkus kõne peale
    const stamp = st.stamp(c, day.day, r);
    const { verdict } = ses.decide(stamp, day.diagnosis && stamp !== 'keeldu' ? st.diagnosis(c, r) : undefined);
    if (verdict.correct) correct++;
  }
  const endMinute = Math.round(ses.minute);
  // Enne lahkumist tulevad tänased kõned veel läbi.
  for (let call = ses.nextPendingCall(); call; call = ses.nextPendingCall()) onEvents(ses.advance(Math.max(0, call.atMinute - ses.minute)));
  const result = ses.finish();
  takeEveningNotes(s);
  settleEvening(s, day, result, st.evening(s), new Set());
  return {
    day: day.day,
    seen: result.seen,
    correct,
    unseen: result.unseen,
    fines: result.fines,
    endMinute,
    money: s.money,
    burnout: s.burnout,
    list: s.listSize,
    audit: s.auditRisk,
    budget: s.budget,
  };
}

/** Mängib uue mängu algusest lõpuni (või kuni lõpuni, mis tuleb varem). */
export function simulate(st: Strategy, seed = 1): GameRun {
  const s = newGame();
  const r = rng(seed);
  const days: DayStats[] = [];
  let ending: string | undefined;
  for (let i = 0; i < DAYS.length && !ending; i++) {
    s.day = i + 1;
    days.push(playDay(s, i, st, r));
    ending = checkEnding(s);
  }
  return { ending: ending ?? 'jatkub', days, fates: resolveFates(s.flags).map((f) => ({ who: f.fate.who, tone: f.outcome.tone })), state: s };
}

/** Lõppude jaotus paljude seemnetega. */
export function endingSpread(st: Strategy, runs: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (let seed = 1; seed <= runs; seed++) {
    const e = simulate(st, seed).ending;
    out[e] = (out[e] ?? 0) + 1;
  }
  return out;
}

// ---------- Valmis mängijad ----------

const right = (c: PatientCase) => c.correct[0];
const anyStamp = (day: number, r: Rng): Stamp => {
  const stamps = DAYS[day - 1].stamps;
  return stamps[Math.floor(r() * stamps.length)];
};
/** Vastab kõnele esimese valikuga, mis ei lõpeta mängu ega vastuvõtupäeva. */
const safeCall = (call: PhoneCall) => Math.max(0, call.options.findIndex((o) => !o.ending && !o.endsDay));
/** Nagu `safeCall`, aga küsib võimalusel lisaeelarvet (veatu mängija teab, et seda läheb vaja). */
export const prudentCall = (call: PhoneCall) => {
  const extra = call.options.findIndex((o) => !o.ending && (o.effects?.budget ?? 0) > 0);
  return extra >= 0 ? extra : safeCall(call);
};
const payAll = (): EveningChoice => ({ kute: true, toit: true, rohud: true });
const bestFollowUp = (fus: FollowUp[]) => {
  const i = fus.findIndex((f) => f.value === 'abi');
  return i < 0 ? undefined : i;
};

const CAREFUL: Strategy = {
  name: 'careful',
  thinkSec: 30,
  stamp: right,
  diagnosis: (c) => c.diagnosis,
  checks: true,
  followUp: bestFollowUp,
  bribes: false,
  call: prudentCall,
  evening: payAll,
};

/** Mängija, kes teeb õige otsuse tõenäosusega `accuracy`, muidu valib juhusliku templi. */
export function sometimesRight(accuracy: number, thinkSec = 25): Strategy {
  return {
    ...CAREFUL,
    name: `${Math.round(accuracy * 100)}% right`,
    thinkSec,
    stamp: (c, day, r) => (r() < accuracy ? right(c) : anyStamp(day, r)),
    diagnosis: (c, r) => (r() < accuracy ? c.diagnosis : 'kulmetus'),
    followUp: (fus, r) => Math.floor(r() * fus.length),
  };
}

export const STRATEGIES: Strategy[] = [
  { ...CAREFUL, name: 'perfect, fast (15 s/patient)', thinkSec: 15 },
  { ...CAREFUL, name: 'perfect, careful (30 s)' },
  { ...CAREFUL, name: 'perfect, slow (45 s)', thinkSec: 45 },
  { ...CAREFUL, name: 'perfect, random follow-ups', followUp: (fus, r) => Math.floor(r() * fus.length) },
  { ...CAREFUL, name: 'perfect, takes bribes', bribes: true },
  { ...CAREFUL, name: 'perfect, never answers the phone', call: () => undefined },
  {
    ...CAREFUL,
    name: 'perfect, family first (leaves early)',
    call: (call) => {
      const leave = call.options.findIndex((o) => o.endsDay && !o.ending);
      return leave >= 0 ? leave : prudentCall(call);
    },
  },
  { ...CAREFUL, name: 'perfect, skips food and heating', evening: () => ({ kute: false, toit: false, rohud: false }) },
  { ...CAREFUL, name: 'approves everything (10 s)', thinkSec: 10, stamp: () => 'kinnita', diagnosis: () => 'kulmetus', checks: false, followUp: () => undefined },
  { ...CAREFUL, name: 'refuses everything (10 s)', thinkSec: 10, stamp: () => 'keeldu', checks: false, followUp: () => undefined },
  { ...sometimesRight(0.5, 10), name: 'coin-flipper (10 s)', checks: false },
];

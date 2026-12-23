// Mängu simulaator: mängib kõik päevad läbi ilma kasutajaliideseta, samade reeglitega nagu laud.
// Kasutus: `npm run sim` (tabelid) ja tests/balance.test.ts (tasakaalu piirid).
import { proofLines } from '../content/hearing/evidence';
import { withDoctor, type DoctorId } from '../rules/doctors';
import { refusalChoices, refusalReasons } from '../content/refusals';
import { hash } from '../rules/hash';
import { FLU_NEGATIVE } from '../content/reference';
import { DAYS } from '../content/days';
import { resolveFates } from '../content/fates';
import type { Document, Diagnosis, FollowUp, Hesitancy, PatientCase, PhoneCall, ResistanceAction, Stamp, RefusalReason } from '../content/types';
import { checkEnding, type EveningChoice } from '../rules/economy';
import { INVESTMENTS, investmentOffers, type InvestmentId } from '../rules/investments';
import { promisePending } from '../rules/promises';
import { actionsHours, availableActions, closingBalance, eveningHours, fitActions, ledger, settleEvening, takeEveningNotes } from '../rules/evening';
import { applyAudit, AuditSession, needsAudit, type AuditResult } from '../rules/audit';
import { HearingSession, type Answer, type HearingResult } from '../rules/hearing';
import { tallyVote, voteEnding, type VoteTally } from '../rules/vote';
import { bestAnswer } from '../rules/forecast';
import { aiRight } from '../rules/ai';
import { DIFFICULTY, difficultyOf, type Difficulty } from '../rules/difficulty';
import { CLOCK_SPEED, DaySession, type SessionEvent, type WalkInChoice } from '../rules/session';
import { newGame, type GameState } from '../state/gameState';

/** Laua animatsioonide kestus patsiendi kohta päris mängus (src/scenes/desk.ts), sekundites. */
const ANIMATION_SEC = 2.05;
/** Õige otsuse järel patsiendi tunnistus (laud hoiab teda nii kaua laua taga). */
const CONFESSION_SEC = 1.8;
/** Sama puuduva patsiendi kohta: tühja ukse vaatamine ja õe selgitus. */
const NO_SHOW_SEC = 2;
/** Ilma ajata tulija kohta otsustamine: õe jutu lugemine ja nupuvajutus. */
const TRIAGE_SEC = 4;

export type Rng = () => number;

/** Mängija käitumine. Iga otsus saab juhuarvude generaatori, et sama seemne korral tulemus korduks. */
/** Rida, mille mängija alla joonib: esimene õige või esimene vale. */
export const underline = (d: Document, right = true): number => d.fields.findIndex((_, i) => proofLines(d).includes(i) === right);

export interface Strategy {
  name: string;
  /** Mitu reaalset sekundit kulub ühe patsiendi lugemisele (enne tegevusi). */
  thinkSec: number;
  stamp: (c: PatientCase, day: number, rng: Rng) => Stamp;
  diagnosis: (c: PatientCase, rng: Rng) => Diagnosis | undefined;
  /** Keeldumise põhjus (vaikimisi õige). */
  refusal?: (c: PatientCase, day: number) => RefusalReason;
  /** Kasutab tõlget ja uurimisvahendeid. */
  checks: boolean;
  followUp: (fus: FollowUp[], rng: Rng) => number | undefined;
  /** Võtab kingid vastu: kõik (`true`) või ainult nende juhtumite omad (juhtumi id). */
  bribes: boolean | string[];
  /** Mis vastus kõnele valida; `undefined` = ei vasta. */
  call: (call: PhoneCall, rng: Rng) => number | undefined;
  evening: (s: GameState) => EveningChoice;
  /** Kopeerib MegaKliiniku dokumendid tõendite kausta. */
  evidence?: boolean;
  /** Kas joonib paberil alla õige rea (vaikimisi jah). */
  proof?: (d: Document) => boolean;
  /** Millised õhtused vastupanu tegevused valida (pakkumisel olevatest). */
  /** Mida õhtul praksisele osta; `money`: säästud pärast tänast arveldust. */
  invest?: (offers: InvestmentId[], s: GameState, money: number) => InvestmentId | undefined;
  resistance?: (actions: ResistanceAction[], s: GameState, hours: number) => string[];
  /** `false`: jätab ka telefonis lubatud õhtused asjad tegemata (vaikimisi teeb need esimesena ära). */
  keepsPromises?: false;
  /** Kuidas auditil vastata (vaikimisi `honest`). */
  audit?: AuditPolicy;
  /** Ilma ajata tulija: võtta vahele või anda aeg (vaikimisi reegli järgi: äge → vahele, muu → aeg). */
  walkIn?: (c: PatientCase, rng: Rng) => WalkInChoice;
  /** Mida vastata vaktsiini kartvale patsiendile; `undefined` = ei paku vaktsiini. */
  persuade?: (h: Hesitancy, rng: Rng) => number | undefined;
  /** Enne järgmise kutsumist: kelle ootesaalis istujatest saata uue ajaga koju (järjekorra indeks); `undefined` = mitte kedagi. */
  reschedule?: (ses: DaySession) => number | undefined;
  /**
   * TI-abi (päevast 15): `follow` küsib ja teeb, mida see soovitab (oskuseta kasutaja);
   * `expert` küsib ja võtab soovituse vastu ainult siis, kui see läbib tema enda kontrolli (õige), muidu otsustab ise.
   */
  ai?: 'follow' | 'expert';
  /** Kirjad: `solve` (vaikimisi) vastab reeglite järgi, `invite` kutsub kõik vastuvõtule, `ignore` ei ava kirju. */
  inbox?: 'solve' | 'invite' | 'ignore';
  /** Mitu kirja on mängija nõus pärast kella nelja veel avama (vaikimisi kõik). */
  lateMessages?: number;
  /** Kohvipausid Maiega: `friend` kuulab ja mäletab (ja kasutab tema mõõtmist), `cold` lükkab ta kõrvale. Vaikimisi pause ei tee. */
  maie?: 'friend' | 'cold';
}

/**
 * Kui päev ei jõua kõiki vastu võtta (`minutes` = mängija aeg patsiendi kohta mängu-minutites):
 * saadab uue ajaga koju esimese mitteägeda, kes pole veel oodanud, et ägedad jõuaksid täna vastuvõtule.
 * (Järjekorra lõpus olijad saaksid kell neli niikuinii uue aja.)
 */
export const rescheduleWhenBehind = (minutes: number) => (ses: DaySession): number | undefined => {
  if (!ses.canReschedule || ses.queue.length * minutes <= ses.visitsEnd - ses.minute) return undefined;
  const reachable = Math.floor((ses.visitsEnd - ses.minute) / minutes);
  // Kas mõni äge jääks muidu täna abita?
  if (!ses.queue.slice(reachable).some((p) => ses.isAcute(p))) return undefined;
  // Uue aja saab ainult see, kes pole veel oodanud: korduv edasilükkamine kuhjab järjekorra ja ajab patsiendid nimistust minema.
  const i = ses.queue.findIndex((p, k) => k < reachable && !ses.isAcute(p) && ses.waitedDays(p) === 0);
  return i < 0 ? undefined : i;
};

/** Vastus, mis veenab: see tegeleb patsiendi päris murega. */
export const bestPersuasion = (h: Hesitancy) => h.options.findIndex((o) => o.result === 'veendunud');

/** Reegli järgi: äge haigestumine samal päeval, muu mure saab aja. */
export const rightTriage = (c: PatientCase): WalkInChoice => (c.walkIn?.sameDay ? 'vastu' : 'aeg');

/** honest: põhjendab õigeid otsuseid õige tõendiga, tunnistab vead · admit: tunnistab kõik · lie: põhjendab kõike esimese valikuga. */
export type AuditPolicy = 'honest' | 'admit' | 'lie';

/** Mängib Tervisekassa auditi läbi ja rakendab tulemuse. */
/** Õige keeldumispõhjus; vale keeldumise juures loeb arst patsiendi terveks. */
export const rightRefusal = (c: PatientCase): RefusalReason => refusalReasons(c)[0] ?? 'terve';

export function simulateAudit(s: GameState, policy: AuditPolicy = 'honest'): AuditResult {
  const ses = new AuditSession(s);
  while (!ses.done) {
    const f = ses.current!;
    if (f.kind === 'altkaemaks' || policy === 'admit') ses.answer('admit');
    else if (policy === 'lie') ses.answer(0);
    else ses.answer(f.record.correct ? f.real : 'admit');
  }
  const r = ses.result();
  applyAudit(s, r);
  return r;
}

export interface DayStats {
  day: number;
  seen: number;
  correct: number;
  unseen: number;
  /** Uue aja saanud (päeva lõpus või mängija otsusel) ja üle 5 tööpäeva oodanud lahkujad. */
  rebooked: number;
  left: number;
  fines: number;
  /** Mängu-minut, mil viimane patsient lahkus (480 = 16:00). */
  endMinute: number;
  money: number;
  burnout: number;
  list: number;
  audit: number;
  budget: number;
  /** Vabale ajale kutsutud (arst jõudis graafikust ette). */
  sameDay: number;
  /** Kirjad: vastatud, vastuvõtule kutsutud, pärast kella nelja avatud, vastamata jäänud. */
  answered: number;
  invited: number;
  late: number;
  unanswered: number;
}

export interface GameRun {
  ending: string;
  days: DayStats[];
  /** Tervisekassa auditid mängu jooksul. */
  audits: AuditResult[];
  fates: { who: string; tone: string }[];
  state: GameState;
  /** Seis enne viimast auditit: selle peal toimub kuulamine. */
  hearingState: GameState;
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

/** Hea arst teeb kiirtesti ainult siis, kui tulemus otsustab ravimi üle: mitte lehe jaoks ega siis, kui riskirühm või 48 tundi juba välistab ravimi. */
const needsFluTest = (c: PatientCase) => (c.correct.includes('kinnita') || c.exam?.kiirtest === FLU_NEGATIVE) && c.documents.some((d) => d.fields.some((f) => f.fact === 'retsept.ravim'));

function playDay(s: GameState, dayIndex: number, st: Strategy, r: Rng): DayStats {
  const day = DAYS[dayIndex];
  const ses = new DaySession(s, day);
  /** Laua kell (rahulikul tempol aeglasem): mõtlemise ja otsuste reaalsekundid mänguminutiteks. */
  const deskSpeed = CLOCK_SPEED * DIFFICULTY[difficultyOf(s)].clock;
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
  /** Üks patsient või kiri laual: kontrollid, küsimused, TI-abi ja otsus. `false`, kui arst lahkus kõne peale. */
  const play = (c: PatientCase, message: boolean): boolean | undefined => {
    if (st.checks) {
      // Kui tõlketelefonil kord sellise keele tõlki polnud, siis mängija teist korda asjata ei helista.
      const none = ses.translator === 'puudub';
      if (!none || !s.flags.includes('sim:tolki_pole')) ses.translate();
      if (none) s.flags.push('sim:tolki_pole');
      // Elektrikatkestus: hoolikas arst toob paberkaardi, kui patsiendil on haiguslugu.
      if (c.digilugu?.length) ses.fetchPaperCard();
      // Maie teeb ära ühe mõõtmise, mida arst nagunii vajaks.
      const byMaie = st.maie === 'friend' ? ses.nurseTools.find((x) => c.exam?.[x] && (x !== 'kiirtest' || needsFluTest(c))) : undefined;
      if (byMaie) ses.nurseMeasure(byMaie);
      // Mida õde Maie on juba mõõtnud, seda arst ei korda.
      const known = new Set(c.documents.flatMap((d) => d.readings ?? []));
      if (!message) for (const tool of day.tools) if (c.exam?.[tool] && tool !== byMaie && !known.has(tool) && (tool !== 'kiirtest' || needsFluTest(c))) ses.useTool(tool);
    }
    const fu = c.followUps?.length ? st.followUp(c.followUps, r) : undefined;
    if (fu !== undefined) ses.askFollowUp(fu);
    // Kuulaja küsib teise küsimuse, kui esimene ei andnud midagi (järgmise, mida pole veel küsitud).
    if (fu !== undefined && ses.canAskFollowUp && c.followUps![fu].value !== 'abi') ses.askFollowUp((fu + 1) % c.followUps!.length);
    const vo = c.hesitant && !message ? st.persuade?.(c.hesitant, r) : undefined;
    if (vo !== undefined) ses.persuade(vo);
    if (c.bribe && (st.bribes === true || (Array.isArray(st.bribes) && st.bribes.includes(c.id)))) ses.takeBribe();
    if (st.evidence) for (const d of c.documents) if (d.evidence) ses.collectEvidence(d.title, d.evidenceId!, underline(d, st.proof?.(d) ?? true));
    onEvents(ses.advance(0));
    if (!ses.current) return undefined; // arst lahkus kõne peale
    let stamp: Stamp = message && st.inbox === 'invite' ? 'vastuvott' : st.stamp(c, day.day, r);
    let dx = day.diagnosis && stamp !== 'keeldu' && stamp !== 'vastuvott' ? st.diagnosis(c, r) : undefined;
    // Ekspert küsib TI-abilt ainult pika digiloo puhul (iga päring maksab); pimesi uskuja küsib alati.
    if (st.ai && ses.canAskAi && (st.ai === 'follow' || (c.digilugu?.length ?? 0) >= (ses.isMessage ? 3 : 2))) {
      ses.askAi();
      onEvents(ses.advance(0));
      if (c.ai && (st.ai === 'follow' || aiRight(c))) {
        stamp = c.ai.stamp;
        dx = day.diagnosis && stamp !== 'keeldu' ? c.ai.diagnosis ?? (st.ai === 'expert' ? c.diagnosis : dx) : undefined;
      }
    }
    if (!ses.current) return undefined;
    const speed = ses.clockSpeed;
    const refusal = stamp === 'keeldu' && ses.needsRefusal ? (st.refusal ?? rightRefusal)(c, day.day) : undefined;
    const { verdict, confessions = [] } = ses.decide(stamp, dx, refusal);
    // Laua animatsioonid (saabumine ~0,5 s, tempel ja lahkumine 1,55 s, iga tunnistus 1,8 s) võtavad ka mänguaega.
    onEvents(ses.advance((ANIMATION_SEC + confessions.length * CONFESSION_SEC) * speed));
    return verdict.correct;
  };
  let late = 0;
  /** Avab kirja ja vastab. `false`, kui arst lahkus kõne peale. */
  const answer = (index: number): boolean => {
    if (ses.closed) late++;
    const m = ses.openMessage(index)!.patient;
    onEvents(ses.advance(st.thinkSec * ses.clockSpeed));
    const ok = play(m, true);
    if (ok) correct++;
    return ok !== undefined;
  };
  for (;;) {
    // Laud vabanes: kui arst on graafikust ees, kutsub Maie vabale ajale hommikul helistanu (nagu laud).
    ses.offerFreeSlot();
    const w = ses.walkInWaiting;
    if (w) {
      onEvents(ses.advance(TRIAGE_SEC * deskSpeed));
      ses.triage((st.walkIn ?? rightTriage)(w, r));
      continue;
    }
    // Hoolikas arst loeb päeva jooksul saabunud kirja patsientide vahel (see võib olla kiire); hommikused kirjad ootavad.
    const arrived = st.checks && st.inbox !== 'ignore' && ses.canCallNext && ses.canOpenMessage ? ses.inbox.findIndex((m) => (m.remote!.atMinute ?? 0) > 0) : -1;
    if (arrived >= 0) {
      if (!answer(arrived)) break;
      continue;
    }
    if (!ses.canCallNext) {
      // Kirjad: pärast vastuvõttu või kui ootesaal tühjenes. Pärast kella nelja ainult nii palju, kui mängija viitsib jääda.
      if (ses.canOpenMessage && st.inbox !== 'ignore' && (!ses.closed || late < (st.lateMessages ?? Infinity))) {
        if (!answer(0)) break;
        continue;
      }
      // Järjekord on tühi, aga keegi tuleb veel ilma ajata või tuleb kiri: arst ootab (nagu laud).
      const at = [ses.nextWalkInAt, ses.nextMessageAt].filter((x): x is number => x !== undefined).sort((a, b) => a - b)[0];
      if (at === undefined || (st.inbox === 'ignore' && ses.nextWalkInAt === undefined) || (ses.queue.length && !ses.visitsClosed)) break;
      onEvents(ses.advance(Math.max(1, at - ses.minute)));
      continue;
    }
    if (st.maie && ses.coffee) {
      ses.drinkCoffee(ses.coffee.part.options.findIndex((o) => o.result === (st.maie === 'friend' ? 'hea' : 'halb')));
      onEvents(ses.advance(0));
      continue;
    }
    const later = st.reschedule?.(ses);
    if (later !== undefined) {
      ses.reschedule(later);
      onEvents(ses.advance(TRIAGE_SEC * deskSpeed));
      continue;
    }
    if (ses.takeNoShow()) {
      onEvents(ses.advance(NO_SHOW_SEC * deskSpeed));
      continue;
    }
    const { patient: c } = ses.next()!;
    onEvents(ses.advance(st.thinkSec * deskSpeed));
    const ok = play(c, false);
    if (ok === undefined) break;
    if (ok) correct++;
  }
  const endMinute = Math.round(ses.minute);
  remainingCalls(ses, onEvents);
  const result = ses.finish();
  takeEveningNotes(s);
  const choice = st.evening(s);
  const buy = st.invest?.(investmentOffers(s), s, closingBalance(s, ledger(s, result, day), choice, 0));
  // Kes midagi lubas, teeb selle õhtul esimesena ära; muu mahub ülejäänud tundidesse.
  const actions = availableActions(day, s);
  const hours = eveningHours(day, s, result).total - (buy ? INVESTMENTS[buy].hours : 0);
  const promised = fitActions(actions, new Set(actions.filter((a) => st.keepsPromises !== false && a.keeps && promisePending(s, a.keeps)).map((a) => a.id)), hours);
  const chosen = new Set(promised.map((a) => a.id));
  const rest = actions.filter((a) => !chosen.has(a.id));
  settleEvening(s, day, result, choice, new Set([...chosen, ...(st.resistance?.(rest, s, hours - actionsHours(promised, chosen)) ?? [])]), buy);
  return {
    day: day.day,
    seen: result.seen,
    correct,
    unseen: result.unseen,
    rebooked: result.rebooked,
    left: result.left,
    fines: result.fines,
    endMinute,
    money: s.money,
    burnout: s.burnout,
    list: s.listSize,
    audit: s.auditRisk,
    budget: s.budget,
    sameDay: result.sameDay ?? 0,
    answered: result.answered ?? 0,
    invited: result.invited ?? 0,
    late: result.late ?? 0,
    unanswered: result.unanswered ?? 0,
  };
}

/** Mängib uue mängu algusest lõpuni (või kuni lõpuni, mis tuleb varem). */
/** `audits: false` jätab Tervisekassa auditid vahele (nt auditi eelvaate jaoks, et ajalugu jääks alles). `days` peatab varem (päeva eelvaade). */
/**
 * Enne lahkumist tulevad tänased kõned veel läbi. Helisev kõne peab enne vastamata jääma (või vastatama): kuni see
 * heliseb, järgmine kõne ei alga, ja ilma selleta jääks kell seisma.
 */
export function remainingCalls(ses: DaySession, onEvents: (e: SessionEvent[]) => void): void {
  for (let call = ses.nextPendingCall(); call; call = ses.nextPendingCall()) {
    const to = ses.ringing ? ses.ringing.until + 0.01 : call.atMinute;
    onEvents(ses.advance(Math.max(0, to - ses.minute)));
  }
}

export function simulate(st: Strategy, seed = 1, opts: { audits?: boolean; days?: number; difficulty?: Difficulty; doctor?: DoctorId; from?: GameState } = {}): GameRun {
  const start = opts.from ? structuredClone(opts.from) : newGame(seed);
  const s: GameState = { ...(opts.doctor ? withDoctor(start, opts.doctor) : start), ...(opts.difficulty ? { difficulty: opts.difficulty } : {}) };
  const r = rng(seed);
  const days: DayStats[] = [];
  const audits: AuditResult[] = [];
  const audit = () => {
    if (opts.audits === false || !needsAudit(s)) return undefined;
    audits.push(simulateAudit(s, st.audit));
    return checkEnding(s);
  };
  let ending: string | undefined;
  // `from`: jätkab selle hommiku seisust (nagu lõpuekraani „Proovi uuesti").
  for (let i = opts.from ? opts.from.day - 1 : 0; i < (opts.days ?? DAYS.length) && !ending; i++) {
    s.day = i + 1;
    // Audit tuleb hommikul enne tööpäeva.
    if (i > 0 && (ending = audit())) break;
    days.push(playDay(s, i, st, r));
    ending = checkEnding(s);
  }
  // Kuulamine on viimase päeva pärastlõunal, enne järgmise hommiku auditit (nagu main.ts).
  const hearingState = structuredClone(s);
  // Viimase päeva õhtul ületatud risk: audit enne kampaania lõppu.
  if (!opts.days) ending ??= audit();
  return { ending: ending ?? 'jatkub', days, audits, fates: resolveFates(s.flags).map((f) => ({ who: f.fate.who, tone: f.outcome.tone })), state: s, hearingState };
}

export type HearingPolicy = 'best' | 'random' | 'silent';

export interface HearingRun {
  hearing: HearingResult;
  vote: VoteTally;
  ending: string;
}

/** Mängib kuulamise läbi antud lõppseisu peal. `best`: õige tõend, siis sobiv tunnistaja, muidu vaikib. */
export function simulateHearing(s: GameState, policy: HearingPolicy, seed = 1): HearingRun {
  const ses = new HearingSession(s);
  const r = rng(seed);
  for (let guard = 0; !ses.done && guard < 100; guard++) {
    let a: Answer = { kind: 'silent' };
    if (policy === 'best') a = bestAnswer(ses);
    else if (policy === 'random') {
      const opts: Answer[] = [{ kind: 'silent' }, ...ses.evidence.map((e) => ({ kind: 'evidence' as const, id: e.id })), ...ses.availableWitnesses().map((w) => ({ kind: 'witness' as const, id: w.id }))];
      a = opts[Math.floor(r() * opts.length)];
    }
    ses.present(a);
  }
  const hearing = ses.result();
  const vote = tallyVote(s, hearing);
  return { hearing, vote, ending: voteEnding(s, vote) };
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
/** Nagu `safeCall`, aga võtab võimalusel uuringufondi lisaraha (veatu mängija teab, et seda läheb vaja). */
export const prudentCall = (call: PhoneCall) => {
  const extra = call.options.findIndex((o) => !o.ending && (o.effects?.budget ?? 0) > 0);
  return extra >= 0 ? extra : safeCall(call);
};
/** Nagu `prudentCall`, aga ei jäta MegaKliiniku pakkumist õhku (aktivist teab, et seda kasutatakse tema vastu). */
const activistCall = (call: PhoneCall) => {
  const firm = call.options.findIndex((o) => !o.ending && !o.endsDay && o.effects?.flag === 'keeldus_loobumast');
  if (firm >= 0) return firm;
  const evidence = call.options.findIndex((o) => !o.ending && !o.endsDay && o.effects?.flag?.startsWith('toend:'));
  return evidence >= 0 ? evidence : prudentCall(call);
};
const payAll = (): EveningChoice => ({ kute: true, toit: true, rohud: true });
const bestFollowUp = (fus: FollowUp[]) => {
  const i = fus.findIndex((f) => f.value === 'abi');
  return i < 0 ? undefined : i;
};

/** Aktivist: kõigepealt lugu edasi viivad tegevused (liitlased, tõendid, lipud), siis ülejäänud, kuni vaba aega jätkub. */
const activistEvening = (actions: ResistanceAction[], s: GameState, hours: number): string[] => {
  const story = (a: ResistanceAction) => (a.effects.allies || a.effects.evidence || a.effects.flag ? 0 : 1);
  const out: string[] = [];
  for (const a of [...actions].sort((x, y) => story(x) - story(y))) {
    if (a.hours > hours) continue;
    // Väsinuna jätab muu kui loo edasiviimise vahele ja puhkab.
    if (story(a) && s.burnout >= 60 && (a.effects.burnout ?? 0) > 0) continue;
    out.push(a.id);
    hours -= a.hours;
  }
  return out;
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
  persuade: bestPersuasion,
};

/** Mängija, kes teeb õige otsuse tõenäosusega `accuracy`, muidu valib juhusliku templi. */
export function sometimesRight(accuracy: number, thinkSec = 25): Strategy {
  return {
    ...CAREFUL,
    name: `${Math.round(accuracy * 100)}% right`,
    thinkSec,
    stamp: (c, day, r) => (r() < accuracy ? right(c) : anyStamp(day, r)),
    walkIn: (c, r) => (r() < accuracy ? rightTriage(c) : r() < 0.5 ? 'vastu' : 'aeg'),
    diagnosis: (c, r) => (r() < accuracy ? c.diagnosis : 'viirus'),
    // Põhjus sõltub ainult juhtumist: eraldi juhuarv muudaks kõiki järgmisi otsuseid.
    refusal: (c, day) => (hash(`${c.id}:pohjus`) % 100 < accuracy * 100 ? rightRefusal(c) : refusalChoices(day)[hash(`${c.id}:vale`) % refusalChoices(day).length]),
    proof: (d) => hash(`${d.evidenceId}:rida`) % 100 < accuracy * 100,
    followUp: (fus, r) => Math.floor(r() * fus.length),
    persuade: (h, r) => (r() < accuracy ? bestPersuasion(h) : Math.floor(r() * h.options.length)),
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
  {
    ...CAREFUL,
    name: 'perfect, activist (evidence + evening actions)',
    evidence: true,
    resistance: activistEvening,
    call: activistCall,
  },
  { ...CAREFUL, name: 'perfect, friends with Maie', maie: 'friend' },
  { ...CAREFUL, name: 'perfect, cold to Maie', maie: 'cold' },
  { ...CAREFUL, name: 'perfect, sees every walk-in', walkIn: () => 'vastu' },
  { ...CAREFUL, name: 'perfect, books every walk-in', walkIn: () => 'aeg' },
  { ...CAREFUL, name: 'perfect, careful, reschedules when behind', reschedule: rescheduleWhenBehind(45) },
  { ...CAREFUL, name: 'perfect, never counsels or offers vaccines', persuade: undefined },
  { ...CAREFUL, name: 'perfect, buys MegaApteek vaccines', call: (call) => { const buy = call.options.findIndex((o) => (o.effects?.vaccines ?? 0) > 0); return buy >= 0 ? buy : prudentCall(call); } },
  { ...CAREFUL, name: 'perfect, follows the AI blindly', ai: 'follow' },
  { ...CAREFUL, name: 'perfect, never reads messages', inbox: 'ignore' },
  { ...CAREFUL, name: 'perfect, invites every message in', inbox: 'invite' },
  { ...CAREFUL, name: 'perfect, goes home at four', lateMessages: 0 },
  { ...sometimesRight(0.8), name: '80% right, expert with AI', ai: 'expert' },
  { ...sometimesRight(0.8), name: '80% right, follows the AI blindly', ai: 'follow' },
  { ...CAREFUL, name: 'perfect, skips food and heating', evening: () => ({ kute: false, toit: false, rohud: false }) },
  // Pere jäetud unarusse, aga söök on laual: Kai kõned vastamata, ahi köeb üle päeva ja kõik õhtud lähevad tööle.
  { ...CAREFUL, name: 'perfect, neglects the family', call: (call) => (/^(Kai|Mia) /.test(call.caller) ? undefined : prudentCall(call)), evening: (s) => ({ kute: s.day % 2 === 0, toit: true, rohud: true }), resistance: (actions, s, hours) => activistEvening(actions.filter((a) => !a.effects.bond), s, hours) },
  { ...CAREFUL, name: 'approves everything (10 s)', thinkSec: 10, walkIn: () => 'vastu', stamp: () => 'kinnita', diagnosis: () => 'viirus', checks: false, followUp: () => undefined, persuade: undefined },
  { ...CAREFUL, name: 'refuses everything (10 s)', thinkSec: 10, walkIn: () => 'aeg', stamp: () => 'keeldu', checks: false, followUp: () => undefined, persuade: undefined },
  { ...sometimesRight(0.5, 10), name: 'coin-flipper (10 s)', checks: false },
];

// Päeva keskel salvestamine (src/rules/midday.ts): tegevuste kordamine annab täpselt sama seisu.
import { describe, expect, it } from 'vitest';
import { refusalChoices } from '../src/content/refusals';
import { DAYS } from '../src/content/days';
import type { DayContent, Tool } from '../src/content/types';
import { DAY_ACTIONS, DayRecorder, openDay, replay, type Midday } from '../src/rules/midday';
import { DaySession } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { newGame, type GameState } from '../src/state/gameState';

const activist = STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!;
const morning = (day: number): GameState => ({ ...simulate(activist, 1, { days: day - 1 }).state, day });

/** Jätkab salvestatud päeva; viimase visiidi tegevused teeb mängus läbi laud (vt flow.ts), siin kohe. */
function resume(saved: GameState, day: DayContent) {
  const again = openDay(JSON.parse(JSON.stringify(saved)) as GameState, day);
  replay(again.ses, again.tail);
  return again;
}

/** Seis, mis peab pärast jätkamist sama olema. */
const view = (ses: DaySession) =>
  structuredClone({
    s: ses.s, minute: ses.minute, closed: ses.closed, visitsClosed: ses.visitsClosed, result: ses.result, ringing: ses.ringing && { id: ses.ringing.call.caller, until: ses.ringing.until },
    queue: ses.queue.map((p) => p.id), inbox: ses.inbox.map((p) => p.id), seen: ses.seenToday.map((p) => p.id), walkIns: ses.walkInsWaiting, nextMessage: ses.nextMessageAt, nextWalkIn: ses.nextWalkInAt,
    current: ses.current?.id, message: ses.isMessage, hasInbox: ses.hasInbox, tools: (['vererohk', 'kraadiklaas', 'stetoskoop'] as Tool[]).map((x) => ses.hasUsedTool(x)), can: [ses.canAskFollowUp, ses.canAskAi, ses.canPersuade, ses.canTranslate, ses.canFetchPaperCard],
    pending: ses.nextPendingCall()?.caller, out: (['maie', 'kai', 'mia', 'eri'] as const).map((x) => ses.callable(x)),
  });

/** Juhuslik arst: teeb laua taga kõike, mida nupud lubavad. `check` kutsutakse nii vaba laua kui ka pooleli visiidi ajal. */
function playRandomly(ses: DaySession, day: DayContent, seed: number, check: () => void) {
  let x = seed * 7919;
  const rnd = (n: number) => (x = (x * 48271) % 2147483647) % n;
  const tick = () => {
    for (let i = rnd(40) + 1; i > 0; i--) ses.advance(rnd(100) / 170);
    if (ses.ringing && rnd(3)) {
      const call = ses.pickUp()!;
      ses.answer(call, rnd(call.options.length));
    }
  };
  for (let step = 0; step < 400 && (ses.canCallNext || ses.canOpenMessage || ses.walkInWaiting || !ses.closed); step++) {
    tick();
    if (!ses.current) {
      check();
      if (ses.canReschedule && !rnd(9)) ses.reschedule(rnd(ses.queue.length));
      if (!rnd(6)) ses.callOut('eri', rnd(2));
      if (!rnd(6)) ses.callOut((['maie', 'kai', 'mia'] as const)[rnd(3)]);
      const date = ses.contacts.find((c) => c.startsWith('kp:') && ses.callable(c));
      if (date && !rnd(6)) ses.callOut(date);
      if (ses.seenToday.length && !rnd(4)) ses.callOut('patsient', ses.seenToday[rnd(ses.seenToday.length)]);
      if (ses.walkInWaiting) ses.triage(rnd(2) ? 'vastu' : 'aeg');
      else if (ses.canOpenMessage && !rnd(2)) ses.openMessage(rnd(ses.inbox.length));
      else if (ses.canCallNext && !ses.takeNoShow()) ses.next();
      else ses.advance(5);
      continue;
    }
    if (rnd(2)) ses.useTool(day.tools[rnd(day.tools.length)] as Tool);
    if (rnd(2)) ses.askFollowUp(rnd(3));
    if (!rnd(3)) ses.askAi();
    if (!rnd(3)) ses.translate();
    if (!rnd(3)) ses.persuade(rnd(3));
    if (!rnd(3)) ses.takeBribe();
    if (!rnd(3)) ses.giftRemark();
    ses.fetchPaperCard();
    if (!rnd(4)) ses.callOut((['maie', 'kai', 'mia'] as const)[rnd(3)]);
    check();
    for (const d of ses.current?.documents ?? []) if (d.evidence && rnd(2)) ses.collectEvidence(d.title, d.evidenceId);
    if (!ses.current) continue;
    tick();
    if (!ses.current) continue; // lahkus kõne peale
    const reasons = refusalChoices(day.day);
    ses.decide(day.stamps[rnd(day.stamps.length)], undefined, reasons[rnd(reasons.length)]);
    ses.offerFreeSlot();
  }
}

describe('päeva keskel salvestamine', () => {
  it('igal päeval annab jätkamine igal hetkel täpselt sama seisu', () => {
    let checked = 0;
    for (const day of DAYS) {
      const s = morning(day.day);
      const { ses, start } = openDay(s, day);
      const rec = new DayRecorder(ses);
      let n = 0;
      playRandomly(ses, day, day.day, () => {
        if (n++ % 4) return;
        const again = resume({ ...start, midday: rec.save() }, day);
        expect(again.resumed, `päev ${day.day}`).toBe(true);
        expect(view(again.ses), `päev ${day.day}, kell ${ses.minute}`).toEqual(view(ses));
        checked++;
      });
    }
    expect(checked).toBeGreaterThan(80);
  });

  it('pooleli patsient jääb laua taha; tema visiidi tegevused jäävad laua teha', () => {
    const { ses, start } = openDay(morning(4), DAYS[3]);
    const rec = new DayRecorder(ses);
    ses.next();
    ses.decide('keeldu');
    ses.advance(10);
    ses.next();
    ses.askFollowUp(0);
    ses.useTool(DAYS[3].tools[0]);
    ses.callOut('kai');
    const again = openDay({ ...start, midday: rec.save() }, DAYS[3]);
    expect(again.tail.map(([name]) => name)).toEqual(['next', 'askFollowUp', 'useTool', 'callOut']);
    expect(again.ses.current).toBeNull();
    expect(ses.hasUsedTool(DAYS[3].tools[0])).toBe(true);
    replay(again.ses, again.tail);
    expect(view(again.ses)).toEqual(view(ses));
  });

  it('vastu võetud, aga vastamata kõne heliseb jätkates uuesti', () => {
    const day = DAYS.find((d) => d.calls.some((c) => !c.ifFlag && !c.ifIdle))!;
    const { ses, start } = openDay(morning(day.day), day);
    const rec = new DayRecorder(ses);
    for (let i = 0; i < 600 && !ses.ringing; i++) ses.advance(1);
    const caller = ses.ringing!.call.caller;
    ses.pickUp();
    expect(resume({ ...start, midday: rec.save() }, day).ses.ringing?.call.caller).toBe(caller);
  });

  it('jätkatud päeva saab uuesti salvestada', () => {
    const { ses, start } = openDay(newGame(1), DAYS[0]);
    const first = new DayRecorder(ses);
    ses.next();
    ses.decide('keeldu');
    const again = resume({ ...start, midday: first.save() }, DAYS[0]);
    const second = new DayRecorder(again.ses, again.done);
    again.ses.advance(3);
    again.ses.next();
    again.ses.decide('kinnita');
    const third = resume({ ...again.start, midday: second.save() }, DAYS[0]);
    expect(third.resumed).toBe(true);
    expect(view(third.ses)).toEqual(view(again.ses));
  });

  it('salvestus, mis enam ei klapi, alustab päeva hommikust', () => {
    const bad: Midday[] = [
      { actions: [['next'], ['decide', 'keeldu']], check: 'vana' },
      { actions: [['decide', 'keeldu']], check: '' },
      { actions: [['olematu']], check: '' },
      null as unknown as Midday,
      { actions: 5 as unknown as Midday['actions'], check: '' },
    ];
    for (const midday of bad) {
      const s = { ...newGame(1), midday };
      const { ses, resumed } = openDay(s, DAYS[0]);
      expect(resumed).toBe(false);
      expect(ses.minute).toBe(0);
      expect(s).toEqual(new DaySession(newGame(1), DAYS[0]).s);
    }
  });

  it('nimekirjas on iga avalik meetod, mis päeva muudab', () => {
    // Uus meetod `DaySession`-is: kui see muudab seisu, lisa DAY_ACTIONS-isse, muidu siia.
    const readOnly = ['constructor', 'spend', 'examine', 'isAcute', 'waitedDays', 'isSameDay', 'hasUsedTool', 'hasAsked', 'toolMinutes', 'hasEvidence', 'callable', 'ringTestCalls', 'nextPendingCall', 'finish', 'settle', 'judgeResident', 'refillInbox', 'dropExtraMessages', 'cite', 'postpone', 'resetDesk', 'confessions', 'leaveEarly', 'invite', 'closeTwist', 'closeInbox', 'nurseLog', 'noteHeeded', 'dropNoShow'];
    const methods = Object.entries(Object.getOwnPropertyDescriptors(DaySession.prototype)).filter(([, d]) => typeof d.value === 'function').map(([k]) => k);
    expect(methods.filter((m) => !readOnly.includes(m)).sort()).toEqual([...DAY_ACTIONS].sort());
  });
});

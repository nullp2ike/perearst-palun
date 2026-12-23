// Juhuslikult mängitud vastuvõtupäev salvestamise testidele (midday.test.ts, dom/resume.test.ts).
import { refusalChoices } from '../src/content/refusals';
import type { DayContent } from '../src/content/types';
import type { DaySession } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import type { GameState } from '../src/state/gameState';

const activist = STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!;
/** Hoolika mängija seis päeva `day` hommikul. */
export const morning = (day: number): GameState => ({ ...simulate(activist, 1, { days: day - 1 }).state, day });

/** Juhuslik arst: teeb laua taga kõike, mida nupud lubavad. `check` kutsutakse nii vaba laua kui ka pooleli visiidi ajal. */
export function playRandomly(ses: DaySession, day: DayContent, seed: number, check: () => void) {
  let x = seed * 7919;
  const rnd = (n: number) => (x = (x * 48271) % 2147483647) % n;
  const tick = () => {
    for (let i = rnd(40) + 1; i > 0; i--) ses.advance(rnd(100) / 170);
    if (ses.ringing && rnd(3)) {
      const call = ses.pickUp()!;
      // Templi järel (1,5 s) leiab Maie vaba aja ka siis, kui arst juba telefonis on.
      ses.offerFreeSlot();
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
    if (day.tools.length && rnd(2)) ses.useTool(day.tools[rnd(day.tools.length)]);
    if (rnd(2)) ses.askFollowUp(rnd(3));
    if (!rnd(3)) ses.askAi();
    if (!rnd(3)) ses.translate();
    if (!rnd(3)) ses.persuade(rnd(3));
    if (!rnd(3)) ses.takeBribe();
    if (!rnd(3)) ses.giftRemark();
    ses.fetchPaperCard();
    if (!rnd(4)) ses.callOut((['maie', 'kai', 'mia'] as const)[rnd(3)]);
    check();
    for (const d of ses.current?.documents ?? []) if (d.evidence && rnd(2)) ses.collectEvidence(d.title, d.evidenceId!, rnd(d.fields.length));
    if (!ses.current) continue;
    tick();
    if (!ses.current) continue; // lahkus kõne peale
    const reasons = refusalChoices(day.day);
    ses.decide(day.stamps[rnd(day.stamps.length)], undefined, reasons[rnd(reasons.length)]);
    ses.offerFreeSlot();
  }
}

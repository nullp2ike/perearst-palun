// Mänguloogika vead, mis leiti süsteemse läbivaatusega: iga test kukub ilma paranduseta.
import { describe, expect, it } from 'vitest';
import { DAYS, findCase } from '../src/content/days';
import { longestWait, messageCase } from '../src/content/messages';
import type { PatientCase, PhoneCall } from '../src/content/types';
import { evaluate } from '../src/rules/evaluate';
import { eveningHours, settleEvening } from '../src/rules/evening';
import { canInvite } from '../src/rules/inbox';
import { INVESTMENTS } from '../src/rules/investments';
import { worstMistakes } from '../src/rules/month';
import { MAX_WAIT_DAYS, rebookedCases } from '../src/rules/reschedule';
import { DaySession, type DayResult } from '../src/rules/session';
import { t } from '../src/i18n';
import { newGame, type DecisionRecord, type GameState } from '../src/state/gameState';

const dayNo = (n: number) => DAYS.find((d) => d.day === n)!;
const pickedNoShow = (ses: DaySession) => (ses as unknown as { absent?: { patient: PatientCase } }).absent?.patient;
const at = (day: number, over: Partial<GameState> = {}): GameState => ({ ...newGame(0), day, ...over });
const leaving = (day: number): [PhoneCall, number] => {
  const call = dayNo(day).calls.find((c) => c.options.some((o) => o.endsDay))!;
  return [call, call.options.findIndex((o) => o.endsDay)];
};

describe('millal arst koju sai', () => {
  it('pärast nelja vastuvõtule kutsutud kiri on töö nagu iga teine vastus', () => {
    const leftAt = (stamp: 'vastuvott' | 'keeldu') => {
      const s = at(7, { seed: 5 });
      const ses = new DaySession(s, dayNo(7));
      ses.queue.length = 0;
      ses.advance(ses.dayLength + 100);
      const i = ses.inbox.findIndex((p) => canInvite(p));
      expect(ses.openMessage(i)?.late).toBe(true);
      ses.spend(10);
      expect(!!ses.decide(stamp).invited).toBe(stamp === 'vastuvott');
      return ses.finish().leftAt;
    };
    expect(leftAt('keeldu')).toBe(480 + 110);
    expect(leftAt('vastuvott')).toBe(leftAt('keeldu'));
  });

  it.each([3, 8])('päev %i: kes lahkus kõne peale, on kodus sellest ajast, mitte „Lõpeta päev" vajutusest', (n) => {
    const s = at(n);
    const ses = new DaySession(s, dayNo(n));
    const [call, i] = leaving(n);
    ses.advance(200);
    ses.answer(call, i);
    const left = ses.minute;
    ses.advance(400); // mängija loeb laua taga teateid ja kell käib edasi
    const r = ses.finish();
    expect(r.leftAt).toBe(left);
    expect(eveningHours(dayNo(n), s, r).late).toBe(0);
  });

  it('pärast lahkumist ei oota laud enam hilisemaid kirju, aga vastamata jäävad need ikka', () => {
    // Päeval 8 hilist kirja praegu ei ole: lisame ühe, et uus sisu viga tagasi ei tooks.
    const d8 = dayNo(8);
    const ses = new DaySession(at(8), { ...d8, patients: [...d8.patients, messageCase(d8, 3, 1)] });
    expect(ses.nextMessageAt).toBeDefined();
    const mail = ses.inbox.length + (ses as unknown as { comingMessages: unknown[] }).comingMessages.length;
    const [call, i] = leaving(8);
    ses.answer(call, i);
    expect(ses.nextMessageAt).toBeUndefined();
    expect(ses.finish().unanswered).toBe(mail);
  });
});

describe('uus aeg', () => {
  it('pooleli jäänud visiidi kink ei tule tagasi ka siis, kui patsient teist korda edasi lükatakse', () => {
    const s = at(6);
    const first = new DaySession(s, dayNo(6));
    const p = first.queue.find((c) => c.bribe && !first.isAcute(c))!;
    s.day = 7;
    s.rebooked = [{ caseId: p.id, since: 6, started: true }];
    const second = new DaySession(s, dayNo(7));
    expect(second.queue[0]).toMatchObject({ id: p.id, bribe: undefined });
    second.finish();
    expect(s.rebooked).toContainEqual({ caseId: p.id, since: 6, started: true });
    expect(rebookedCases(s, dayNo(8)).find((r) => r.original.id === p.id)!.patient.bribe).toBeUndefined();
  });

  it('kirja õige otsus ei sõltu sellest, mis päeval kirjutaja kohale jõuab', () => {
    const ms = (n: number) => Date.parse(dayNo(Math.min(30, n)).date);
    const RX = 'dl.tramadool';
    let checked = 0;
    for (const d of DAYS.filter((x) => x.day < 30)) {
      const wait = Math.round((ms(d.day + MAX_WAIT_DAYS) - ms(d.day)) / 86_400_000);
      expect(longestWait(d.day), `päev ${d.day}`).toBeGreaterThanOrEqual(wait);
      for (let seed = 1; seed <= 60; seed++)
        for (let i = 0; i < 3; i++) {
          const c: PatientCase = messageCase(d, seed, i);
          const rx = c.digilugu?.find((e) => e.fact === RX);
          if (!rx) continue;
          checked++;
          const days = (date: number) => Math.round((date - Date.parse(rx.date)) / 86_400_000);
          const renew = c.correct.includes('kinnita');
          for (const n of [d.day, d.day + MAX_WAIT_DAYS]) expect(days(ms(n)) >= 30, `${c.id} päeval ${n}`).toBe(renew);
          // Põhjendus nimetab kuupäeva: päevade arv oleks järgmisel visiidil vale.
          expect(c.wrongReason).toContain(rx.date.split('-').reverse().join('.'));
        }
    }
    expect(checked).toBeGreaterThan(100);
  });
});

describe('vaktsiin', () => {
  it('kui kuller toob doosid ja laua taga istub tühja kapi pärast ootaja, on õige otsus jälle vaktsineerida', () => {
    const setup = () => {
      const s = at(14, { vaccines: 0, flags: ['keeldus_loobumast'] });
      s.rebooked = [{ caseId: 'd12-vaike', since: 12 }];
      const ses = new DaySession(s, dayNo(14));
      s.vaccines = 0;
      const p = ses.next()!.patient;
      expect([p.id, p.correct]).toEqual(['d12-vaike', ['keeldu']]);
      return { s, ses };
    };
    const call = dayNo(14).calls.find((c) => c.options.some((o) => o.effects?.vaccines))!;
    const yes = call.options.findIndex((o) => o.effects?.vaccines);
    const { s, ses } = setup();
    ses.answer(call, yes);
    expect(ses.needsRefusal).toBe(true);
    const r = ses.decide('kinnita', ses.current!.diagnosis);
    expect(r.verdict.correct).toBe(true);
    expect(r.vaccine).toBe('given');
    expect(s.vaccines).toBe(4);
    // Kes doose ei võtnud, sellel läheb patsient ikka ootenimekirja.
    const other = setup();
    other.ses.answer(call, call.options.findIndex((o) => !o.effects?.vaccines));
    expect(other.ses.decide('keeldu').vaccine).toBe('waiting');
  });
});

describe('Maie teatab lahkumisest', () => {
  it('päeval 17 on ta õhtuni tööl (asendusõde tuleb homme), aga kohvile enam ei kutsu', () => {
    const s = at(17);
    const ses = new DaySession(s, dayNo(17));
    ses.queue.length = 0;
    ses.minute = 200;
    expect(ses.coffee).toBeDefined();
    const call = ses.calls.find((c) => c.options.some((o) => o.effects?.flag === 'maie_lahkus'))!;
    ses.answer(call, call.options.findIndex((o) => o.effects?.flag === 'maie_lahkus'));
    expect(ses.nurseAway).toBe(false);
    expect(ses.coffee).toBeUndefined();
    ses.callOut('maie');
    expect(ses.result.log).toContain(t('outcall.log', { who: t('desk.nurse') }));
    s.day = 18;
    expect(new DaySession(s, dayNo(18)).nurseAway).toBe(true);
  });
});

describe('õhtune ost', () => {
  const r: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 5, log: [], leftAt: 480 };
  const pay = { kute: true, toit: true, rohud: true };
  it('ost ja tasuline tegevus kokku ei vii raha miinusesse', () => {
    const night = (chosen: string[], money: number) => {
      const s = at(4, { money });
      settleEvening(s, dayNo(4), structuredClone(r), pay, new Set(chosen), 'aparaat');
      return s;
    };
    const rest = night([], 1000).money - (1000 - INVESTMENTS.aparaat.price); // tulud miinus kulud
    const exact = INVESTMENTS.aparaat.price - rest;
    expect(night([], exact)).toMatchObject({ money: 0, investments: ['aparaat'] });
    const both = night(['d4-selts'], exact);
    expect(both.investments).toBeUndefined();
    expect(both.money).toBe(INVESTMENTS.aparaat.price - 15);
    expect(night(['d4-selts'], exact + 15)).toMatchObject({ money: 0, investments: ['aparaat'] });
  });
});

describe('kõige kallimad vead', () => {
  const day = dayNo(12);
  const letter = (() => {
    for (let seed = 1; seed < 200; seed++) for (let i = 0; i < 4; i++) {
      const c = messageCase(day, seed, i);
      if (c.remote!.correct?.includes('vastuvott')) return c;
    }
    throw new Error('läbivaatust vajavat kirja ei leitud');
  })();
  const reasonOf = (r: Partial<DecisionRecord>) => worstMistakes({ history: [{ day: 12, caseId: letter.id, stamp: 'keeldu', correct: false, overBudget: false, bribe: false, ...r }] })[0];

  it('kirja vale vastuse põhjendus on sama, mida arst kirja juures nägi, mitte vastuvõtu oma', () => {
    expect(letter.remote!.wrongReason).not.toBe(letter.wrongReason);
    expect(reasonOf({ remote: true }).reason).toBe(letter.remote!.wrongReason);
    expect(reasonOf({ stamp: 'kinnita' }).reason, 'sama inimene hiljem vastuvõtul').toBe(letter.wrongReason);
  });

  it('tühja vaktsiinikapi juures antud vale otsus ütleb, et kapp oli tühi', () => {
    expect(reasonOf({ caseId: 'd12-vaike', stamp: 'kinnita', emptyCabinet: true }).reason).toBe(t('vaccine.emptyWrong', { name: findCase('d12-vaike')!.name }));
  });

  it('õige tempel vale diagnoosiga: põhjus on diagnoos ja patsiendile tehtud kahju ei arvestata', () => {
    const c = findCase('d21-ilse')!;
    const m = reasonOf({ caseId: c.id, stamp: 'kinnita', diagnosis: 'viirus' });
    expect(m.reason).toBe(evaluate(c, { stamp: 'kinnita', diagnosis: 'viirus' }, true).reason);
    expect(m.reason).toContain('Vale diagnoos');
    expect(m.weight).toBeLessThan(reasonOf({ caseId: c.id }).weight);
    expect(reasonOf({ caseId: c.id, stamp: 'kinnita', diagnosis: 'gripp', untested: true }).reason).toContain('kiirtesti');
  });
});

describe('ilmumata patsient', () => {
  it('kes täna kohale ei ilmunud, ei jää päeva lõpus abita ega saa uut aega', () => {
    let tried = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const s = at(22, { seed });
      const ses = new DaySession(s, dayNo(22));
      const who = pickedNoShow(ses);
      if (!who) continue;
      tried++;
      const others = ses.queue.filter((p) => p !== who);
      const acute = others.filter((p) => ses.isAcute(p)).length;
      const walkIns = (ses as unknown as { comingWalkIns: PatientCase[] }).comingWalkIns.length;
      const r = ses.finish();
      expect(r.citations.some((c) => c.name === who.name)).toBe(false);
      expect(s.rebooked.some((x) => x.caseId === who.id)).toBe(false);
      expect(r.log).toContain(t('noshow.log', { name: who.name }));
      if (!walkIns && !r.unanswered) expect(r.unseen).toBe(acute);
    }
    expect(tried).toBeGreaterThan(3);
  });
});

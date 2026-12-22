// Igapäevased PADI kirjad (src/content/messages.ts): mängu seeme paneb need kokku.
import { describe, expect, it } from 'vitest';
import { DAYS, findCase } from '../src/content/days';
import { dailyMessages, EXTRA_MESSAGES, extraMessages, isExtraMessage, MESSAGE_SURNAMES, MESSAGE_VARIANTS, messagesPerDay, parseMessageId } from '../src/content/messages';
import { refusalReasons } from '../src/content/refusals';
import { FILLER_NAMES } from '../src/content/sameDay';
import type { PatientCase } from '../src/content/types';
import { et } from '../src/i18n/et';
import { allCases } from '../src/rules/alternates';
import { evaluate } from '../src/rules/evaluate';
import { INBOX_FROM_DAY, inPersonView, remoteView } from '../src/rules/inbox';
import { isAcute, rebookedCases } from '../src/rules/reschedule';
import { DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);
const SAMPLE = SEEDS.flatMap((seed) => DAYS.flatMap((day) => [...dailyMessages(day, seed), ...extraMessages(day, seed)].map((c) => ({ seed, day, c }))));

describe('igapäevased kirjad: sisu', () => {
  it('algavad arvutitöö päevast, päevas on lubatud arv ja seeme 0 neid ei saa', () => {
    for (const day of DAYS) {
      const own = day.patients.filter((p) => p.remote && !p.ifFlag).length;
      expect(dailyMessages(day, 5)).toHaveLength(Math.max(0, messagesPerDay(day.day) - own));
      expect(dailyMessages(day, 0)).toEqual([]);
      if (day.day < INBOX_FROM_DAY) expect(extraMessages(day, 5)).toEqual([]);
    }
  });

  it('perekonnanimed on ainult kirjades; ühe mängu jooksul ei kordu ükski nimi', () => {
    const taken = new Set([...DAYS.flatMap((d) => allCases(d).map((p) => p.name.split(' ').at(-1)!)), ...FILLER_NAMES.last]);
    for (const n of MESSAGE_SURNAMES) expect(taken.has(n), n).toBe(false);
    for (const seed of SEEDS) {
      const names = SAMPLE.filter((x) => x.seed === seed).map((x) => x.c.name);
      expect(names.length - new Set(names).size, `seeme ${seed}`).toBe(0);
    }
  });

  it('sama päeva kirjades ei kordu tekst', () => {
    for (const seed of SEEDS) for (const day of DAYS) {
      const texts = dailyMessages(day, seed).map((c) => c.remote!.text.replaceAll(c.name, ''));
      expect(new Set(texts).size, `seeme ${seed}, päev ${day.day}`).toBe(texts.length);
    }
  });

  it('õige vastus on õige ja vale on viga; keeldumise põhjus on päeval valitav', () => {
    for (const { day, c } of SAMPLE) {
      const view = remoteView(c);
      const ok = (stamp: string) => evaluate(view, { stamp: stamp as never, diagnosis: view.diagnosis, tools: [] }, day.diagnosis).correct;
      if (view.correct[0] !== 'vastuvott') expect(day.stamps, c.id).toContain(view.correct[0]);
      expect(ok(view.correct[0]), c.id).toBe(true);
      expect(ok(view.correct[0] === 'kinnita' ? 'keeldu' : 'kinnita'), c.id).toBe(false);
      if (view.correct.includes('keeldu')) expect(refusalReasons(view).length, c.id).toBeGreaterThan(0);
      expect(isAcute(c, day.date), c.id).toBe(c.correct[0] === 'kiirabi');
    }
  });

  it('retsepti otsustab digilugu: korras soov on seal kirjas, muu mitte', () => {
    for (const { c } of SAMPLE.filter((x) => x.c.documents.length)) {
      const drug = c.documents[0].fields.find((f) => /mg|mcg/.test(f.value))!.value;
      const known = c.digilugu!.some((e) => e.text.includes(drug));
      if (c.correct[0] === 'kinnita') expect(known, c.id).toBe(true);
    }
  });

  it('kõik liigid tulevad mängus ette ja umbes pooled soovid on korras', () => {
    const share = SAMPLE.filter(({ c }) => c.correct[0] === 'kinnita').length / SAMPLE.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.65);
    for (const seed of SEEDS) {
      const mine = SAMPLE.filter((x) => x.seed === seed).map((x) => remoteView(x.c).correct[0]);
      for (const stamp of ['kinnita', 'keeldu', 'kiirabi', 'vastuvott']) expect(mine, `seeme ${seed}`).toContain(stamp);
    }
  });

  it('iga tekstivariant on sõnastikus', () => {
    for (const [kind, n] of Object.entries(MESSAGE_VARIANTS)) {
      const key = (i: number) => (kind === 'drug' ? `kiri.drug.${i}.name` : `kiri.${kind}.${i}`);
      for (let i = 0; i < n; i++) expect(et, key(i)).toHaveProperty([key(i)]);
      expect(et).not.toHaveProperty([key(n)]);
    }
  });
});

describe('igapäevased kirjad: mängus', () => {
  it('id järgi leitakse sama kiri; vastuvõtule kutsutu tuleb järgmisel tööpäeval kohale', () => {
    for (const { day, c } of SAMPLE.slice(0, 400)) {
      expect(parseMessageId(c.id)?.day).toBe(day.day);
      expect(findCase(c.id)).toEqual(c);
    }
    const { seed, day, c } = SAMPLE.find((x) => remoteView(x.c).correct[0] === 'vastuvott' && x.day.day < 28)!;
    const s = newGame(seed);
    s.rebooked.push({ caseId: c.id, since: day.day });
    const back: PatientCase = rebookedCases(s, DAYS[day.day])[0].patient;
    expect(back.name).toBe(c.name);
    expect(back.correct).toEqual(inPersonView(c).correct);
    expect(back.remote).toBeUndefined();
  });

  it('kiire arst saab tühja postkasti ükshaaval lisakirju, kella neljaks need lõppevad ega jää võlgu', () => {
    const s = newGame(3);
    s.day = 11;
    const ses = new DaySession(s, { ...DAYS[10], patients: [], calls: [] });
    ses.advance(405); // viimane päeva kiri on kohal
    let extra = 0;
    for (let guard = 0; guard < 40 && ses.canOpenMessage; guard++) {
      const c = ses.openMessage()!.patient;
      if (isExtraMessage(c)) extra++;
      ses.decide(c.correct[0], c.diagnosis);
      expect(ses.inbox.filter(isExtraMessage).length).toBeLessThanOrEqual(1);
    }
    expect(extra).toBe(EXTRA_MESSAGES);

    const t = newGame(3);
    t.day = 11;
    const late = new DaySession(t, { ...DAYS[10], patients: [], calls: [] });
    late.advance(405);
    while (late.inbox.length && !late.inbox.some(isExtraMessage)) {
      const c = late.openMessage()!.patient;
      late.decide(c.correct[0], c.diagnosis);
    }
    expect(late.inbox.some(isExtraMessage)).toBe(true);
    expect(late.finish().unanswered ?? 0).toBe(0);
    expect(t.rebooked.some((x) => (parseMessageId(x.caseId)?.index ?? 0) >= 100)).toBe(false);
  });

  it('rahulikus tempos lisakirju ei ole', () => {
    const s = { ...newGame(3), day: 11, difficulty: 'rahulik' as const };
    const ses = new DaySession(s, { ...DAYS[10], patients: [], calls: [] });
    ses.advance(405);
    while (ses.canOpenMessage) {
      const c = ses.openMessage()!.patient;
      expect(isExtraMessage(c)).toBe(false);
      ses.decide(c.correct[0], c.diagnosis);
    }
  });
});

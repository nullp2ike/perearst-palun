// Õde Maie oma vastuvõtt: kes arstini ei jõua, tema märkmed postkastis ja päevad, mil teda pole
// (src/rules/nurse.ts, src/content/nurse.ts, docs/CONTENT.md „Nurse Maie's own appointments").
import { describe, expect, it } from 'vitest';
import { ARCS } from '../src/content/arcs';
import { DAYS, findCase } from '../src/content/days';
import { MESSAGE_SURNAMES } from '../src/content/messages';
import { hasNurseNote, isNurseCase, NOTE_KINDS, NOTE_SURNAMES, noteSamples, NURSE_CASES, NURSE_FROM_DAY, NURSE_NOTES_FROM_DAY, nurseNote } from '../src/content/nurse';
import { FILLER_NAMES } from '../src/content/sameDay';
import type { PatientCase } from '../src/content/types';
import { et } from '../src/i18n/et';
import { allCases, todaysCases } from '../src/rules/alternates';
import { todaysMessages } from '../src/rules/echo';
import { evaluate } from '../src/rules/evaluate';
import { remoteView, visitsEnd } from '../src/rules/inbox';
import { TRUST } from '../src/rules/maie';
import { fillerModeOn, NURSE_SHIFT, nurseAwayOn, nurseSees, nurseTriage, todaysNote } from '../src/rules/nurse';
import { DaySession } from '../src/rules/session';
import { newGame, type GameState } from '../src/state/gameState';

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
const NOTES = SEEDS.flatMap((seed) => DAYS.filter((d) => hasNurseNote(d.day, seed)).map((day) => ({ day, seed, c: nurseNote(day, seed) })));
const state = (day: number, seed = 1, ...flags: string[]): GameState => Object.assign(newGame(seed), { day, flags });
const dayNo = (n: number) => DAYS[n - 1];
const field = (c: PatientCase, label: keyof typeof et) => c.documents[0].fields.find((f) => f.label === et[label])!.value;
/** Kas märkmete järgi peab arst inimest ise nägema: palavik üle 3 päeva, köha üle nädala või räginad (reegel `d7.rules.6`). */
const mustSee = (c: PatientCase) => {
  const days = Number(/\d+/.exec(field(c, 'ode.field.since'))![0]);
  const temp = parseFloat(field(c, 'ode.field.temp').replace(',', '.'));
  return (temp >= 38 && days > 3) || days > 7 || field(c, 'ode.field.lungs') !== et['ode.lungs.puhtad'];
};

describe('kes jõuab arstini', () => {
  it('esimesed kolm päeva saadab Maie kõik arsti juurde, siis võtab ta külmetused ise', () => {
    for (const d of DAYS) {
      const s = state(d.day);
      expect(nurseSees(d, s), `päev ${d.day}`).toBe(d.day >= NURSE_FROM_DAY && d.day !== 14);
      expect(fillerModeOn(d, s)).toBe(d.day < NURSE_FROM_DAY ? 'koik' : d.day === 14 ? 'maieta' : 'maie');
    }
  });

  it('õe patsiendid on lihtsad külmetused päevadel, mil Maie veel võib olla lahkunud', () => {
    for (const id of NURSE_CASES) {
      const c = findCase(id)!;
      expect(c, id).toMatchObject({ correct: ['kinnita'], diagnosis: 'viirus' });
      expect(c.remote ?? c.walkIn ?? c.ifFlag ?? c.bribe, id).toBeUndefined();
      expect(DAYS.find((d) => d.patients.some((p) => p.id === id))!.day, id).toBeGreaterThan(17);
    }
  });

  it('Maie võtab õe patsiendid ise vastu; kui ta on lahkunud, tulevad need arsti juurde', () => {
    for (const d of DAYS.filter((x) => x.patients.some(isNurseCase)))
      for (const seed of [1, 2, 3, 4]) {
        const cases = todaysCases(d, seed);
        const home = nurseTriage(d, state(d.day, seed), cases);
        expect(home.seen.length, `päev ${d.day}`).toBeGreaterThan(0);
        expect(home.here.some(isNurseCase)).toBe(false);
        expect(home.here.length + home.seen.length).toBe(cases.length);
        const gone = nurseTriage(d, state(d.day, seed, 'maie_lahkus'), cases);
        expect(gone.seen).toEqual([]);
        expect(gone.here).toEqual(expect.arrayContaining(cases));
        expect(nurseTriage(d, state(d.day, seed, 'maie_lahkus', 'maie_tagasi'), cases).seen).toEqual(home.seen);
      }
  });

  it('kui Maie on lahkunud, jõuab iga päev arstini vähemalt üks külmetus, mis muidu jääks õe juurde', () => {
    for (const d of DAYS.filter((x) => x.day >= 18 && !x.dayLength))
      for (const seed of [1, 5, 9]) {
        const cases = todaysCases(d, seed);
        const { here } = nurseTriage(d, state(d.day, seed, 'maie_lahkus'), cases);
        const extra = here.filter((c) => !cases.includes(c));
        expect(extra.length + cases.filter(isNurseCase).length, `päev ${d.day}`).toBeGreaterThanOrEqual(NURSE_SHIFT.colds);
        for (const c of extra) {
          expect(c).toMatchObject({ correct: ['kinnita'], diagnosis: 'viirus' });
          expect(findCase(c.id)).toEqual(c);
        }
        expect(new Set(here.map((c) => c.name)).size).toBe(here.length);
      }
  });

  it('haiguspäeval (päev 14) tulevad Maie püsikülastajad arsti juurde', () => {
    expect(nurseAwayOn(dayNo(14), state(14))).toBe(true);
    const ses = new DaySession(state(14, 0), dayNo(14));
    expect(ses.queue.map((c) => c.id)).toContain('d14-lea');
  });
});

describe('Maie märkmed postkastis', () => {
  it('perekonnanimed ei kordu ühegi teise patsiendi, kirjutaja ega loo tegelasega', () => {
    const others = [...DAYS.flatMap((d) => allCases(d).map((p) => p.name)), ...ARCS.flatMap((x) => x.visits.map((v) => v.name))].map((n) => n.split(' ').at(-1)!);
    const taken = new Set([...others, ...FILLER_NAMES.last, ...MESSAGE_SURNAMES]);
    for (const n of NOTE_SURNAMES) expect(taken.has(n), n).toBe(false);
    expect(new Set(NOTE_SURNAMES).size).toBe(NOTE_SURNAMES.length);
    for (const seed of SEEDS) {
      const names = NOTES.filter((n) => n.seed === seed).map((n) => n.c.name);
      expect(new Set(names).size, `seeme ${seed}`).toBe(names.length);
    }
  });

  it('esimesed märkmed tulevad päeval 7 ja Maie seletab, mis need on; kõik liigid tulevad ette', () => {
    for (const seed of SEEDS) {
      const mine = NOTES.filter((n) => n.seed === seed);
      expect(mine[0].day.day).toBe(NURSE_NOTES_FROM_DAY);
      expect(mine[0].c.remote!.text).toContain(et['ode.intro']);
      expect(mustSee(mine[0].c)).toBe(false);
      expect(mine.slice(1).some((n) => n.c.remote!.text.includes(et['ode.intro']))).toBe(false);
      expect(mine.length, `seeme ${seed}`).toBeGreaterThanOrEqual(4);
      expect(mine.filter((n) => n.c.diagnosis === 'kopsupoletik').length, 'röntgen maksab uuringufondist').toBeLessThanOrEqual(1);
    }
    expect(NOTES.some((n) => n.day.day === 13 || n.day.day === 30)).toBe(false);
    expect(noteSamples(DAYS)).toHaveLength(NOTE_KINDS.length + 1);
  });

  it('õige vastus tuleb reeglist: kutsu, kui palavik on kestnud üle 3 päeva, köha üle nädala või kopsudes on räginad', () => {
    for (const { day, c } of NOTES) {
      const see = mustSee(c);
      const view = remoteView(c);
      expect(view.correct.includes('vastuvott'), `${c.id}: ${c.remote!.text}`).toBe(see);
      expect(view.correct.includes('kinnita'), c.id).toBe(!see);
      expect(evaluate(view, { stamp: see ? 'vastuvott' : 'kinnita', tools: day.tools }, day.diagnosis).correct, c.id).toBe(true);
      expect(evaluate(view, { stamp: see ? 'kinnita' : 'vastuvott', tools: day.tools }, day.diagnosis).correct, c.id).toBe(false);
      expect(evaluate(view, { stamp: 'keeldu', tools: day.tools }, day.diagnosis).correct, c.id).toBe(false);
      // Kutsutu enda visiit: leht või räginate korral röntgen.
      expect(evaluate(c, { stamp: c.correct[0], diagnosis: c.diagnosis, tools: day.tools }, day.diagnosis).correct, c.id).toBe(true);
    }
    const share = NOTES.filter((n) => mustSee(n.c)).length / NOTES.length;
    expect(share).toBeGreaterThan(0.15);
    expect(share).toBeLessThan(0.4);
  });

  it('märkmed saabuvad pärast visiite, leiab id järgi samana üles ja asendavad päeva jooksul saabuva kirja', () => {
    for (const { day, seed, c } of NOTES) {
      expect(findCase(c.id)).toEqual(c);
      expect(c.remote!.atMinute!).toBeGreaterThanOrEqual(340);
      expect(c.remote!.atMinute!).toBeLessThan(visitsEnd(day, day.dayLength ?? 480));
      const s = state(day.day, seed);
      if (nurseSees(day, s)) expect(todaysMessages(day, s).filter((x) => x.remote!.channel === 'ode').map((x) => x.id)).toEqual([c.id]);
      expect(todaysNote(day, state(day.day, seed, 'maie_lahkus'))).toBeUndefined();
    }
  });

  it('kes märkmetest ohu üles leiab, võidab Maie usaldust; lihtne kinnitus seda ei anna', () => {
    for (const see of [true, false]) {
      const { day, c } = NOTES.find((n) => mustSee(n.c) === see && nurseSees(n.day, state(n.day.day)))!;
      const s = state(day.day, 0);
      const ses = new DaySession(s, { ...day, patients: [{ ...c, remote: { ...c.remote!, atMinute: undefined } }], alternates: [], calls: [] });
      ses.openMessage();
      const before = s.trust ?? 0;
      const { verdict } = ses.decide(see ? 'vastuvott' : 'kinnita');
      expect(verdict.correct).toBe(true);
      expect((s.trust ?? 0) - before).toBe(see ? TRUST.heeded : 0);
    }
  });
});

describe('õhtune märkus õe tööst', () => {
  const evening = (n: number, ...flags: string[]) => {
    const s = state(n, 1, ...flags);
    const ses = new DaySession(s, { ...dayNo(n), calls: [] });
    ses.queue.length = 0;
    ses.inbox.length = 0;
    const list = s.listSize;
    return { log: ses.finish().log.map((l) => l.text).join('\n'), gain: s.listSize - list };
  };

  it('Maie päev kasvatab nimistut ja päeval 4 kuuleb arst esimest korda, mida õde ära tegi', () => {
    expect(evening(4).log).toMatch(/Õde Maie võttis täna ise vastu \d+ inimest/);
    expect(evening(3).log).not.toMatch(/ise vastu/);
    expect(evening(6).gain - evening(6, 'maie_lahkus').gain).toBe(NURSE_SHIFT.list);
  });

  it('kelle Maie ise ära nägi, seda nimetatakse nime järgi', () => {
    const { seen } = nurseTriage(dayNo(20), state(20), todaysCases(dayNo(20), 1));
    expect(evening(20).log).toContain(seen[0].name);
    expect(evening(20, 'maie_lahkus').log).not.toContain('Õde Maie võttis');
  });
});

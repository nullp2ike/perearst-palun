// Õhtune kaart „Päeva sündmused": read ei tohi üksteisele ega päevale vastu rääkida (docs/CONTENT.md, „Evening lines").
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PhoneCall } from '../src/content/types';
import { t } from '../src/i18n';
import { ledger, NEXT_DAY_NOTES, takeEveningNotes } from '../src/rules/evening';
import { nurseAwayOn } from '../src/rules/nurse';
import { DaySession, type DayResult } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { newGame } from '../src/state/gameState';

const dayOf = (n: number) => DAYS[n - 1];
const at = (day: number, ...flags: string[]) => {
  const s = { ...newGame(0), day };
  s.flags.push(...flags);
  return s;
};
/** Kas järgmine tööpäev on kohe homme (mitte pärast nädalavahetust või pühi). */
const worksTomorrow = (day: number) => !!dayOf(day + 1) && Date.parse(dayOf(day + 1).date) - Date.parse(dayOf(day).date) === 86_400_000;
/** Rea algus kuni esimese muutujani: selle järgi tunneb mängitud õhtust rea ära. */
const head = (key: Parameters<typeof t>[0]) => (t(key).match(/[^{}]+/) ?? [''])[0];

interface Evening { day: number; away: boolean; lines: string[]; r: DayResult; decided: string[]; notes: string[] }

/** Mängib mängud läbi ja kogub kõik õhtud nii, nagu mängija neid näeb. */
function evenings(): Evening[] {
  const out: Evening[] = [];
  const finish = DaySession.prototype.finish;
  vi.spyOn(DaySession.prototype, 'finish').mockImplementation(function (this: DaySession) {
    const r = finish.call(this);
    const notes = takeEveningNotes(structuredClone(this.s));
    const day = this.day.day;
    const today = [...this.day.patients, ...this.s.history.filter((h) => h.day === day)];
    const ids = new Set(this.s.history.filter((h) => h.day === day).map((h) => h.caseId));
    out.push({ day, away: nurseAwayOn(this.day, this.s), lines: [...notes, ...r.log], notes, r, decided: today.flatMap((p) => ('name' in p && ids.has(p.id) ? [p.name] : [])) });
    return r;
  });
  const base = STRATEGIES.find((x) => x.name.startsWith('perfect, activist'))!;
  // Juhuslikud vastused: Maie jääb, lahkub või tuleb tagasi, Mia tuuakse ära või mitte, ilma ajata tulija võetakse vahele või mitte.
  const random = {
    ...base,
    name: 'random',
    thinkSec: 9,
    call: (c, rng) => (rng() < 0.15 ? undefined : Math.floor(rng() * c.options.length)),
    walkIn: (_, rng) => (rng() < 0.6 ? 'vastu' : 'aeg'),
    persuade: (h, rng) => Math.floor(rng() * h.options.length),
  } as typeof base;
  // Maie lahkub päeval 17 ja kutsutakse päeval 27 tagasi.
  const flagOption = (c: PhoneCall, flag: string) => c.options.findIndex((o) => o.effects?.flag === flag);
  const maieBack = { ...random, call: (c, rng) => (flagOption(c, 'maie_palk') >= 0 ? undefined : flagOption(c, 'maie_tagasi') >= 0 ? flagOption(c, 'maie_tagasi') : base.call(c, rng)) } as typeof base;
  const early = STRATEGIES.find((x) => x.name.includes('leaves early'))!;
  const games: [typeof base, number[]][] = [[random, [1, 2, 3, 4]], [{ ...random, thinkSec: 26 }, [2, 4]], [maieBack, [1, 2]], [{ ...maieBack, thinkSec: 26 }, [3, 4]], [early, [1, 2]]];
  for (const [st, seeds] of games) for (const seed of seeds) simulate(st, seed);
  return out;
}

afterEach(() => vi.restoreAllMocks());

describe('õhtused read: läbi mängitud mängud', () => {
  it('ei räägi üksteisele ega päevale vastu', () => {
    const all = evenings();
    expect(all.length).toBeGreaterThan(200);
    const seen = (start: string) => all.some((e) => e.lines.some((l) => l.startsWith(start)));
    expect(all.some((e) => e.away && e.day > 17), 'vähemalt ühes mängus Maie lahkus').toBe(true);
    for (const start of ['Maie on tagasi', 'Asendusõde ei tea', head('desk.leftEarlyLog'), 'Mia jäi diivanil']) expect(seen(start), start).toBe(true);
    for (const e of all) {
      const text = `päev ${e.day}: ${e.lines.join(' | ')}`;
      const has = (key: Parameters<typeof t>[0]) => e.lines.some((l) => l.includes(head(key)));
      // Maie on kas tööl või ära, mitte mõlemat.
      if (e.away) {
        expect(e.lines.filter((l) => /^Õde Maie võttis täna|helistas Maiele|^Maie: /.test(l)), text).toEqual([]);
        if (e.day !== 17) expect(has('maie.coffeeLog'), text).toBe(false);
      }
      if (has('nurse.leftLog')) expect(e.lines.some((l) => l.startsWith('Maie on tagasi')), text).toBe(false);
      if (e.day === 17) expect(e.lines.some((l) => l.startsWith('Asendusõde')), text).toBe(false);
      // „Võeti vahele" ainult inimese kohta, keda arst päriselt nägi.
      const accepted = e.lines.filter((l) => l.endsWith(t('walkin.acceptLog', { name: '' }))).map((l) => l.replace(t('walkin.acceptLog', { name: '' }), ''));
      for (const name of accepted) if (dayOf(e.day).patients.some((p) => p.name === name)) expect(e.decided, text).toContain(name);
      // Ootajad saadeti koju ainult siis, kui neid oli.
      if (has('desk.leftEarlyLog')) expect(e.r.unseen + e.r.rebooked + e.r.left + (e.r.sameDayLeft ?? 0), text).toBeGreaterThan(0);
      // Enne nädalavahetust ja pühi ei tule keegi vastuvõtule „homme" (resident võib laupäeval ka õpikut lugeda).
      if (!worksTomorrow(e.day)) expect(e.r.log.filter((l) => !/^(📞|Resident)/.test(l) && /\b(homme|homseks)\b/.test(l)), text).toEqual([]);
    }
  });
});

describe('õhtused read: üksikud reeglid', () => {
  it('„kolm päeva suitsuta" ja Maie tagasitulek jõuavad õhtusse järgmisel tööpäeval', () => {
    for (const flag of NEXT_DAY_NOTES) {
      const s = at(12, flag);
      const note = t(`flagNote.${flag}` as 'flagNote.maie_tagasi');
      expect(takeEveningNotes(s), flag).not.toContain(note);
      s.day++;
      expect(takeEveningNotes(s), flag).toContain(note);
      s.day++;
      expect(takeEveningNotes(s), flag).not.toContain(note);
    }
  });

  it('kui Maie lubab tagasi tulla, pole ta täna veel tööl ja õhtu ei ütle, et teda „enam ei ole"', () => {
    const s = at(27, 'maie_lahkus');
    const ses = new DaySession(s, dayOf(27));
    ses.answer(dayOf(27).calls!.find((c) => c.ifFlag === 'maie_lahkus')!, 0);
    expect(s.flags).toContain('maie_tagasi');
    expect(ses.nurseAway).toBe(true);
    (ses as unknown as { colds: number }).colds = 2;
    const { log } = ses.finish();
    expect(log).toContain(t('nurse.sickLog', { n: 2 }));
    expect(log).not.toContain(t('nurse.leftLog', { n: 2 }));
    s.day = 28;
    expect(new DaySession(s, dayOf(28)).nurseAway).toBe(false);
  });

  it('õhtu arve maksab sellele õele, kes täna päriselt tööl oli', () => {
    const pay = (day: number, flag: string, ...flags: string[]) => {
      const s = at(day, ...flags);
      const ses = new DaySession(s, dayOf(day));
      const call = dayOf(day).calls!.find((c) => c.options.some((o) => o.effects?.flag === flag) || c.ignore.effects?.flag === flag)!;
      ses.answer(call, call.options.findIndex((o) => o.effects?.flag === flag));
      return ledger(s, ses.finish(), dayOf(day)).expenses.find((l) => l.id === 'ode')!.label;
    };
    expect(pay(17, 'maie_lahkus')).toBe(t('ledger.nurse'));
    expect(pay(27, 'maie_tagasi', 'maie_lahkus')).toBe(t('ledger.nurseAgency'));
    const next = (day: number, ...flags: string[]) => ledger(at(day, ...flags), new DaySession(at(day, ...flags), dayOf(day)).finish(), dayOf(day)).expenses.find((l) => l.id === 'ode')!.label;
    expect(next(18, 'maie_lahkus')).toBe(t('ledger.nurseAgency'));
    expect(next(28, 'maie_lahkus', 'maie_tagasi')).toBe(t('ledger.nurse'));
  });

  it('ainult kirjad ootamas: õhtu ei räägi koju saadetud ootajatest', () => {
    const day = dayOf(8);
    const ses = new DaySession(at(8), day);
    ses.queue.length = 0;
    ses.inbox.push(dayOf(8).patients[0]);
    ses.answer(day.calls!.find((c) => c.options.some((o) => o.endsDay))!, 0);
    expect(ses.result.log).toContain(t('desk.leftEarlyEmptyLog'));
  });

  it('päeva kindel lause ei sõltu sellest, kes täna tööl on: päevast 17 ei räägi seal Maie', () => {
    for (const d of DAYS) {
      if (d.day >= 17) expect(d.eveningNote ?? '', `päev ${d.day}`).not.toContain('Maie');
      if (d.twist === 'ode_haige') expect(d.eveningNote, 'haige Maie helistab').toMatch(/helistab kodust/);
      if (d.day < 29) expect(d.eveningNote ?? '', `päev ${d.day}`).not.toMatch(/\bhomme\b|\bhomseks\b|kell \d/i);
    }
  });
});

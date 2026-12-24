// Vabad ajad: graafikust ette jõudnud arstile kutsub Maie juurde hommikul helistanu (src/rules/sameDay.ts, src/content/sameDay.ts).
import { describe, expect, it } from 'vitest';
import { ARCS } from '../src/content/arcs';
import { DAYS, findCase } from '../src/content/days';
import { NURSE_FROM_DAY } from '../src/content/nurse';
import { FILLER_NAMES, FILLER_PREFIX, fillerCase, fillerKey, LETTER_FROM_DAY, type FillerMode } from '../src/content/sameDay';
import type { PatientCase } from '../src/content/types';
import { t } from '../src/i18n';
import { et } from '../src/i18n/et';
import { allCases } from '../src/rules/alternates';
import { admissionStats } from '../src/rules/dayLog';
import { evaluate } from '../src/rules/evaluate';
import { SAME_DAY, sameDayPool } from '../src/rules/sameDay';
import { DaySession } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { newGame } from '../src/state/gameState';

const WORK_DAYS = DAYS.filter((d) => !d.dayLength);
/** Iga päeva kohta 60 võimalikku tulijat igas režiimis, mis sel päeval võimalik on (src/rules/nurse.ts `fillerModeOn`). */
const sampleOf = (mode: FillerMode) => WORK_DAYS.filter((d) => (mode === 'koik') === d.day < NURSE_FROM_DAY).flatMap((day) => Array.from({ length: mode === 'koik' ? 300 : 60 }, (_, i) => ({ day, c: fillerCase(day, fillerKey(mode, `t.${i}`)) })));
const BY_MODE = { koik: sampleOf('koik'), maie: sampleOf('maie'), maieta: sampleOf('maieta') };
const SAMPLE = Object.values(BY_MODE).flat();
/** Haiglast tulnu väljavõte (selle järgi, mitte palaviku järgi, jätkub leht). */
const letter = (c: PatientCase) => c.documents.flatMap((d) => d.fields).find((f) => f.fact === 'valjavote.kuni')?.value;
const kindOf = (c: PatientCase) => (letter(c) ? (c.correct[0] === 'kinnita' ? 'jarg' : 'jargvale') : c.correct[0] === 'kinnita' ? 'haige' : c.discrepancies?.length ? 'teise' : 'pole');
const share = (xs: typeof SAMPLE, ...kinds: string[]) => xs.filter(({ c }) => kinds.includes(kindOf(c))).length / xs.length;

describe('vabale ajale tulijad: sisu', () => {
  it('nimed ei kordu ühegi teise patsiendi ega loo tegelasega; mehi ja naisi on võrdselt', () => {
    const others = [...DAYS.flatMap((d) => allCases(d).map((p) => p.name)), ...ARCS.flatMap((x) => x.visits.map((v) => v.name))];
    const firsts = new Set(others.map((n) => n.split(' ')[0]));
    const lasts = new Set(others.map((n) => n.split(' ').at(-1)!));
    for (const n of [...FILLER_NAMES.N, ...FILLER_NAMES.M]) expect(firsts.has(n), n).toBe(false);
    for (const n of FILLER_NAMES.last) expect(lasts.has(n), n).toBe(false);
    expect(FILLER_NAMES.N.length).toBe(FILLER_NAMES.M.length);
    const all = [...FILLER_NAMES.N, ...FILLER_NAMES.M, ...FILLER_NAMES.last];
    expect(new Set(all).size).toBe(all.length);
  });

  it('õige otsus tuleb kehtivatest reeglitest; vale otsus on viga', () => {
    for (const { day, c } of SAMPLE) {
      const right = evaluate(c, { stamp: c.correct[0], diagnosis: c.diagnosis, tools: day.tools }, day.diagnosis);
      expect(right.correct, `${c.id}`).toBe(true);
      const wrong = c.correct[0] === 'kinnita' ? 'keeldu' : 'kinnita';
      expect(evaluate(c, { stamp: wrong, diagnosis: 'viirus', tools: day.tools }, day.diagnosis).correct, c.id).toBe(false);
      const [id, note] = c.documents;
      const name = (d: typeof id) => d.fields.find((f) => f.fact?.endsWith('.nimi'))!.value;
      expect(name(id)).toBe(c.name);
      // Teise inimese eest: taotlus on pereliikme nimel ja vastuolu näitab seda.
      expect(name(note) === c.name, c.id).toBe(kindOf(c) !== 'teise');
      // Alates päevast 2 algab leht visiidi päeval (nagu teistel taotlustel).
      const start = note.fields.find((f) => f.fact === 'avaldus.alates')?.value;
      expect(start, c.id).toBe(day.day >= 2 ? day.date.split('-').reverse().join('.') : undefined);
      // Haigel on palavik või punane kurk ja puhtad kopsud (viirusnakkus), teistel normaalsed näidud.
      const temp = parseFloat(c.exam!.kraadiklaas!.result.replace(',', '.'));
      expect(temp >= 37.8, c.id).toBe(kindOf(c) === 'haige');
      // Õe märkmetes on samad näidud, mis arst ise saaks.
      for (const d of c.documents.filter((x) => x.readings)) for (const tool of d.readings!) expect(d.fields.map((f) => f.value), c.id).toContain(c.exam![tool]!.result);
    }
  });

  it('haigla väljavõte: leht jätkub ainult väljavõttel oleva päevani; enne reeglit väljavõtteid ei tule', () => {
    const iso = (x: string) => x.split('.').reverse().join('-');
    for (const { day, c } of SAMPLE.filter(({ c }) => letter(c))) {
      expect(day.day).toBeGreaterThanOrEqual(LETTER_FROM_DAY);
      expect(iso(letter(c)!) >= day.date, c.id).toBe(kindOf(c) === 'jarg');
    }
    expect(SAMPLE.filter(({ c }) => kindOf(c) === 'jarg').length).toBeGreaterThan(50);
    expect(SAMPLE.filter(({ c }) => kindOf(c) === 'jargvale').length).toBeGreaterThan(50);
  });

  it('kolm lisaküsimust: halval on tagajärg, teistel mitte; kasulik pole alati esimene', () => {
    for (const { c } of SAMPLE) {
      expect(c.followUps).toHaveLength(3);
      for (const f of c.followUps!) expect(!!f.effects, `${c.id}: ${f.question}`).toBe(f.value === 'halb');
    }
    const firstHelps = SAMPLE.filter(({ c }) => c.followUps![0].value === 'abi').length;
    expect(firstHelps).toBeLessThan(SAMPLE.length * 0.8);
  });

  it('pooled on haiged; kahvatus ega meeleolu ei sõltu sellest, kas inimene on haige', () => {
    const ill = SAMPLE.filter(({ c }) => c.correct[0] === 'kinnita');
    const rest = SAMPLE.filter(({ c }) => c.correct[0] !== 'kinnita');
    for (const [mode, xs] of Object.entries(BY_MODE)) {
      expect(share(xs, 'haige', 'jarg'), mode).toBeGreaterThan(0.4);
      expect(share(xs, 'haige', 'jarg'), mode).toBeLessThan(mode === 'maieta' ? 0.7 : 0.6);
      expect(share(xs, 'teise', 'pole', 'jargvale'), mode).toBeGreaterThan(0.3);
      expect(share(xs, 'teise'), mode).toBeGreaterThan(0.1);
      expect(share(xs, 'pole'), mode).toBeGreaterThan(0.1);
    }
    // Kui Maie on tööl, jõuab lihtne külmetus arstini harvemini; kui teda pole, sagedamini.
    expect(share(BY_MODE.maie, 'haige')).toBeLessThan(share(BY_MODE.koik, 'haige'));
    expect(share(BY_MODE.maieta, 'haige')).toBeGreaterThan(share(BY_MODE.koik, 'haige'));
    const pale = (xs: typeof SAMPLE) => xs.filter(({ c }) => c.look.pale).length / xs.length;
    expect(Math.abs(pale(ill) - pale(rest))).toBeLessThan(0.08);
  });

  it('iga tekst jõuab mõnele tulijale', () => {
    const text = JSON.stringify(SAMPLE.map(({ c }) => c));
    const keys = Object.keys(et).filter((k) => k.startsWith('vaba.')) as (keyof typeof et)[];
    for (const k of keys) for (const part of et[k].split(/\{\w+\}/)) expect(text.includes(JSON.stringify(part).slice(1, -1)), k).toBe(true);
  });

  it('audit leiab tulija id järgi samana üles', () => {
    for (const xs of Object.values(BY_MODE)) for (const { c } of xs.slice(0, 200)) expect(findCase(c.id)).toEqual(c);
  });
});

describe('vabale ajale tulijad: reeglid', () => {
  /** Mängib päeva patsiente õigete otsustega, `perPatient` mänguminutit igaühele, kuni ootesaal tühjeneb. */
  function playDay(day = DAYS[0], perPatient = 30, seed = 1) {
    const s = newGame(seed);
    s.day = day.day;
    const ses = new DaySession(s, day);
    const added: PatientCase[] = [];
    const offers: number[] = [];
    for (let guard = 0; guard < 40; guard++) {
      const now = ses.offerFreeSlot();
      offers.push(now.length);
      added.push(...now);
      if (!ses.canCallNext) break;
      if (ses.takeNoShow()) continue;
      const { patient } = ses.next()!;
      ses.advance(perPatient);
      ses.decide(patient.correct[0], patient.diagnosis);
    }
    return { s, ses, added, offers };
  }

  it('kiire arst saab vabale ajale lisapatsiente, aeglane mitte', () => {
    const fast = playDay(DAYS[0], 30);
    expect(fast.added.length).toBeGreaterThanOrEqual(3);
    expect(fast.added.length).toBeLessThanOrEqual(SAME_DAY.max);
    expect(fast.ses.result.sameDay).toBe(fast.added.length);
    expect(fast.added.every((p) => p.id.startsWith(FILLER_PREFIX))).toBe(true);
    expect(playDay(DAYS[0], 70).added).toEqual([]);
  });

  it('Maie kutsub juurde alles siis, kui ootesaal hakkab tühjaks jääma', () => {
    const s = newGame(1);
    const ses = new DaySession(s, DAYS[0]);
    const { patient } = ses.next()!;
    ses.advance(5);
    ses.decide(patient.correct[0]);
    expect(ses.queue.length).toBeGreaterThan(SAME_DAY.waiting);
    expect(ses.offerFreeSlot()).toEqual([]);
  });

  it('kui aega on palju, kutsub Maie korraga mitu, aga mitte rohkem kui mahub', () => {
    expect(Math.max(...playDay(DAYS[0], 20).offers)).toBeGreaterThan(1);
    for (const day of WORK_DAYS)
      for (const per of [10, 30, 50]) {
        const ses = new DaySession(Object.assign(newGame(1), { day: day.day }), { ...day, patients: day.patients.slice(0, 1).map((p) => ({ ...p, walkIn: undefined, remote: undefined })), alternates: [], calls: [] });
        if (!ses.canCallNext || ses.takeNoShow()) continue;
        ses.next();
        ses.advance(per);
        ses.decide('keeldu');
        const at = ses.minute;
        const added = ses.offerFreeSlot().length;
        expect(at + added * Math.max(SAME_DAY.minutes, at * SAME_DAY.margin)).toBeLessThanOrEqual(ses.visitsEnd);
        expect(added).toBeLessThanOrEqual(SAME_DAY.max);
      }
  });

  it('päeva lõpuks ootama jäänud vabale ajale kutsutu ei too trahvi ega uut aega', () => {
    const { s, ses, added } = playDay(DAYS[0], 30);
    expect(added.length).toBeGreaterThan(0);
    // Lisatu jääb ootesaali (teised on vastu võetud) ja kell jõuab nelja.
    const s2 = newGame(1);
    const ses2 = new DaySession(s2, DAYS[0]);
    for (let guard = 0; guard < 40; guard++) {
      ses2.offerFreeSlot();
      if (ses2.queue.length && ses2.queue.every((p) => ses2.isSameDay(p))) break;
      if (ses2.takeNoShow()) continue;
      const { patient } = ses2.next()!;
      ses2.advance(30);
      ses2.decide(patient.correct[0]);
    }
    expect(ses2.queue.some((p) => ses2.isSameDay(p))).toBe(true);
    ses2.advance(480);
    const r = ses2.finish();
    expect(r.citations).toEqual([]);
    expect(r.unseen).toBe(0);
    expect(r.sameDayLeft).toBeGreaterThan(0);
    expect(s2.rebooked.filter((b) => b.caseId.startsWith(FILLER_PREFIX))).toEqual([]);
    expect(ses.finish().citations).toEqual([]);
    expect(s.rebooked).toEqual([]);
  });

  it('õhtul on vabale ajale kutsutute kohta arvud: kõik nähtud, keegi ei mahtunud või mõlemad', () => {
    // `see`: mitu kutsutut arst vastu võtab, enne kui kell nelja jõuab.
    const evening = (see: number) => {
      const s = newGame(1);
      const ses = new DaySession(s, DAYS[0]);
      let invited = 0;
      for (let seen = 0, guard = 0; guard < 40; guard++) {
        // Teist korda ei kutsuta: loeb ainult esimene kutse.
        if (!invited) invited = ses.offerFreeSlot().length;
        if (!ses.queue.length || (ses.isSameDay(ses.queue[0]) && seen++ >= see)) break;
        if (ses.takeNoShow()) continue;
        const { patient } = ses.next()!;
        ses.advance(20);
        ses.decide(patient.correct[0]);
      }
      const stats = admissionStats(ses.finish());
      return { invited, stats: stats.filter((c) => ['free', 'later'].includes(c.id)).map((c) => c.text) };
    };
    const { invited, stats: none } = evening(0);
    expect(invited).toBeGreaterThan(1);
    expect(none).toEqual([t('evening.admit.later', { n: invited })]);
    expect(evening(1).stats).toEqual([t('evening.admit.free', { n: 1 }), t('evening.admit.later', { n: invited - 1 })]);
    expect(evening(invited).stats).toEqual([t('evening.admit.free', { n: invited })]);
  });

  it('ootesaalist ära saadetud kutsutu kohta ei lubata, et ta tuleb järgmisel tööpäeval', () => {
    const s = Object.assign(newGame(1), { day: 8 });
    const ses = new DaySession(s, { ...DAYS[7], patients: DAYS[7].patients.slice(0, 1).map((p) => ({ ...p, walkIn: undefined, remote: undefined })), alternates: [], calls: [] });
    while (ses.queue.length && !ses.isSameDay(ses.queue[0])) {
      if (ses.takeNoShow()) continue;
      ses.next();
      ses.advance(10);
      ses.decide('keeldu');
      ses.offerFreeSlot();
    }
    const r = ses.reschedule(0)!;
    expect(r).toMatchObject({ later: true });
    expect(ses.result.sameDayLeft).toBe(1);
    expect(admissionStats(ses.result).map((c) => c.text)).toEqual(expect.arrayContaining([t('evening.admit.later', { n: 1 }), t('evening.admit.rebooked', { n: 0 })]));
    expect(s.rebooked).toEqual([]);
  });

  it('rahulikus tempos ja kuulamise päeval lisapatsiente pole', () => {
    expect(sameDayPool(DAYS[0], { ...newGame(1), difficulty: 'rahulik' }, DAYS[0].patients)).toEqual([]);
    expect(sameDayPool(DAYS[29], newGame(1), DAYS[29].patients)).toEqual([]);
    expect(sameDayPool(DAYS[0], newGame(1), DAYS[0].patients)).toHaveLength(SAME_DAY.max);
  });

  it('sama päeva tulijad ei korda üksteise juttu; ka eile ja üleeile kuuldu ei tule kohe tagasi', () => {
    const lines = (c: PatientCase) => c.lines.map((l) => l.text);
    let repeats = 0;
    let all = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const s = newGame(seed);
      for (const day of WORK_DAYS) {
        const pool = sameDayPool(day, s, day.patients);
        expect(pool, `${day.day}`).toHaveLength(SAME_DAY.max);
        const today = pool.flatMap(lines);
        // Ka kuus kutsutut korraga: igaühel oma sõnad.
        expect(new Set(today).size, `seeme ${seed}, päev ${day.day}: ${today.join(' | ')}`).toBe(today.length);
        const old = new Set(s.history.filter((h) => h.day === day.day - 1).flatMap((h) => lines(findCase(h.caseId)!)));
        all += today.length;
        repeats += today.filter((x) => old.has(x)).length;
        for (const c of pool.slice(0, 3)) s.history.push({ day: day.day, caseId: c.id, stamp: c.correct[0], correct: true, overBudget: false, bribe: false });
      }
    }
    expect(repeats / all).toBeLessThan(0.05);
  });

  it('sama mängu jooksul ei tule sama inimene kaks korda ega kanna päris patsiendi nime', () => {
    const r = simulate({ ...STRATEGIES.find((x) => x.name.startsWith('perfect, fast'))!, thinkSec: 5 }, 3);
    const names = r.state.history.filter((h) => h.caseId.startsWith(FILLER_PREFIX) && !h.caseId.includes('~')).map((h) => findCase(h.caseId)!.name);
    expect(names.length).toBeGreaterThan(45);
    expect(new Set(names).size).toBe(names.length);
  });
});

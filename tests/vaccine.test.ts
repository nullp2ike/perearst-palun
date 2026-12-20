import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PatientCase } from '../src/content/types';
import { COST, COUNSEL_FEE, DaySession } from '../src/rules/session';
import { deliver, vaccineCase, WAIT_FLU } from '../src/rules/vaccine';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { newGame, type GameState } from '../src/state/gameState';

const find = (id: string) => {
  const day = DAYS.find((d) => d.patients.some((p) => p.id === id))!;
  return { day, p: day.patients.find((p) => p.id === id)! };
};

/** Päev, kus järjekorras on ainult see patsient. `vaccines`: doosid kapis pärast hommikust tarnet. */
function seat(id: string, vaccines?: number, s: GameState = newGame(0)) {
  const { day, p } = find(id);
  s.day = day.day;
  const ses = new DaySession(s, day);
  if (vaccines !== undefined) s.vaccines = vaccines;
  ses.queue.splice(0, ses.queue.length, p);
  const seated = ses.next()!.patient;
  return { s, ses, p, seated };
}

describe('vaktsiinikapp', () => {
  it('riskirühma patsient saab doosi kapist', () => {
    const { s, ses } = seat('d12-vaike', 2);
    const r = ses.decide('kinnita', 'ennetus');
    expect(r.verdict.correct).toBe(true);
    expect(r.vaccine).toBe('given');
    expect(s.vaccines).toBe(1);
  });

  it('tühja kapi korral on õige KEELDU ja patsient läheb ootenimekirja', () => {
    const { s, ses, seated } = seat('d15-ilse', 0);
    expect(seated.correct).toEqual(['keeldu']);
    const r = ses.decide('keeldu');
    expect(r.verdict.correct).toBe(true);
    expect(r.vaccine).toBe('waiting');
    expect(s.vaccineWaiting.map((w) => w.name)).toEqual(['Ilse Varik']);
  });

  it('tühja kapi korral on KINNITA viga', () => {
    const { s, ses } = seat('d15-ilse', 0);
    const r = ses.decide('kinnita', 'ennetus');
    expect(r.verdict.correct).toBe(false);
    expect(r.citation?.reason).toMatch(/kapp oli tühi/i);
    expect(s.vaccines).toBe(0);
  });

  it('mitte-riskirühmale antud doos on raisatud', () => {
    const { s, ses } = seat('d12-rein', 2);
    const r = ses.decide('kinnita', 'ennetus');
    expect(r.verdict.correct).toBe(false);
    expect(r.vaccine).toBe('wasted');
    expect(s.vaccines).toBe(1);
  });

  it('tarne tuleb päeva kohta üks kord ja ootenimekiri saab esimesena', () => {
    const s = newGame(0);
    s.vaccineSick = 'X'; // ootamise haigestumine on juba olnud
    s.vaccineWaiting.push({ name: 'A' }, { name: 'B', flag: 'leo_vaktsineeritud' });
    const day = DAYS[15];
    expect(day.vaccineDelivery).toBeGreaterThan(2);
    const d = deliver(s, day)!;
    expect(d.served).toEqual(['A', 'B']);
    expect(s.vaccines).toBe(day.vaccineDelivery! - 2);
    expect(s.flags).toContain('leo_vaktsineeritud');
    expect(s.month.prevention, 'ootenimekirjast antud doos on ennetus (kvaliteeditasu)').toBe(2);
    expect(deliver(s, day)).toBeUndefined();
    expect(s.vaccines).toBe(day.vaccineDelivery! - 2);
  });

  it('ootamise hind: üle öö oodanud riskirühma patsient jääb enne tarnet haigeks (kord mängus, loo tegelased mitte)', () => {
    const s = newGame(0);
    const list = s.listSize;
    s.vaccineWaiting.push({ name: 'Leo', flag: 'leo_vaktsineeritud' }, { name: 'A' }, { name: 'B' });
    const d = deliver(s, DAYS[15])!;
    expect(d.sick).toBe('A');
    expect(s.vaccineSick).toBe('A');
    expect(d.served).toEqual(['Leo', 'B']);
    expect(s.listSize).toBe(list + WAIT_FLU.listSize);
    s.vaccineWaiting.push({ name: 'C' });
    expect(deliver(s, DAYS[21])!.sick).toBeUndefined();
  });

  it('MegaApteegi kulleri doosid lähevad kohe ootenimekirjale', () => {
    const day = DAYS[13];
    const call = day.calls!.find((c) => c.options.some((o) => (o.effects?.vaccines ?? 0) > 0))!;
    const buy = call.options.findIndex((o) => (o.effects?.vaccines ?? 0) > 0);
    const s = newGame(0);
    s.day = day.day;
    const ses = new DaySession(s, day);
    s.vaccineWaiting.push({ name: 'Leo', flag: 'leo_vaktsineeritud' }, { name: 'A' });
    ses.answer(call, buy);
    expect(ses.courierServed).toEqual(['Leo', 'A']);
    expect(s.vaccineWaiting).toEqual([]);
    expect(s.vaccines).toBe(call.options[buy].effects!.vaccines! - 2);
    expect(s.flags).toContain('leo_vaktsineeritud');
    const no = call.options.findIndex((o) => !o.effects?.vaccines);
    ses.answer(call, no);
    expect(ses.courierServed).toEqual([]);
  });

  it('kes MegaApteegist ei osta, sellel jääb keegi ootenimekirjast haiglasse; ostjal mitte', () => {
    expect(simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, careful (30'))!).state.vaccineSick).toBeDefined();
    expect(simulate(STRATEGIES.find((x) => x.name.startsWith('perfect, buys MegaApteek'))!).state.vaccineSick).toBeUndefined();
  });

  it('juhtum ei muutu, kui kapis on doose või patsient pole riskirühmas', () => {
    const s = newGame(0);
    const ilse = find('d15-ilse').p;
    const rein = find('d12-rein').p;
    expect(vaccineCase(rein, s)).toBe(rein);
    s.vaccines = 1;
    expect(vaccineCase(ilse, s)).toBe(ilse);
  });
});

describe('vaktsiini pakkumine', () => {
  const hesitant = DAYS.flatMap((d) => d.patients).filter((p): p is PatientCase & Required<Pick<PatientCase, 'hesitant'>> => p.hesitant?.topic === 'vaktsiin');
  const index = (p: PatientCase, result: string) => p.hesitant!.options.findIndex((o) => o.result === result);

  it('veenev vastus: patsient saab doosi ja ei tule hiljem gripiga', () => {
    for (const p of hesitant) {
      const { s, ses } = seat(p.id, 1);
      const before = ses.minute;
      const r = ses.persuade(index(p, 'veendunud'))!;
      expect(r.vaccinated, p.id).toBe('now');
      expect(ses.minute - before).toBe(COST.persuade);
      expect(s.vaccines).toBe(0);
      expect(s.flags).toContain(p.hesitant.flag);
      // Gripiga visiit jääb ära.
      const later = DAYS.flatMap((d) => d.patients).find((q) => q.name === p.name && q.ifNotFlag === p.hesitant.flag);
      expect(later, `${p.id}: gripiga visiit`).toBeTruthy();
    }
  });

  it('tühja kapi korral läheb veendunud patsient ootenimekirja ja saab doosi järgmise tarnega', () => {
    const p = hesitant[0];
    const { s, ses } = seat(p.id, 0);
    expect(ses.persuade(index(p, 'veendunud'))!.vaccinated).toBe('waiting');
    expect(s.flags).not.toContain(p.hesitant.flag);
    deliver(s, DAYS[15]);
    expect(s.flags).toContain(p.hesitant.flag);
  });

  it('ärritav vastus solvab, neutraalne ei muuda midagi; pakkuda saab üks kord', () => {
    for (const p of hesitant) {
      const { s, ses } = seat(p.id, 3);
      const list = s.listSize;
      const r = ses.persuade(index(p, 'arritatud'))!;
      expect(r.vaccinated).toBeUndefined();
      expect(s.listSize, p.id).toBeLessThan(list);
      expect(s.vaccines).toBe(3);
      expect(ses.canPersuade).toBe(false);
      expect(ses.persuade(index(p, 'veendunud'))).toBeUndefined();

      const n = seat(p.id, 3);
      const flags = [...n.s.flags];
      expect(n.ses.persuade(index(p, 'neutraalne'))!.vaccinated).toBeUndefined();
      expect(n.s.flags).toEqual(flags);
    }
  });

  it('vaktsiini saab pakkuda ainult kartvale patsiendile', () => {
    const { ses } = seat('d12-vaike', 3);
    expect(ses.canPersuade).toBe(false);
    expect(ses.persuade(0)).toBeUndefined();
  });
});

describe('eluviisi nõustamine', () => {
  const counselled = DAYS.flatMap((d) => d.patients).filter((p) => p.hesitant && p.hesitant.topic !== 'vaktsiin');
  const index = (p: PatientCase, result: string) => p.hesitant!.options.findIndex((o) => o.result === result);

  it('on mitmel teemal ja reegel tuleb enne esimest juhtumit', () => {
    expect(new Set(counselled.map((p) => p.hesitant!.topic)).size).toBeGreaterThanOrEqual(4);
    const first = Math.min(...counselled.map((p) => find(p.id).day.day));
    expect(DAYS[first - 1].memo.some((m) => m.includes('💬'))).toBe(true);
  });

  it('võtab aega ja Tervisekassa maksab iga vastuse korral; veendunu saab lipu, ärritunu solvub; doose ei kulu', () => {
    for (const p of counselled)
      for (const result of ['veendunud', 'neutraalne', 'arritatud']) {
        const { s, ses } = seat(p.id, 2);
        const [minute, fees, list] = [ses.minute, ses.result.serviceFees, s.listSize];
        expect(ses.persuade(index(p, result))!.vaccinated).toBeUndefined();
        expect(ses.minute - minute).toBe(COST.counsel);
        expect(ses.result.serviceFees - fees).toBe(COUNSEL_FEE);
        expect(s.flags.includes(p.hesitant!.flag), `${p.id} ${result}`).toBe(result === 'veendunud');
        expect(s.listSize < list, `${p.id} ${result}`).toBe(result === 'arritatud');
        expect(s.vaccines).toBe(2);
      }
  });
});

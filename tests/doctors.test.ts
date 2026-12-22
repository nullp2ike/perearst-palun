// Arstide tugevused ja nõrkused (src/rules/doctors.ts): iga arv mõjub mängus ja on tekstis sama.
import { describe, expect, it, vi } from 'vitest';
import { DAYS } from '../src/content/days';
import { DOCTORS, DOCTOR_LOOKS } from '../src/content/doctor';
import { needsAudit } from '../src/rules/audit';
import { DOCTOR_IDS, PERKS, withDoctor, type DoctorId } from '../src/rules/doctors';
import { applyFamily, dailyExpenses, poachingLoss } from '../src/rules/economy';
import { maieLevel } from '../src/rules/maie';
import { COST, DaySession } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { addTrust, newGame } from '../src/state/gameState';

vi.setConfig({ testTimeout: 60_000 });
const as = (id: DoctorId, day = 1) => ({ ...withDoctor(newGame(), id), day });
/** Laud, kus on ainult see patsient (`pick`). */
const desk = (id: DoctorId | undefined, day: number, pick: (p: (typeof DAYS)[number]['patients'][number]) => boolean) => {
  const d = DAYS[day - 1];
  const s = id ? as(id, day) : { ...newGame(), day };
  const ses = new DaySession(s, { ...d, patients: [d.patients.find(pick)!], alternates: [], calls: [], twist: undefined });
  ses.next();
  return ses;
};

describe('arstid', () => {
  it('igal arstil on pilt, nimi, tugevus ja nõrkus; kaks on kohe valitavad', () => {
    expect(DOCTOR_LOOKS).toHaveLength(DOCTOR_IDS.length);
    expect(new Set(DOCTORS.map((d) => d.name)).size).toBe(DOCTOR_IDS.length);
    expect(DOCTORS.filter((d) => !d.unlock).map((d) => d.id)).toEqual(['kuulaja', 'kiire']);
  });

  it('nimed ei lähe segi ühegi patsiendiga', () => {
    const cast = new Set(DAYS.flatMap((d) => [...d.patients, ...(d.alternates ?? [])].map((p) => p.name)));
    for (const d of DOCTORS) expect(cast.has(d.name), d.name).toBe(false);
  });

  it('arvud tekstis on samad mis reeglites', () => {
    const text = (id: DoctorId) => { const d = DOCTORS.find((x) => x.id === id)!; return `${d.perk} ${d.con}`; };
    for (const [id, keys] of [['kuulaja', ['followUpMinutes']], ['keeled', ['studyLoan']], ['valve', ['dailyBurnout', 'auditAt']], ['audiitor', ['auditAt']], ['kohalik', ['smallTalk']]] as [DoctorId, (keyof (typeof PERKS)[DoctorId])[]][])
      for (const k of keys) expect(text(id), `${id}: ${k}`).toMatch(new RegExp(`\\b${PERKS[id][k]}\\b`));
  });

  it('kuulaja: kaks erinevat küsimust, kumbki 3 minutit; uuring kolmandiku aeglasem', () => {
    const ses = desk('kuulaja', 2, (p) => (p.followUps?.length ?? 0) >= 3);
    expect(ses.askFollowUp(0)).toBeDefined();
    expect(ses.askFollowUp(0)).toBeUndefined();
    expect(ses.askFollowUp(1)).toBeDefined();
    expect(ses.askFollowUp(2)).toBeUndefined();
    expect(ses.minute).toBe(6);
    expect(ses.toolMinutes('kraadiklaas')).toBe(COST.tool + 1);
  });

  it('kiire: uuring poole kiirem, hoiatusi üks vähem', () => {
    const a = desk('kiire', 2, () => true);
    const b = desk(undefined, 2, () => true);
    expect(a.toolMinutes('kraadiklaas')).toBeLessThan(b.toolMinutes('kraadiklaas'));
    const wrong = (ses: DaySession) => ses.decide(ses.current!.correct[0] === 'keeldu' ? 'kinnita' : 'keeldu').citation!.warningsLeft;
    expect(wrong(b)! - wrong(a)!).toBe(1);
  });

  it('keelteoskaja: vene keelt ei pea tõlkima, muud keeled küll; laen on arvel', () => {
    const day = DAYS.find((d) => d.patients.some((p) => p.language === 'vene'))!;
    const ses = desk('keeled', day.day, (p) => p.language === 'vene');
    expect(ses.translator).toBe('ise');
    expect(ses.canTranslate).toBe(false);
    expect(dailyExpenses(as('keeled')).find((l) => l.id === 'oppelaen')?.amount).toBe(-4);
    expect(dailyExpenses(newGame()).some((l) => l.id === 'oppelaen')).toBe(false);
  });

  it('valve ja audiitor: auditi piir, läbipõlemine ja Maie usaldus', () => {
    expect(needsAudit({ ...as('valve'), auditRisk: 35 })).toBe(true);
    expect(needsAudit({ ...as('audiitor'), auditRisk: 64 })).toBe(false);
    const s = as('valve');
    applyFamily(s, { toit: true, kute: true, rohud: true });
    expect(s.burnout).toBe(13);
    const a = as('audiitor');
    expect(a.trust).toBe(0);
    addTrust(a, 4);
    expect(a.trust).toBe(2);
    addTrust(a, -2);
    expect(a.trust).toBe(0);
  });

  it('kohalik: pool ülemeelitamisest, Maie on kohe kolleeg, jutt võtab aega', () => {
    expect(poachingLoss(as('kohalik'), 20, 0)).toBe(10);
    expect(maieLevel(as('kohalik'))).toBe(1);
    expect(desk('kohalik', 2, () => true).minute).toBe(2);
  });

  it('iga arstiga jõuab hoolikas mängija kuu lõpuni', () => {
    const st = STRATEGIES.find((x) => x.name.startsWith('perfect, careful (30'))!;
    for (const id of DOCTOR_IDS) for (const seed of [1, 2, 3]) expect(simulate(st, seed, { doctor: id }).ending, `${id}, seeme ${seed}`).toBe('jatkub');
  });
});

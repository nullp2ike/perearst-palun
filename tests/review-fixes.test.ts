import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { endingText, ENDINGS } from '../src/content/endings';
import { applyAudit } from '../src/rules/audit';
import { applyFamily, checkEnding, dailyExpenses } from '../src/rules/economy';
import { settleEvening } from '../src/rules/evening';
import { claimsFor, HearingSession } from '../src/rules/hearing';
import { DaySession } from '../src/rules/session';
import { isAcute, rebookedCases } from '../src/rules/reschedule';
import { newGame, type GameState } from '../src/state/gameState';

const withFlags = (...flags: string[]): GameState => ({ ...newGame(), flags });

describe('ülevaatuse parandused', () => {
  it('külmast haigeks jäänud laps ei parane samal ööl tasuta; järgmisel õhtul on rohud arvel', () => {
    const s = newGame();
    applyFamily(s, { kute: false, toit: true, rohud: true });
    applyFamily(s, { kute: false, toit: true, rohud: true });
    expect(s.family.childSick).toBe(true);
    expect(dailyExpenses(s).some((l) => l.id === 'rohud')).toBe(true);
    applyFamily(s, { kute: true, toit: true, rohud: true });
    expect(s.family.childSick).toBe(false);
  });

  it('kõne ifNotFlag: kes hiljem keeldus, ei saa päeval 26 „te ütlesite, et kaalute" kõnet', () => {
    const d26 = DAYS.find((d) => d.day === 26)!;
    const calls = (s: GameState) => (new DaySession(s, d26) as unknown as { calls: unknown[] }).calls;
    const considering = d26.calls.find((c) => c.ifFlag === 'loobumine_kaalumisel')!;
    expect(calls(withFlags('loobumine_kaalumisel'))).toContain(considering);
    expect(calls(withFlags('loobumine_kaalumisel', 'keeldus_loobumast'))).not.toContain(considering);
  });

  it('hiljem keeldunu: lõpp ei ütle, et allkirjastasid, ja „kaalumise" rünnakut ei tule', () => {
    const flags = ['loobumine_kaalumisel', 'keeldus_loobumast'];
    expect(endingText(ENDINGS.piirang_kaob, flags)).not.toMatch(/allkirjastasid/);
    expect(claimsFor(withFlags(...flags)).map((c) => c.id)).not.toContain('kaalumine');
    expect(claimsFor(withFlags('loobumine_kaalumisel')).map((c) => c.id)).toContain('kaalumine');
  });

  it('Leidat ei saa tunnistajaks kutsuda, kui ta müüs', () => {
    const wit = (s: GameState) => new HearingSession(s).availableWitnesses().map((w) => w.id);
    expect(wit(withFlags('leida_liitlane'))).toContain('leida');
    expect(wit(withFlags('leida_liitlane', 'leida_myys'))).not.toContain('leida');
    expect(endingText(ENDINGS.piirang_jaab_labipolenud, ['leida_myys'])).not.toMatch(/Leida/);
  });

  it('päeva alguse raha jääb õhtuse arve jaoks meelde', () => {
    const s = newGame();
    const ses = new DaySession(s, DAYS[0]);
    expect(ses.result.startMoney).toBe(s.money);
  });
});

describe('teine ülevaatus', () => {
  const audit = (kind: 'altkaemaks' | 'vale_otsus' | null) => ({
    outcomes: kind ? [{ finding: { kind } as never, outcome: 'admitted' as const }] : [],
    fines: 0,
    points: 0,
    limit: 4,
    revoked: false,
  });

  it('reedel 100% läbipõlemine lõpetab mängu enne, kui nädalavahetus seda vähendab', () => {
    const s = newGame();
    s.burnout = 99;
    const friday = DAYS.find((d) => d.day === 5)!;
    const r = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 0, log: [] };
    settleEvening(s, friday, r, { kute: true, toit: true, rohud: true }, new Set());
    expect(checkEnding(s)).toBe('labipolemine');
  });

  it('kehtib viimase auditi otsus: puhast akti ja leide ei ole korraga', () => {
    const s = newGame();
    applyAudit(s, audit(null));
    expect(s.flags).toContain('audit_puhas');
    applyAudit(s, audit('vale_otsus'));
    expect(s.flags).toContain('audit_leiti');
    expect(s.flags).not.toContain('audit_puhas');
  });

  it('altkäemaksu lõputekst ainult siis, kui viimane audit leidis altkäemaksu', () => {
    const s = newGame();
    applyAudit(s, audit('altkaemaks'));
    expect(s.flags).toContain('audit_altkaemaks');
    applyAudit(s, audit('vale_otsus'));
    expect(s.flags).not.toContain('audit_altkaemaks');
  });
});

it('enne otsust võetud kink jääb ajalukku ka siis, kui arst lahkub kõne peale', () => {
  const briber = DAYS.flatMap((d) => d.patients).find((p) => p.bribe && !p.bribe.small && !p.ifFlag && !p.ifNotFlag)!;
  const leave = DAYS.flatMap((d) => d.calls).find((c) => c.options.some((o) => o.endsDay))!;
  const day = { ...DAYS[2], patients: [briber], calls: [{ ...leave, ifFlag: undefined, atMinute: 0 }] };
  const s = newGame();
  const ses = new DaySession(s, day);
  expect(ses.next()?.patient.id).toBe(briber.id);
  ses.takeBribe();
  ses.advance(1);
  const call = ses.pickUp()!;
  expect(call).toBeTruthy();
  ses.answer(call, call.options.findIndex((o) => o.endsDay));
  expect(s.history).toEqual([expect.objectContaining({ caseId: briber.id, bribe: true })]);
});

describe('vigade otsingu parandused', () => {
  const all = DAYS.flatMap((day) => day.patients.map((p) => ({ day, p })));
  const seatOnly = (s: GameState, id: string) => {
    const { day, p } = all.find((x) => x.p.id === id)!;
    s.day = day.day;
    const ses = new DaySession(s, day);
    ses.queue.splice(0, ses.queue.length, p);
    return { ses, arrival: ses.next()! };
  };

  it('riskirühm saab doosi ka siis, kui diagnoos läks valesti', () => {
    const s = newGame(0);
    s.vaccines = 2;
    const { ses } = seatOnly(s, 'd12-vaike');
    const r = ses.decide('kinnita', 'terve');
    expect(r.verdict.correct).toBe(false);
    expect(r.vaccine).toBe('given');
    expect(s.month.prevention).toBe(1);
  });

  it('korduv tegelane on tuttav juba esimesel tagasitulekul', () => {
    const back = all.find(({ p }) => p.recurring && all.some((x) => x.p.name === p.name && !x.p.recurring && x.day.day < all.find((y) => y.p === p)!.day.day))!;
    const first = all.find((x) => x.p.name === back.p.name && !x.p.recurring)!;
    const s = newGame(0);
    seatOnly(s, first.p.id);
    expect(seatOnly(s, back.p.id).arrival.returning).toBe(true);
  });

  it('kõne peale lahkudes ei korra laua taga olnud patsient homme saabumise mõju ega kinki', () => {
    const day = DAYS.find((d) => d.calls?.some((c) => c.options.some((o) => o.endsDay)) && d.day >= 4)!;
    const call = day.calls!.find((c) => c.options.some((o) => o.endsDay))!;
    const s = newGame(0);
    s.day = day.day;
    const ses = new DaySession(s, day);
    const p = ses.next()!.patient;
    ses.answer(call, call.options.findIndex((o) => o.endsDay));
    ses.finish();
    const entry = s.rebooked.find((r) => r.caseId === p.id);
    if (isAcute(p, day.date)) return expect(entry).toBeUndefined();
    expect(entry?.started).toBe(true);
    const next = DAYS[day.day];
    const back = rebookedCases(s, next).find((r) => r.original.id === p.id)!;
    expect(back.patient.onArrive).toBeUndefined();
    expect(back.patient.bribe).toBeUndefined();
  });

  it('E-KONSULT ei nõua diagnoosi (laud ei küsi seda)', () => {
    const c = all.find(({ p }) => p.correct.includes('ekonsult'))!;
    const s = newGame(0);
    const { ses } = seatOnly(s, c.p.id);
    expect(ses.decide('ekonsult').verdict.correct).toBe(true);
  });
});

describe('teise ülevaatuse parandused', () => {
  it('ilma ajata tulijat ei saa pärast uste sulgemist enam „vastu" võtta', () => {
    const d12 = DAYS.find((d) => d.day === 12)!;
    const ses = new DaySession(newGame(0), { ...d12, calls: [] });
    ses.next();
    ses.advance(60); // Õie jõuab ootesaali, kui laua taga on patsient
    ses.advance(ses.visitsEnd);
    expect(ses.visitsClosed).toBe(true);
    ses.decide('keeldu', 'terve');
    expect(ses.walkInWaiting).toBeUndefined();
    expect(ses.triage('vastu')).toBeUndefined();
  });

  it('ületunnikell ei hüppa tagasi, kui viimane kiri on vastatud', () => {
    const d22 = DAYS.find((d) => d.day === 22)!;
    const ses = new DaySession(newGame(0), { ...d22, calls: [] });
    expect(ses.hasInbox).toBe(true);
    ses.advance(ses.dayLength + 10);
    while (ses.canOpenMessage) {
      ses.openMessage();
      ses.decide('keeldu');
    }
    expect(ses.hasInbox).toBe(true);
  });

  it('Hilda suri: lõpp ei luba temalt moosi', () => {
    const text = endingText(ENDINGS.piirang_kaob, ['hilda_suri']);
    expect(text).not.toContain('Hilda');
    expect(endingText(ENDINGS.loobusid, ['hilda_suri'])).not.toContain('Hilda');
  });
});

describe('kolmanda ülevaatuse parandused', () => {
  it('pooleli kuulamine jätkub salvestatud vastustest (uuesti laadimine ei lase kuulamist uuesti teha)', () => {
    const s = withFlags();
    const first = new HearingSession(s);
    first.present({ kind: 'silent' });
    first.present({ kind: 'silent' });
    s.hearingAnswers = [{ kind: 'silent' }, { kind: 'silent' }];
    const again = new HearingSession(s);
    expect(again.result().outcomes.length).toBe(2);
    expect(again.current).toBe(first.current);
  });

  it('sobimatu kuulamise salvestus ei murra kuulamist', () => {
    const s = withFlags();
    s.hearingAnswers = [{ kind: 'evidence', id: 'pole-olemas' }];
    const ses = new HearingSession(s);
    expect(ses.result().outcomes.length).toBe(0);
    expect(s.hearingAnswers).toBeUndefined();
  });

  it('ära saadetud ägeda murega tulija on abita jäänud, mitte „sai aja"', () => {
    const d12 = DAYS.find((d) => d.day === 12)!;
    const ses = new DaySession(newGame(0), { ...d12, calls: [] });
    ses.advance(45);
    const r = ses.triage('aeg')!;
    expect(r.citation).toBeDefined();
    expect(ses.result.unseen).toBe(1);
  });
});

describe('õhtu: arsti nägu', () => {
  it('nägu läheb läbipõlemisega kurvemaks', async () => {
    const { burnoutMood } = await import('../src/scenes/evening');
    expect([0, 30, 60, 80, 95].map(burnoutMood)).toEqual(['roomus', 'rahulik', 'kurb', 'arev', 'haige']);
  });
});

describe('sisu pisiparandused', () => {
  it('päev 3: blogipostitus Marta MRT-st on pakkumisel ainult siis, kui Marta käis vastuvõtul', async () => {
    const { availableActions } = await import('../src/rules/evening');
    const d3 = DAYS.find((d) => d.day === 3)!;
    const ids = (s: GameState) => availableActions(d3, s).map((a) => a.id);
    expect(ids(withFlags())).not.toContain('d3-blogi');
    expect(ids(withFlags('marta_nahtud'))).toContain('d3-blogi');
    // Iga tempel, mille Marta võib saada, märgib ta nähtuks.
    const marta = d3.patients.find((p) => p.id === 'd3-marta')!;
    for (const stamp of ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'] as const) expect(marta.onStamp?.[stamp]?.flag).toBe('marta_nahtud');
  });
});

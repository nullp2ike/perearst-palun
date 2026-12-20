// Erilised päevad: elektrikatkestus, haige õde ja Tervisekassa kontrollija.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { DayContent, PatientCase } from '../src/content/types';
import { COST, DaySession } from '../src/rules/session';
import { ledger } from '../src/rules/evening';
import { SICK_TOOLS, TWIST, TWISTS } from '../src/rules/twist';
import { NURSE } from '../src/rules/economy';
import { newGame } from '../src/state/gameState';
import { t } from '../src/i18n';

const dayOf = (tw: string) => DAYS.find((d) => d.twist === tw)!;
/** Tänane päev ilma kõnede ja tulijateta (kell liigub ainult testi käsul). */
const quiet = (d: DayContent): DayContent => ({ ...d, calls: [], patients: d.patients.filter((p) => !p.walkIn && !p.remote) });
const session = (d: DayContent) => {
  const s = newGame(0);
  s.day = d.day;
  return { s, ses: new DaySession(s, quiet(d)) };
};
const wrongStamp = (c: PatientCase) => (c.correct.includes('kinnita') ? 'keeldu' : 'kinnita');

describe('erilised päevad: sisu', () => {
  it('igal erilisel päeval on oma päev ja igaüks on mängus täpselt üks kord', () => {
    expect(DAYS.filter((d) => d.twist).map((d) => d.twist).sort()).toEqual([...TWISTS].sort());
    for (const d of DAYS.filter((x) => x.twist)) expect(d.digilugu, `päev ${d.day}`).toBe(true);
  });

  it('Maie haigus on enne päeva, mil ta võib MegaKliinikusse minna', () => {
    const leaves = DAYS.find((d) => d.calls.some((c) => [...c.options.map((o) => o.effects), c.ignore.effects].some((e) => e?.flag === 'maie_lahkus')))!;
    expect(dayOf('ode_haige').day).toBeLessThan(leaves.day);
  });

  it('haige õe päeval on õe tavalised mõõtmised olemas', () => {
    for (const tool of SICK_TOOLS) expect(dayOf('ode_haige').tools).toContain(tool);
  });

  it('elekter tuleb tagasi enne vastuvõtu lõppu', () => {
    const d = dayOf('elekter');
    expect(TWIST.powerBackAt).toBeLessThan(new DaySession(newGame(0), d).visitsEnd);
  });
});

describe('elektrikatkestus', () => {
  it('digilugu ei tööta enne keskpäeva; paberkaart võtab aega ja kehtib ainult sellele patsiendile', () => {
    const { ses } = session(dayOf('elekter'));
    ses.next();
    expect(ses.powerOut).toBe(true);
    expect(ses.recordVisible).toBe(false);
    const before = ses.minute;
    expect(ses.fetchPaperCard()).toBe(true);
    expect(ses.minute - before).toBe(TWIST.paperCard);
    expect(ses.recordVisible).toBe(true);
    expect(ses.canFetchPaperCard).toBe(false);
    expect(ses.fetchPaperCard()).toBe(false);
    ses.decide(ses.current!.correct[0]);
    ses.next();
    expect(ses.recordVisible).toBe(false);
  });

  it('kell 12 tuleb elekter tagasi üks kord, ka siis, kui telefon heliseb', () => {
    const d = dayOf('elekter');
    const s = newGame(0);
    const ses = new DaySession(s, { ...quiet(d), calls: [{ ...d.calls[0], ifFlag: undefined, ifNotFlag: undefined, atMinute: TWIST.powerBackAt - 5 }] });
    expect(ses.advance(TWIST.powerBackAt - 5).map((e) => e.kind)).toContain('ring');
    const events = ses.advance(10);
    expect(events.filter((e) => e.kind === 'power')).toHaveLength(1);
    expect(ses.advance(10).some((e) => e.kind === 'power')).toBe(false);
    expect(ses.powerOut).toBe(false);
    ses.next();
    expect(ses.recordVisible).toBe(true);
    expect(ses.canFetchPaperCard).toBe(false);
    expect(ses.result.log).toContain(t('twist.elekter.log'));
  });

  it('teistel päevadel digilugu töötab ja paberkaarti ei tooda', () => {
    const { ses } = session(DAYS.find((d) => d.digilugu && !d.twist)!);
    ses.next();
    expect(ses.recordVisible).toBe(true);
    expect(ses.canFetchPaperCard).toBe(false);
  });
});

describe('Maie on haige', () => {
  it('laua taga on asendusõde: uus aeg võtab kaks korda kauem, mõõtmine kauem, tõlgib telefon', () => {
    const d = dayOf('ode_haige');
    const { ses } = session(d);
    expect(ses.nurseAway).toBe(true);
    expect(ses.maieLeft).toBe(false);
    expect(ses.triageCost).toBe(COST.triage * TWIST.sickTriageFactor);
    ses.next();
    let before = ses.minute;
    ses.useTool('vererohk');
    expect(ses.minute - before).toBe(COST.tool + TWIST.sickToolExtra);
    before = ses.minute;
    ses.useTool('stetoskoop');
    expect(ses.minute - before).toBe(COST.tool);
    const foreign = { ...ses.current!, language: 'vene' as const };
    ses.current = foreign;
    expect(ses.translator).toBe('telefon');
  });

  it('päev maksab agentuuritasu ja väsitab rohkem; õhtune arve näitab seda eraldi', () => {
    const d = dayOf('ode_haige');
    const { s, ses } = session(d);
    const b = s.burnout;
    const r = ses.finish();
    expect(r.agencyFee).toBe(TWIST.agencyFee);
    expect(s.burnout).toBe(b + TWIST.sickBurnout);
    expect(TWIST.sickBurnout).toBe(NURSE.agencyBurnout);
    const line = ledger(s, r, d).expenses.find((l) => l.id === 'asendus');
    expect(line?.amount).toBe(-TWIST.agencyFee);
  });

  it('tavapäeval on Maie tööl', () => {
    const { ses } = session(DAYS.find((d) => d.day === 13)!);
    expect(ses.nurseAway).toBe(false);
    expect(ses.triageCost).toBe(COST.triage);
    expect(ses.finish().agencyFee).toBeUndefined();
  });
});

describe('Tervisekassa kontrollija', () => {
  it('iga vastuvõtu viga maksab kohe trahvi (ka esimene) ja tõstab auditiriski', () => {
    // Sama viga sama patsiendiga ilma kontrollijata: vahe on kontrollija mõju.
    const { s: plain, ses: normal } = session({ ...dayOf('kontroll'), twist: undefined });
    normal.next();
    const plainFine = normal.decide(wrongStamp(normal.current!)).citation?.fine;
    const { s, ses } = session(dayOf('kontroll'));
    ses.next();
    const r = ses.decide(wrongStamp(ses.current!));
    expect(plainFine).toBe(0);
    expect(r.citation?.fine).toBe(TWIST.inspectorFine);
    expect(s.auditRisk).toBe(plain.auditRisk + TWIST.inspectorRisk);
    // Ootesaali jäänud ägedad patsiendid on päeva lõpus samuti vead (kontrollija paneb needki kirja).
    ses.finish();
    expect(ses.result.inspection).toBe('dirty');
    expect(s.auditRisk).toBeGreaterThanOrEqual(plain.auditRisk + TWIST.inspectorRisk);
  });

  it('päev ilma veata alandab auditiriski', () => {
    const { s, ses } = session(dayOf('kontroll'));
    s.auditRisk = 30;
    while (ses.canCallNext) {
      ses.next();
      ses.decide(ses.current!.correct[0], ses.current!.diagnosis);
    }
    const r = ses.finish();
    expect(r.citations).toEqual([]);
    expect(r.inspection).toBe('clean');
    expect(s.auditRisk).toBe(30 + TWIST.cleanAudit);
  });

  it('tavapäeval on kaks esimest viga trahvita', () => {
    const { ses } = session(DAYS.find((d) => d.day === 17)!);
    ses.next();
    expect(ses.decide(wrongStamp(ses.current!)).citation?.fine).toBe(0);
  });
});

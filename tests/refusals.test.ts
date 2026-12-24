// Keeldumise põhjus: igal keeldumisel on õige põhjus, mis on sel päeval valikus.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { REFUSAL_LABEL, refusalChoices, refusalReasons, REFUSALS } from '../src/content/refusals';
import { fillerCase } from '../src/content/sameDay';
import { allCases } from '../src/rules/alternates';
import { DaySession, REFUSAL_RISK } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const all = DAYS.flatMap((d) => allCases(d).map((c) => ({ d, c })));

describe('keeldumise põhjused', () => {
  it('igal juhtumil, kus KEELDU on õige, on põhjus ja muudel ei ole', () => {
    const refused = all.filter(({ c }) => c.correct.includes('keeldu')).map(({ c }) => c.id);
    expect(Object.keys(REFUSALS).sort()).toEqual([...refused].sort());
    for (const day of DAYS)
      for (let i = 0; i < 30; i++) {
        const c = fillerCase(day, `1.${i}`);
        expect(refusalReasons(c).length > 0, c.id).toBe(c.correct.includes('keeldu'));
      }
  });

  it('kõik õiged põhjused on sel päeval valikus ja iga päev on vähemalt üks vale valik', () => {
    for (const { d, c } of all) {
      const reasons = refusalReasons(c);
      for (const r of reasons) expect(refusalChoices(d.day), `${c.id}: ${r}`).toContain(r);
      if (reasons.length) expect(refusalChoices(d.day).length, c.id).toBeGreaterThan(reasons.length);
    }
  });

  const refuse = (id: string, reason?: Parameters<DaySession['decide']>[2]) => {
    const { d, c } = all.find((x) => x.c.id === id)!;
    const s = { ...newGame(), day: d.day };
    const ses = new DaySession(s, { ...d, patients: [c], alternates: [], calls: [], twist: undefined });
    ses.next();
    const risk = s.auditRisk;
    const out = ses.decide('keeldu', undefined, reason);
    return { out, risk: s.auditRisk - risk, log: ses.result.log.map((l) => l.text).join(' '), record: s.history[0] };
  };

  it('vale põhjus: otsus on ikka õige ja trahvita, aga auditirisk kasvab ja õhtul selgitatakse', () => {
    const r = refuse('d2-marko', 'ohtlik');
    expect(r.out.verdict.correct).toBe(true);
    expect(r.out.citation).toBeUndefined();
    expect(r.risk).toBe(REFUSAL_RISK);
    expect(r.log).toContain(REFUSAL_LABEL.terve);
    expect(r.record.refusal).toBe('ohtlik');
  });

  it('õige põhjus, ka teine õige põhjus ja otsus ilma põhjuseta: midagi ei juhtu', () => {
    for (const r of [refuse('d2-marko', 'terve'), refuse('d2-endel', 'tingimus'), refuse('d2-marko')]) {
      expect(r.risk).toBe(0);
      expect(r.log).not.toContain(REFUSAL_LABEL.terve);
    }
  });

  it('vale keeldumise juures põhjust ei hinnata: selle eest on juba hoiatus', () => {
    const r = refuse('d2-sander', 'ohtlik');
    expect(r.out.citation).toBeDefined();
    expect(r.log).not.toContain(REFUSAL_LABEL.ohtlik);
  });
});

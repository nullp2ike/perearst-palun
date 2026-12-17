import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { allLinks, CONDITIONS, HELPLINES, type ConditionId } from '../src/content/mentalHealth';
import { fundCost, referralKind } from '../src/rules/evaluate';

/** Lingid viivad ainult kontrollitud allikatele (vt docs/CONTENT.md „Vaimne tervis"). */
const HOSTS = ['peaasi.ee', 'www.lasteabi.ee', 'www.palunabi.ee', 'eludementsusega.ee', 'www.terviseportaal.ee'];
const cases = DAYS.flatMap((d) => d.patients);

describe('vaimse tervise teatmik', () => {
  it('lingid on https ja lubatud allikatel', () => {
    for (const l of allLinks()) {
      const u = new URL(l.url);
      expect(u.protocol, l.url).toBe('https:');
      expect(HOSTS, l.url).toContain(u.hostname);
      expect(l.label.trim(), l.url).not.toBe('');
    }
  });

  it('igal abitelefonil on number, kellaajad ja allikas', () => {
    for (const h of HELPLINES) {
      expect(h.number, h.id).toMatch(/^[\d ]+$/);
      expect(h.hours.trim(), h.id).not.toBe('');
      expect(HOSTS, h.id).toContain(new URL(h.source).hostname);
    }
    expect(HELPLINES.map((h) => h.number)).toEqual(expect.arrayContaining(['112', '116 123', '116 111']));
  });

  it('iga teema tuleb mängus vähemalt ühe patsiendiga ette', () => {
    const used = new Set(cases.map((c) => c.condition).filter(Boolean));
    for (const id of Object.keys(CONDITIONS) as ConditionId[]) expect(used.has(id), id).toBe(true);
  });

  it('saatekiri vaimse tervise õele või psühholoogile on tasuta', () => {
    const vaimne = cases.filter((c) => c.referral === 'vaimne');
    expect(vaimne.length).toBeGreaterThanOrEqual(4);
    for (const c of vaimne) {
      expect(c.correct, c.id).toContain('saatekiri');
      expect(referralKind(c)).toBe('vaimne');
      expect(fundCost(c, 'saatekiri'), c.id).toBe(0);
    }
  });
});

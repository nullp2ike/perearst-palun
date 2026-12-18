// Käsiraamatu „Päriselus" lingid: päris allikad, mis ilmuvad koos teemaga.
import { describe, expect, it } from 'vitest';
import { REAL_LIFE, realLifeFor } from '../src/content/realLife';
import { DAYS } from '../src/content/days';

describe('päriselu lingid', () => {
  it('on https-aadressid, igaüks üks kord, ja mängupäevade sees', () => {
    expect(new Set(REAL_LIFE.map((l) => l.url)).size).toBe(REAL_LIFE.length);
    for (const l of REAL_LIFE) {
      expect(l.url).toMatch(/^https:\/\//);
      expect(l.from).toBeGreaterThanOrEqual(1);
      expect(l.from).toBeLessThanOrEqual(DAYS.length);
    }
  });

  it('esimesel päeval on töövõimetuslehe juhised, hiljem tuleb juurde', () => {
    expect(realLifeFor(1).some((l) => l.url.includes('toovoimetusleht'))).toBe(true);
    expect(realLifeFor(DAYS.length).length).toBe(REAL_LIFE.length);
    expect(realLifeFor(1).length).toBeLessThan(realLifeFor(DAYS.length).length);
  });
});

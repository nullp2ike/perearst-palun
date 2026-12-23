import { describe, expect, it } from 'vitest';
import { patientSvg } from '../src/art/patient';
import { DAYS } from '../src/content/days/index';
import { allCases } from '../src/rules/alternates';
import { MOODS, REACTIONS, moodOf, reactionTo } from '../src/content/moods';

const patients = DAYS.flatMap((d) => d.patients);

describe('patsiendi portree', () => {
  it('iga meeleolu kuulub olemasolevale patsiendile', () => {
    const ids = new Set(DAYS.flatMap(allCases).map((p) => p.id));
    expect([...Object.keys(MOODS), ...Object.keys(REACTIONS)].filter((id) => !ids.has(id))).toEqual([]);
  });

  it('korraga ekraanil olevate nägude id-d ei kattu', () => {
    const svg = patients.slice(0, 20).map((p) => patientSvg(p.look, { mood: moodOf(p) })).join('');
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(ref);
  });

  it('liigub ainult siis, kui seda küsitakse', () => {
    const look = patients[0].look;
    expect(patientSvg(look)).not.toContain('class="pt-');
    expect(patientSvg(look, { animate: true })).toContain('pt-blink');
  });

  it('nägu pärast otsust järgib patsiendi vastust', () => {
    const p = (id: string) => patients.find((x) => x.id === id)!;
    expect(reactionTo('kinnita', p('d1-malle'))).toBe('roomus');
    expect(reactionTo('keeldu', p('d1-malle'))).toBe('kurb');
    expect(reactionTo('keeldu', p('d4-ulle'))).toBe('vihane');
    expect(reactionTo('kiirabi', p('d9-valve'))).toBe('arev');
    // Elmar tahtiski, et avaldus tühistataks.
    expect(reactionTo('keeldu', p('d13-elmar'))).toBe('roomus');
  });

  // Kahvatus on vihje, mitte vastus: muidu saaks töövõimetuslehti jagada kraadiklaasita.
  it('kahvatu nägu ei ütle, kas töövõimetusleht on põhjendatud', () => {
    const asks = DAYS.filter((d) => d.day > 1).flatMap(allCases).filter((c) => !c.remote && /töövõimetus|haigusleht/i.test(c.wants));
    const ok = (c: (typeof asks)[number]) => !c.correct.includes('keeldu');
    const share = (xs: typeof asks) => xs.filter(ok).length / xs.length;
    expect(asks.length).toBeGreaterThan(60);
    expect(Math.abs(share(asks.filter((c) => c.look.pale)) - share(asks.filter((c) => !c.look.pale)))).toBeLessThan(0.15);
    const healthy = asks.filter((c) => c.diagnosis === 'terve');
    const pale = healthy.filter((c) => c.look.pale).length / healthy.length;
    expect(pale).toBeGreaterThan(0.35);
    expect(pale).toBeLessThan(0.7);
  });
});

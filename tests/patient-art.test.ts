import { describe, expect, it } from 'vitest';
import { patientSvg } from '../src/art/patient';
import { DAYS } from '../src/content/days/index';
import { MOODS, REACTIONS, moodOf, reactionTo } from '../src/content/moods';

const patients = DAYS.flatMap((d) => d.patients);

describe('patsiendi portree', () => {
  it('iga meeleolu kuulub olemasolevale patsiendile', () => {
    const ids = new Set(patients.map((p) => p.id));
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
});

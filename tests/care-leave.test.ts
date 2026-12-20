import { describe, expect, it } from 'vitest';
import { ARCS } from '../src/content/arcs';
import { DAYS } from '../src/content/days';
import { allCases } from '../src/rules/alternates';
import type { PatientCase } from '../src/content/types';

const all: PatientCase[] = [...DAYS.flatMap((d) => allCases(d)), ...ARCS.flatMap((a) => a.visits)];
const byId = (id: string) => {
  const p = all.find((x) => x.id === id);
  if (!p) throw new Error(`puudub: ${id}`);
  return p;
};

// Ravikindlustuse seadus § 51 lg 4 ja § 59 lg 1.
describe('hooldusleht', () => {
  it('haige pereliikme ja üle 12-aastase haige lapse põetaja saab lehe', () => {
    expect(byId('d1-jaanus').correct).toEqual(['kinnita']);
    expect(byId('d17-uku').correct).toEqual(['kinnita']);
  });

  it('terve pereliikme eest lehte ei saa', () => {
    expect(byId('d17-sade').correct).toEqual(['keeldu']);
    expect(byId('d6-jaanus').correct).toEqual(['keeldu']);
  });

  it('MegaApteegi memo jõuab mängijani nii õige kui ka vale otsuse järel', () => {
    for (const id of ['d4-jaanus-a', 'd4-jaanus-b']) {
      expect(byId(id).documents.some((d) => d.evidenceId === 'apteek'), id).toBe(true);
    }
  });
});

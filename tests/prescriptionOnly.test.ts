import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { dailyMessages, extraMessages } from '../src/content/messages';
import { allCases } from '../src/rules/alternates';
import type { PatientCase } from '../src/content/types';

/**
 * Retsepti küsitakse ainult ravimile, mida apteek ilma retseptita ei müü (docs/CONTENT.md, „Prescription or not").
 * Käsimüügis on Eestis nt ibuprofeen kuni 400 mg, paratsetamool, aspiriin, rauatabletid ja diklofenaki geel;
 * omeprasool ja loperamiid ainult väikeses pakis.
 */
const OVER_THE_COUNTER: [RegExp, (drug: string) => boolean][] = [
  [/ibuprofeen/i, (d) => /\b(600|800) mg/.test(d)],
  [/paratsetamool/i, (d) => /kodeiin/i.test(d)],
  [/aspiriin/i, () => false],
  [/diklofenak/i, (d) => /\b(50|75|100) mg/.test(d) && !/geel/i.test(d)],
  [/omeprasool 20/i, (d) => /28 tk/.test(d)],
  [/loperamiid/i, (d) => /20 tk/.test(d)],
  [/^raud/i, (d) => /veeni/.test(d)],
  [/d-vitamiin/i, (d) => /20 000 TÜ/.test(d)],
  [/^(köharohi|köhasiirup|kurgusprei)$/i, () => false],
  [/^vitamiinid/i, () => false],
];
const needsPrescription = (drug: string) => OVER_THE_COUNTER.every(([name, rx]) => !name.test(drug) || rx(drug));

const drugsOf = (c: PatientCase) => c.documents.flatMap((d) => d.fields).filter((f) => f.fact === 'retsept.ravim').map((f) => f.value);

describe('retsepti küsitakse ainult retseptiravimile', () => {
  it('kontroll tunneb käsimüügiravimi ära', () => {
    for (const d of ['Ibuprofeen 400 mg', 'Paratsetamool 1 g', 'Aspiriin 500 mg', 'Raud 100 mg', 'Diklofenaki geel', 'Loperamiid', 'Omeprasool 20 mg', 'D-vitamiin 2000 TÜ']) expect(needsPrescription(d), d).toBe(false);
    for (const d of ['Ibuprofeen 600 mg', 'Omeprasool 20 mg, 28 tk', 'Esomeprasool 40 mg', 'Loperamiid 2 mg, 20 tk', 'Amoksitsilliin 500 mg']) expect(needsPrescription(d), d).toBe(true);
  });

  it('patsientide paberitel', () => {
    const asked = DAYS.flatMap((d) => allCases(d)).flatMap((c) => drugsOf(c).map((drug) => ({ id: c.id, drug })));
    expect(asked.length).toBeGreaterThan(60);
    expect(asked.filter((x) => !needsPrescription(x.drug))).toEqual([]);
  });

  it('kirjades', () => {
    const drugs = new Set(DAYS.flatMap((d) => [1, 2, 3, 4, 5, 6].flatMap((s) => [...dailyMessages(d, s), ...extraMessages(d, s)])).flatMap(drugsOf));
    expect(drugs.size).toBeGreaterThan(5);
    expect([...drugs].filter((d) => !needsPrescription(d))).toEqual([]);
  });
});

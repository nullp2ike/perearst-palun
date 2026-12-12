import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { ENDINGS } from '../src/content/endings';
import type { DayContent, PatientCase } from '../src/content/types';
import { parseIdCode } from '../src/rules/idCode';

function factsOf(c: PatientCase): Set<string> {
  const f = new Set<string>(['kuupaev', 'patient.look']);
  c.lines.forEach((l) => l.fact && f.add(l.fact));
  c.documents.forEach((d) => {
    if (d.photo) f.add('id.foto');
    d.fields.forEach((x) => x.fact && f.add(x.fact));
  });
  c.digilugu?.forEach((e) => e.fact && f.add(e.fact));
  Object.values(c.exam ?? {}).forEach((e) => e?.fact && f.add(e.fact));
  return f;
}

function parseDmy(s: string): Date {
  const [d, m, y] = s.split('.').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

const all: [DayContent, PatientCase][] = DAYS.flatMap((d) => d.patients.map((p) => [d, p] as [DayContent, PatientCase]));

describe('sisu valideerimine', () => {
  it('päevad on järjest ja reeglid kasvavad', () => {
    DAYS.forEach((d, i) => {
      expect(d.day).toBe(i + 1);
      if (i > 0) expect(d.rules.length).toBeGreaterThan(DAYS[i - 1].rules.length);
    });
  });

  it('patsiendi ID-d on unikaalsed', () => {
    const ids = all.map(([, p]) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(all.map(([d, p]) => [p.id, d, p] as const))('%s: andmed on kooskõlas päeva reeglitega', (_id, d, p) => {
    // Õige tempel peab päeval saadaval olema
    p.correct.forEach((st) => expect(d.stamps).toContain(st));
    // Diagnoos peab olema päeva valikus
    if (d.diagnosis && p.diagnosis && d.diagnoses) expect(d.diagnoses).toContain(p.diagnosis);
    // Uurimise tulemused ainult päeval olemasolevate vahenditega
    Object.keys(p.exam ?? {}).forEach((t) => expect(d.tools).toContain(t));
    // Vastuolud viitavad olemasolevatele faktidele
    const facts = factsOf(p);
    p.discrepancies?.forEach((x) => x.facts.forEach((k) => expect(facts, `fakt ${k}`).toContain(k)));

    const id = p.documents.find((x) => x.kind === 'id');
    expect(id, 'ID-kaart puudub').toBeDefined();
    const code = id!.fields.find((f) => f.label === 'Isikukood')!.value;
    const parsed = parseIdCode(code);
    expect(parsed?.checksumOk).toBe(true);

    // Kui isikukood pole vastuolu osa, peab sugu vastama välimusele
    const codeIsLie = p.discrepancies?.some((x) => x.facts.includes('id.kood'));
    if (!codeIsLie) expect(parsed!.sex).toBe(p.look.sex);

    // Aegunud ID-kaart → keeldumine peab olema õige otsus
    const expires = parseDmy(id!.fields.find((f) => f.label === 'Kehtiv kuni')!.value);
    if (expires < new Date(d.date + 'T00:00:00Z')) expect(p.correct).toContain('keeldu');

    // Õige otsus peab olema patsiendile ka diagnoosiga saavutatav
    if (d.diagnosis && p.correct.some((s) => s !== 'keeldu')) expect(p.diagnosis, 'diagnoos puudub').toBeDefined();
  });

  it('telefoni lõpud viitavad olemasolevatele lõppudele', () => {
    DAYS.flatMap((d) => d.calls)
      .flatMap((c) => c.options)
      .forEach((o) => o.ending && expect(ENDINGS[o.ending]).toBeDefined());
  });
});

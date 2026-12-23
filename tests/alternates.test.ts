// Varupatsiendid: iga mäng toob mõne kõrvaltegelase asemel teise inimese sama õige otsusega.
import { describe, expect, it } from 'vitest';
import { ARCS } from '../src/content/arcs';
import { DAYS } from '../src/content/days';
import { allCases, alternateDays, todaysCases } from '../src/rules/alternates';
import { isAcute } from '../src/rules/reschedule';
import { canMiss } from '../src/rules/noShow';
import { DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const alts = DAYS.flatMap((d) => (d.alternates ?? []).map((a) => ({ d, a })));
const sorted = (x: readonly string[]) => [...x].sort();

describe('varupatsiendid: sisu', () => {
  it('igal päeval 2–30 on varupatsient', () => {
    const days = DAYS.filter((d) => d.alternates?.length).map((d) => d.day);
    expect(days).toEqual(DAYS.filter((d) => d.day >= 2).map((d) => d.day));
  });

  it.each(alts.map(({ d, a }) => [a.id, d, a] as const))('%s asendab sama päeva kõrvaltegelast sama otsusega', (_id, d, a) => {
    const original = d.patients.find((p) => p.id === a.alternateOf);
    expect(original, `${a.alternateOf} peab olema päeval ${d.day}`).toBeDefined();
    // Hädaolukorda võib asendada ainult teine hädaolukord; muud kõrvaltegelase tingimused kehtivad ka siis.
    const side = (p: typeof a) => canMiss({ ...p, correct: p.correct.filter((x) => x !== 'kiirabi') });
    expect(side(original!), 'asendada saab ainult kõrvaltegelast').toBe(true);
    expect(side(a), 'varupatsient on ise kõrvaltegelane (loota, kinkideta, tõenditeta)').toBe(true);
    expect(sorted(a.correct)).toEqual(sorted(original!.correct));
    expect(a.diagnosis).toBe(original!.diagnosis);
    expect(a.referral).toBe(original!.referral);
    expect(a.condition).toBe(original!.condition);
    // Kiireloomulisus otsustab, kas tegemata jäänu loetakse rikkumiseks või tuleb ta järgmisel hommikul: muidu muutuks ka teiste päev.
    // Ainus erand: verine kõhulahtisus (Anette) ei oota, kolm talve köha (Olavi) ootab. Üks neist peab päeval 25 olema Atsi pärast.
    expect(isAcute(a, d.date), 'sama kiire kui algne').toBe(a.id === 'alt25-anette' ? true : isAcute(original!, d.date));
    expect(!!a.walkIn || !!a.remote).toBe(false);
    expect(a.id.startsWith(`alt${d.day}-`), 'id kujul altN-nimi').toBe(true);
    // ID-kaardi nimi on patsiendi nimi.
    expect(a.documents.find((x) => x.kind === 'id')!.fields.some((f) => f.value === a.name)).toBe(true);
  });

  it('varupatsientide nimed ei kordu ühegi teise patsiendi ega loo tegelase nimega', () => {
    const others = new Set([...DAYS.flatMap((d) => d.patients.map((p) => p.name)), ...ARCS.flatMap((x) => x.visits.map((v) => v.name))]);
    const names = alts.map(({ a }) => a.name);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) expect(others.has(n), n).toBe(false);
  });

  it('soo tasakaal: varupatsientide seas on mehi ja naisi võrdselt (±1)', () => {
    const m = alts.filter(({ a }) => a.look.sex === 'M').length;
    expect(Math.abs(m - (alts.length - m))).toBeLessThanOrEqual(1);
  });
});

describe('varupatsiendid: valik', () => {
  const day = DAYS.find((d) => d.alternates?.length)!;

  it('seeme 0 mängib algset päeva', () => {
    expect(todaysCases(day, 0)).toBe(day.patients);
  });

  it('sama seeme annab sama valiku; järjekord ja patsientide arv ei muutu', () => {
    const a = todaysCases(day, 42).map((p) => p.id);
    expect(todaysCases(day, 42).map((p) => p.id)).toEqual(a);
    expect(a).toHaveLength(day.patients.length);
    day.patients.forEach((p, i) => expect([p.id, ...(day.alternates ?? []).filter((x) => x.alternateOf === p.id).map((x) => x.id)]).toContain(a[i]));
  });

  it('eri seemnetega tuleb igaüks umbes võrdselt: algne patsient ja kõik tema varupatsiendid', () => {
    for (const d of DAYS.filter((x) => x.alternates?.length)) {
      for (const alt of d.alternates!) {
        const swaps = Array.from({ length: 200 }, (_, i) => todaysCases(d, i + 1).some((p) => p.id === alt.id)).filter(Boolean).length;
        const share = 200 / (1 + d.alternates!.filter((x) => x.alternateOf === alt.alternateOf).length);
        expect(swaps, alt.id).toBeGreaterThan(share * 0.6);
        expect(swaps, alt.id).toBeLessThan(share * 1.4);
      }
    }
  });

  it('laud kutsub seemne järgi valitud patsiendid', () => {
    const seed = Array.from({ length: 50 }, (_, i) => i + 1).find((x) => todaysCases(day, x).some((p) => p.alternateOf))!;
    const s = newGame(seed);
    s.day = day.day;
    const ses = new DaySession(s, { ...day, calls: [] });
    const ids = [...ses.queue, ...(ses as unknown as { sameDay: { id: string }[] }).sameDay].map((p) => p.id);
    expect(ids.some((id) => (day.alternates ?? []).some((a) => a.id === id))).toBe(true);
  });

  it('testi abifunktsioon näitab iga varupatsienti ja id järgi leiab kõik', () => {
    for (const d of DAYS) {
      const seen = new Set(alternateDays(d).flatMap((x) => x.patients.filter((p) => p.alternateOf).map((p) => p.id)));
      expect([...seen].sort()).toEqual((d.alternates ?? []).map((a) => a.id).sort());
      expect(allCases(d)).toHaveLength(d.patients.length + (d.alternates ?? []).length);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { LANG_CODE, NO_INTERPRETER } from '../src/content/helpers';
import { allCases, todaysCases } from '../src/rules/alternates';
import type { PatientCase } from '../src/content/types';
import { COST, DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const foreign = DAYS.flatMap((d) => allCases(d).map((p) => ({ day: d, p }))).filter(({ p }) => p.language);
/** Kõik, mida juhtumis öeldakse: [tekst, tõlge]. */
const said = (p: PatientCase): [string, string | undefined][] => [
  ...p.lines.map((l): [string, string | undefined] => [l.text, l.translation]),
  ...(p.followUps ?? []).map((f): [string, string | undefined] => [f.answer, f.translation]),
  ...(p.discrepancies ?? []).map((d): [string, string | undefined] => [d.answer, d.translation]),
  ...Object.entries(p.reply ?? {}).map(([st, r]): [string, string | undefined] => [r, p.replyTranslation?.[st as keyof typeof p.reply]]),
];

describe('patsiendid, kes ei räägi eesti keelt', () => {
  it('iga keelt räägib keegi', () => {
    expect(new Set(foreign.map((f) => f.p.language))).toEqual(new Set(Object.keys(LANG_CODE)));
  });

  it('keskmiselt umbes üks kolme päeva kohta, ka ingliskeelses mängus', () => {
    const games = Array.from({ length: 200 }, (_, i) => DAYS.flatMap((d) => todaysCases(d, i + 1)).filter((p) => p.language && !p.ifFlag && !p.ifNotFlag));
    const mean = (f: (p: PatientCase) => boolean) => games.reduce((n, g) => n + g.filter(f).length, 0) / games.length;
    expect(mean(() => true)).toBeGreaterThan(8.5);
    expect(mean(() => true)).toBeLessThan(11.5);
    expect(mean((p) => p.language !== 'inglise')).toBeGreaterThan(8);
  });

  it('kui tõlki ei ole, ei ole õige otsus alati sama ja tõlkida proovimine võtab aega', () => {
    const none = foreign.filter(({ p }) => NO_INTERPRETER.includes(p.language!));
    expect(new Set(none.map(({ p }) => p.correct[0]))).toEqual(new Set(['keeldu', 'kinnita', 'kiirabi']));
    const ses = seat('urdu');
    expect(ses.translator).toBe('puudub');
    expect(ses.translate()).toBe(true);
    expect(ses.minute).toBe(COST.translatePhone);
  });

  it('võõrkeelne jutt on alati tõlgitud; ilma saatjata räägib patsient ainult oma keeles', () => {
    for (const { p } of foreign) {
      expect(said(p).some(([, tr]) => tr), p.id).toBe(true);
      for (const [text, tr] of said(p)) {
        if (/[а-яё]/i.test(text)) expect(p.language, `${p.id}: „${text}"`).toMatch(/^(vene|ukraina)$/);
        // Tärnide vahel on liigutus, mitte jutt: seda ei tõlgita.
        if (text.startsWith('*')) continue;
        if (/[а-яё]/i.test(text) || !p.companion) expect(tr, `${p.id}: „${text}" on tõlkimata`).toBeTruthy();
        if (tr) expect(tr, p.id).not.toMatch(/[а-яё]/i);
      }
    }
  });

  it('eestikeelsel patsiendil tõlkeid pole', () => {
    for (const d of DAYS) for (const p of allCases(d)) if (!p.language) expect(said(p).some(([, tr]) => tr), p.id).toBe(false);
  });

  const seat = (language: PatientCase['language'], ...flags: string[]) => {
    const { day, p } = foreign.find((f) => f.p.language === language)!;
    const ses = new DaySession({ ...newGame(), flags }, { ...day, patients: [p], calls: [] });
    ses.next();
    return ses;
  };

  it('tõlkija sõltub keelest ja sellest, kas Maie on alles', () => {
    expect(seat('vene').translator).toBe('maie');
    expect(seat('inglise').translator).toBe('lapselaps');
    expect(seat('soome').translator).toBe('maie');
    expect(seat('ukraina').translator).toBe('telefon');
    expect(seat('soome', 'maie_lahkus').translator).toBe('telefon');
    expect(seat('vene', 'maie_lahkus').translator).toBe('telefon');
    expect(seat('vene', 'maie_lahkus', 'maie_tagasi').translator).toBe('maie');
  });

  it('tõlge võtab aega ühe korra patsiendi kohta', () => {
    const ses = seat('vene');
    expect(ses.translate()).toBe(true);
    expect(ses.translate()).toBe(false);
    expect(ses.minute).toBe(COST.translate);
    expect(seat('vene', 'maie_lahkus').translateCost).toBe(COST.translatePhone);
  });
});

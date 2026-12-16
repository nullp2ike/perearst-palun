import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import type { PatientCase } from '../src/content/types';
import { COST, DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const foreign = DAYS.flatMap((d) => d.patients.map((p) => ({ day: d, p }))).filter(({ p }) => p.language);
/** Kõik, mida juhtumis öeldakse: [tekst, tõlge]. */
const said = (p: PatientCase): [string, string | undefined][] => [
  ...p.lines.map((l): [string, string | undefined] => [l.text, l.translation]),
  ...(p.followUps ?? []).map((f): [string, string | undefined] => [f.answer, f.translation]),
  ...(p.discrepancies ?? []).map((d): [string, string | undefined] => [d.answer, d.translation]),
  ...Object.entries(p.reply ?? {}).map(([st, r]): [string, string | undefined] => [r, p.replyTranslation?.[st as keyof typeof p.reply]]),
];

describe('patsiendid, kes ei räägi eesti keelt', () => {
  it('mängus on nii vene- kui ka ingliskeelseid', () => {
    expect(new Set(foreign.map((f) => f.p.language))).toEqual(new Set(['vene', 'inglise']));
  });

  it('võõrkeelne jutt on alati tõlgitud; ilma saatjata räägib patsient ainult oma keeles', () => {
    for (const { p } of foreign) {
      expect(said(p).some(([, tr]) => tr), p.id).toBe(true);
      for (const [text, tr] of said(p)) {
        if (/[а-яё]/i.test(text)) expect(p.language, `${p.id}: „${text}"`).toBe('vene');
        if (/[а-яё]/i.test(text) || !p.companion) expect(tr, `${p.id}: „${text}" on tõlkimata`).toBeTruthy();
        if (tr) expect(tr, p.id).not.toMatch(/[а-яё]/i);
      }
    }
  });

  it('eestikeelsel patsiendil tõlkeid pole', () => {
    for (const d of DAYS) for (const p of d.patients) if (!p.language) expect(said(p).some(([, tr]) => tr), p.id).toBe(false);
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

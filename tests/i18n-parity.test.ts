// Mängureeglid, mis loevad sisu teksti (sama päeva kiireloomulisus, töövõimetus- ja hoolduslehe äratundmine,
// käsiraamatu teemad), peavad igas keeles andma sama tulemuse.
import { describe, expect, it, vi } from 'vitest';

async function rulesIn(lang: string): Promise<Record<string, string>> {
  vi.resetModules();
  (await import('../src/i18n')).setLocale(lang);
  const { DAYS } = await import('../src/content/days');
  const { isAcute } = await import('../src/rules/reschedule');
  const { isSickNote } = await import('../src/content/helpers');
  const { caseTopics, topicsOf } = await import('../src/content/ruleTopics');
  const out: Record<string, string> = {};
  for (const d of DAYS) {
    for (const c of d.patients) out[c.id] = JSON.stringify({ acute: isAcute(c, d.date), sick: c.documents.map(isSickNote), topics: caseTopics(c) });
    d.rules.forEach((r, i) => (out[`${d.day}.rule${i}`] = JSON.stringify(topicsOf(r))));
  }
  return out;
}

describe('keelte võrdsus', () => {
  it('inglise keeles on reeglite tulemus sama mis eesti keeles', async () => {
    const et = await rulesIn('et');
    const en = await rulesIn('en');
    expect(Object.keys(en)).toEqual(Object.keys(et));
    expect(Object.keys(et).filter((k) => et[k] !== en[k])).toEqual([]);
    (await import('../src/i18n')).setLocale('et');
  });
});

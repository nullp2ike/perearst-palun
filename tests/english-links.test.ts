// Ingliskeelne mäng: iga haigusega patsiendil on kõrval ka ingliskeelne allikas; eestikeelses mängus neid pole.
import { afterAll, describe, expect, it, vi } from 'vitest';

async function load(lang: string) {
  vi.resetModules();
  (await import('../src/i18n')).setLocale(lang);
  const { DAYS } = await import('../src/content/days');
  const { allCases } = await import('../src/rules/alternates');
  return {
    all: DAYS.flatMap((d) => allCases(d)),
    ...(await import('../src/content/guides')),
    ...(await import('../src/content/englishLinks')),
    ...(await import('../src/content/realLife')),
    ...(await import('../src/content/mentalHealth')),
  };
}
afterAll(async () => (await import('../src/i18n')).setLocale('et'));

describe('ingliskeelsed allikad', () => {
  it('inglise keeles on igal juhendiga patsiendil ingliskeelne leht ja haigusel ka Eesti oma', async () => {
    const m = await load('en');
    const linked = m.all.filter((c) => m.guidesFor(c).length);
    expect(linked.length).toBeGreaterThan(200);
    const english = (u: string) => u.startsWith('https://www.nhs.uk/') || u.startsWith('https://www.riigiteataja.ee/en/');
    for (const c of linked) {
      const links = m.caseLinks(c);
      expect(links.some((l) => english(l.url)), c.id).toBe(true);
      expect(new Set(links.map((l) => l.url)).size, c.id).toBe(links.length);
      for (const l of links) if (!english(l.url)) expect(l.label, c.id).toContain('in Estonian');
      if (m.guidesFor(c).some((g) => !m.LAW_EN[g.id])) expect(links.some((l) => !english(l.url)), c.id).toBe(true);
    }
  });

  it('täpne haigus, mitte juhendi lai teema', async () => {
    const m = await load('en');
    const first = (id: string) => m.caseLinks(m.all.find((c) => c.id === id)!)[0].label;
    expect(first('d16-helin')).toBe('NHS: Urinary tract infections');
    expect(first('d18-emma')).toBe('NHS: Ear infections');
    expect(first('d22-gert')).toBe('NHS: Pneumonia');
    expect(first('d18-teele')).toBe('NHS: Stop smoking in pregnancy');
    expect(first('d24-helmut')).toBe('NHS: Cellulitis');
  });

  it('iga NHS-i leht on kasutusel ja iga nimekirjas patsient on mängus', async () => {
    const m = await load('en');
    const used = new Set([...m.all.flatMap((c) => m.caseLinks(c)), ...Object.values(m.CONDITIONS).flatMap((c) => c.links)].map((l) => l.url));
    for (const id of m.NHS_IDS) expect(used, id).toContain(m.nhsLink(id).url);
    const ids = new Set(m.all.map((c) => c.id));
    expect(Object.keys(m.CASE_NHS).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('kriisikaardil on esimene Eesti ingliskeelne abi, mitte Briti numbrid', async () => {
    const m = await load('en');
    expect(m.CONDITIONS.suitsiid.links[0].url).toBe('https://www.palunabi.ee/en');
    expect(m.CONDITIONS.enesevigastamine.links[0].url).toBe('https://www.lasteabi.ee/en');
    for (const id of ['suitsiid', 'enesevigastamine'] as const) expect(m.CONDITIONS[id].links.at(-1)!.label).toContain('UK phone numbers');
  });

  it('vaimse tervise kaardil on NHS esimene ja käsiraamatu eestikeelsed lehed on märgitud', async () => {
    const m = await load('en');
    for (const c of Object.values(m.CONDITIONS)) if (!['suitsiid', 'enesevigastamine'].includes(c.id)) expect(c.links[0].url, c.id).toMatch(/^https:\/\/www\.nhs\.uk\//);
    expect(m.REAL_LIFE.filter((l) => /\/en(\/|$)/.test(l.url)).length).toBe(14);
    for (const l of m.REAL_LIFE) expect(l.label.endsWith('(in Estonian)'), l.url).toBe(!/\/en(\/|$)/.test(l.url));
  });

  it('eestikeelses mängus on ainult Eesti lehed', async () => {
    const m = await load('et');
    const urls = [...m.all.flatMap((c) => m.caseLinks(c)), ...m.REAL_LIFE, ...m.allLinks()].map((l) => l.url);
    expect(urls.filter((u) => /nhs\.uk|\/en(\/|$)/.test(u))).toEqual([]);
  });
});

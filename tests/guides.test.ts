// Päris ravijuhendid: iga haigusega patsient viib otsuse järel juhendini, mille järgi perearst päriselt otsustab.
import { describe, expect, it } from 'vitest';
import { CASE_GUIDES, GUIDES, guidesFor, guidesMet } from '../src/content/guides';
import { DAYS, findCase } from '../src/content/days';
import { allCases } from '../src/rules/alternates';
import { evaluate } from '../src/rules/evaluate';
import type { DecisionRecord } from '../src/state/gameState';

const all = DAYS.flatMap((d) => allCases(d));

describe('ravijuhendid', () => {
  it('iga link on ravijuhend.ee, ametiasutuse või haigla https-aadress ja igal juhendil on mängus patsient', () => {
    const used = new Set(all.flatMap((c) => guidesFor(c).map((g) => g.id)));
    for (const g of Object.values(GUIDES)) {
      expect(g.url).toMatch(/^https:\/\/(ravijuhend\.ee\/(tervishoiu|patsiendi)varav\/juhendid(-gp)?\/\d+|(tervisekassa\.ee|www\.terviseamet\.ee|www\.kliinikum\.ee|seksuaaltervis\.ee|kodutuleohutuks\.ee)(\/[a-z0-9-]+)*|www\.riigiteataja\.ee\/akt)\/[A-Za-z0-9-]+(#para\w+)?$/);
      expect(used, g.id).toContain(g.id);
    }
    expect(new Set(Object.values(GUIDES).map((g) => g.url)).size).toBe(Object.keys(GUIDES).length);
  });

  it('nimekirjas on ainult olemasolevad patsiendid', () => {
    const ids = new Set(all.map((c) => c.id));
    expect(Object.keys(CASE_GUIDES).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('infarktil, viirusel, kopsupõletikul, angiinil, kriisil ja ärevusel on alati juhend', () => {
    const without = all.filter((c) => ['infarkt', 'viirus', 'gripp', 'kopsupoletik', 'angiin', 'kriis', 'arevus'].includes(c.diagnosis ?? '') && !guidesFor(c).length);
    expect(without.map((c) => c.id)).toEqual([]);
  });

  it('igal tõendil on seadus: juhiluba, relvaluba ja toidukäitleja', () => {
    const wants = (re: RegExp) => all.filter((c) => re.test(c.wants) && !guidesFor(c).some((g) => g.url.includes('riigiteataja.ee'))).map((c) => c.id);
    expect(wants(/juhi tervisetõend|relvaloa|toidukäitleja/i)).toEqual([]);
  });

  it('kokkuvõte: ainult selle päeva otsused, igaüks üks kord, pooleli jäänud visiit ei loe', () => {
    const h = (day: number, caseId: string, x: Partial<DecisionRecord> = {}): DecisionRecord => ({ day, caseId, stamp: 'keeldu', correct: true, overBudget: false, bribe: false, ...x });
    const history = [h(15, 'd15-ragnar'), h(16, 'd16-helin'), h(16, 'd16-arvi'), h(16, 'd16-kerli', { interrupted: true })];
    expect(guidesMet(history, findCase, 16).map((x) => [x.guide.id, x.names])).toEqual([['hingamis', ['Helin', 'Arvi']]]);
    expect(guidesMet(history, findCase).map((x) => x.guide.id)).toEqual(['selg', 'hingamis']);
  });
});

describe('uued haigused: sama kaebus, erinev otsus', () => {
  it.each([
    ['d16-helin', 'kinnita'], ['d16-arvi', 'saatekiri'], ['d15-ragnar', 'keeldu'], ['d29-tarvo', 'kiirabi'], ['d15-kaie', 'keeldu'], ['d19-viljar', 'kinnita'],
    ['d18-emma', 'keeldu'], ['d20-joonas', 'kinnita'], ['d11-silver', 'keeldu'], ['d24-sigrid', 'kiirabi'], ['d12-andres', 'kinnita'],
    ['d11-sulo', 'kinnita'], ['d18-teele', 'keeldu'], ['d22-viivi', 'saatekiri'], ['d22-liivika', 'keeldu'], ['d25-olavi', 'saatekiri'], ['d29-silja', 'keeldu'], ['d30-priidik', 'kiirabi'],
    ['d12-leili', 'kinnita'], ['d16-ahti', 'keeldu'], ['d17-koit', 'saatekiri'], ['d23-onne', 'saatekiri'], ['d23-ervin', 'kiirabi'], ['d27-mairi', 'kinnita'], ['d28-harri', 'kiirabi'], ['d27-meinhard', 'keeldu'],
    ['d10-moonika', 'keeldu'], ['d18-enno', 'kiirabi'], ['d18-alar', 'kiirabi'], ['d20-rita', 'kinnita'], ['d24-helmut', 'kinnita'], ['d22-urmet', 'keeldu'], ['d25-evely', 'kinnita'],
    ['d7-meeli', 'keeldu'], ['d10-ylar', 'kinnita'], ['d26-egon', 'kinnita'], ['d24-helle', 'keeldu'], ['d28-rudolf', 'keeldu'],
    ['d13-gunnar', 'keeldu'], ['d15-ursula', 'keeldu'], ['d16-eliise', 'keeldu'], ['d26-lisandra', 'keeldu'], ['d20-heiti', 'keeldu'], ['d25-patrik', 'kiirabi'], ['d27-evald', 'keeldu'],
    ['alt7-loreida', 'keeldu'], ['alt16-triinu', 'saatekiri'], ['alt16-leida', 'saatekiri'], ['alt18-tanno', 'kinnita'], ['alt20-kerttu', 'keeldu'], ['alt20-albert', 'kinnita'], ['alt20-marii', 'kinnita'], ['alt22-endrik', 'saatekiri'], ['alt23-diana', 'keeldu'], ['alt23-veljo', 'saatekiri'], ['alt28-guido', 'kinnita'], ['alt12-agu', 'kinnita'], ['alt13-rait', 'saatekiri'], ['alt16-getriin', 'saatekiri'], ['alt23-tauri', 'saatekiri'], ['alt25-anette', 'saatekiri'],
  ] as const)('%s → %s', (id, stamp) => {
    const c = findCase(id)!;
    for (const x of ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'] as const) expect(evaluate(c, { stamp: x, diagnosis: c.diagnosis }, true).correct, x).toBe(x === stamp);
    expect(guidesFor(c).length).toBeGreaterThan(0);
  });

  it('Andrese analüüsi vastused tulevad ainult siis, kui ta päeval 9 saatekirja sai', () => {
    expect(findCase('d9-andres')!.onCorrect?.flag).toBe('andres_analuus');
    expect(findCase('d12-andres')!.ifFlag).toBe('andres_analuus');
  });
});

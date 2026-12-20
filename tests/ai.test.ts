// Tervisekassa TI-abi pilootprojekt: hea tööriist eksperdi käes, ohtlik pimesi uskujale.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { allCases } from '../src/rules/alternates';
import { AI_BLIND_FLAG, AI_FEE, AI_FROM_DAY, aiAnswer, aiRight } from '../src/rules/ai';
import { ledger } from '../src/rules/evening';
import { COST, DaySession } from '../src/rules/session';
import { newGame } from '../src/state/gameState';

const day = (n: number) => DAYS.find((d) => d.day === n)!;
const all = DAYS.flatMap((d) => allCases(d).map((p) => ({ d, p })));
const byId = (id: string) => all.find((x) => x.p.id === id)!;
const withAi = all.filter((x) => x.p.ai);

/** Päev, kus järjekorras on ainult see patsient. */
function sessionWith(id: string) {
  const { d, p } = byId(id);
  const s = newGame(0);
  s.day = d.day;
  const ses = new DaySession(s, { ...d, patients: [p], calls: [] });
  ses.next();
  return { s, ses, p };
}

describe('TI-abi sisu', () => {
  it('soovitused on ainult pilootprojekti päevadel ja päeva templitega', () => {
    for (const { d, p } of withAi) {
      expect(d.day, p.id).toBeGreaterThanOrEqual(AI_FROM_DAY);
      expect(d.stamps, p.id).toContain(p.ai!.stamp);
      if (p.ai!.diagnosis) expect(d.diagnoses, p.id).toContain(p.ai!.diagnosis);
    }
  });

  it('TI-abi on enamasti õige, aga mitte alati', () => {
    const right = withAi.filter((x) => aiRight(x.p)).length;
    const wrong = withAi.length - right;
    expect(right).toBeGreaterThan(wrong);
    expect(wrong).toBeGreaterThanOrEqual(6);
  });

  it('ilma märkuseta juhtumil võtab TI-abi kokku paberid ja digiloo, ilma soovituseta', () => {
    const plain = all.find((x) => x.d.day >= AI_FROM_DAY && !x.p.ai)!.p;
    expect(aiAnswer(plain)).not.toMatch(/Soovitus/);
  });
});

describe('TI-abi vastuvõtul', () => {
  it('enne päeva 15 ei saa küsida', () => {
    const s = newGame(0);
    const d = day(AI_FROM_DAY - 1);
    const ses = new DaySession(s, { ...d, calls: [] });
    ses.next();
    expect(ses.canAskAi).toBe(false);
  });

  it('iga päring maksab praksisele ja läheb õhtul kuludesse', () => {
    const { s, ses } = sessionWith('d15-aivar');
    ses.askAi();
    expect(ses.result.aiFees).toBe(AI_FEE);
    const line = ledger(s, ses.result, day(15)).expenses.find((l) => l.id === 'ti');
    expect(line?.amount).toBe(-AI_FEE);
  });

  it('küsida saab üks kord patsiendi kohta ja see võtab aega', () => {
    const { ses } = sessionWith('d15-aivar');
    const before = ses.minute;
    expect(ses.canAskAi).toBe(true);
    expect(ses.askAi()).toMatch(/Soovitus/);
    expect(ses.minute - before).toBe(COST.ai);
    expect(ses.canAskAi).toBe(false);
  });

  it('vale soovituse pimesi järgimine jääb piloodi logisse', () => {
    const wrong = withAi.find((x) => !aiRight(x.p))!;
    const { s, ses, p } = sessionWith(wrong.p.id);
    ses.askAi();
    ses.decide(p.ai!.stamp, p.ai!.diagnosis ?? p.diagnosis);
    expect(s.flags).toContain(AI_BLIND_FLAG);
  });

  it('kui arst kontrollib ise ja otsustab õigesti, logi puhas', () => {
    const wrong = withAi.find((x) => !aiRight(x.p))!;
    const { s, ses, p } = sessionWith(wrong.p.id);
    ses.askAi();
    ses.decide(p.correct[0], p.diagnosis);
    expect(s.flags).not.toContain(AI_BLIND_FLAG);
  });

  it('õige soovituse järgimine ei ole viga', () => {
    const good = withAi.find((x) => aiRight(x.p))!;
    const { s, ses, p } = sessionWith(good.p.id);
    ses.askAi();
    ses.decide(p.ai!.stamp, p.ai!.diagnosis ?? p.diagnosis);
    expect(s.flags).not.toContain(AI_BLIND_FLAG);
  });
});

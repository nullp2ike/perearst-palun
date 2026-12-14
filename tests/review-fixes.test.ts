import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { endingText, ENDINGS } from '../src/content/endings';
import { applyFamily, dailyExpenses } from '../src/rules/economy';
import { claimsFor, HearingSession } from '../src/rules/hearing';
import { DaySession } from '../src/rules/session';
import { newGame, type GameState } from '../src/state/gameState';

const withFlags = (...flags: string[]): GameState => ({ ...newGame(), flags });

describe('ülevaatuse parandused', () => {
  it('külmast haigeks jäänud laps ei parane samal ööl tasuta; järgmisel õhtul on rohud arvel', () => {
    const s = newGame();
    applyFamily(s, { kute: false, toit: true, rohud: true });
    applyFamily(s, { kute: false, toit: true, rohud: true });
    expect(s.family.childSick).toBe(true);
    expect(dailyExpenses(s).some((l) => l.id === 'rohud')).toBe(true);
    applyFamily(s, { kute: true, toit: true, rohud: true });
    expect(s.family.childSick).toBe(false);
  });

  it('kõne ifNotFlag: kes hiljem keeldus, ei saa päeval 26 „te ütlesite, et kaalute" kõnet', () => {
    const d26 = DAYS.find((d) => d.day === 26)!;
    const calls = (s: GameState) => (new DaySession(s, d26) as unknown as { calls: unknown[] }).calls;
    const considering = d26.calls.find((c) => c.ifFlag === 'loobumine_kaalumisel')!;
    expect(calls(withFlags('loobumine_kaalumisel'))).toContain(considering);
    expect(calls(withFlags('loobumine_kaalumisel', 'keeldus_loobumast'))).not.toContain(considering);
  });

  it('hiljem keeldunu: lõpp ei ütle, et allkirjastasid, ja „kaalumise" rünnakut ei tule', () => {
    const flags = ['loobumine_kaalumisel', 'keeldus_loobumast'];
    expect(endingText(ENDINGS.piirang_kaob, flags)).not.toMatch(/allkirjastasid/);
    expect(claimsFor(withFlags(...flags)).map((c) => c.id)).not.toContain('kaalumine');
    expect(claimsFor(withFlags('loobumine_kaalumisel')).map((c) => c.id)).toContain('kaalumine');
  });

  it('Leidat ei saa tunnistajaks kutsuda, kui ta müüs', () => {
    const wit = (s: GameState) => new HearingSession(s).availableWitnesses().map((w) => w.id);
    expect(wit(withFlags('leida_liitlane'))).toContain('leida');
    expect(wit(withFlags('leida_liitlane', 'leida_myys'))).not.toContain('leida');
    expect(endingText(ENDINGS.piirang_jaab_labipolenud, ['leida_myys'])).not.toMatch(/Leida/);
  });

  it('päeva alguse raha jääb õhtuse arve jaoks meelde', () => {
    const s = newGame();
    const ses = new DaySession(s, DAYS[0]);
    expect(ses.result.startMoney).toBe(s.money);
  });
});

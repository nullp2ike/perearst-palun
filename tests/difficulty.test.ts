// Tempo (rules/difficulty.ts): rahulik kell ja lisahoiatus; tavaline on vaikimisi ja muutmata.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { CALM_HINT, DIFFICULTY, difficultyOf, suggestCalm, unseenTotal } from '../src/rules/difficulty';
import { CLOCK_SPEED, DaySession } from '../src/rules/session';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { newGame } from '../src/state/gameState';

const strategy = (name: string) => STRATEGIES.find((x) => x.name.startsWith(name))!;

describe('tempo', () => {
  it('uus mäng ja vana salvestus on tavalised', () => {
    expect(newGame().difficulty).toBeUndefined();
    expect(difficultyOf(newGame())).toBe('tavaline');
  });

  it('rahulikul tempol käib laua kell aeglasemalt', () => {
    const calm = { ...newGame(), difficulty: 'rahulik' as const };
    expect(new DaySession(newGame(), DAYS[0]).clockSpeed).toBe(CLOCK_SPEED);
    expect(new DaySession(calm, DAYS[0]).clockSpeed).toBeCloseTo(CLOCK_SPEED * DIFFICULTY.rahulik.clock);
  });

  it('tavaline tempo annab sama tulemuse kui enne (simulaator ilma valikuta)', () => {
    const a = simulate(strategy('perfect, slow')).state;
    const b = simulate(strategy('perfect, slow'), 1, { difficulty: 'tavaline' }).state;
    expect(b).toEqual({ ...a, difficulty: 'tavaline' });
  });

  it('rahulikul tempol jõuab rohkem patsiente vastu võtta ja aeglane mängija püsib kauem', () => {
    const run = (name: string, d?: 'rahulik') => simulate(strategy(name), 1, { difficulty: d });
    const unseen = (r: ReturnType<typeof run>) => r.days.reduce((n, x) => n + x.unseen, 0);
    expect(unseen(run('perfect, careful', 'rahulik'))).toBeLessThan(unseen(run('perfect, careful')));
    expect(run('perfect, slow', 'rahulik').days.length).toBeGreaterThanOrEqual(run('perfect, slow').days.length);
  });

  it('vigu tegev mängija maksab rahulikul tempol vähem trahvi', () => {
    const fines = (d?: 'rahulik') => simulate(strategy('coin-flipper'), 1, { difficulty: d, days: 10 }).days.reduce((n, x) => n + (x.fines ?? 0), 0);
    expect(fines('rahulik')).toBeLessThan(fines());
  });
});

describe('aeg sai otsa: lõpus pakutakse rahulikku tempot', () => {
  const run = (prefix: string, difficulty?: 'rahulik' | 'tavaline', seed = 1) => simulate(STRATEGIES.find((x) => x.name.startsWith(prefix))!, seed, { difficulty });

  it('aeglane veatu mängija kaotab tavalises tempos praksise (nimistu või raha), sest patsiendid jäid abita; rahulikus jõuab lõpuni', () => {
    const slow = run('perfect, slow');
    expect(['pankrot', 'nimistu_kadunud']).toContain(slow.ending);
    expect(suggestCalm(slow.state, slow.ending)).toBe(unseenTotal(slow.state));
    expect(run('perfect, slow', 'rahulik').ending).toBe('jatkub');
  });

  it('ei paku, kui kaotus tuli vigadest, mängija on juba rahulikus tempos või lõpp pole aja tõttu', () => {
    const wrong = run('80% right, follows the AI blindly', undefined, 2);
    expect(wrong.ending).toBe('pankrot');
    expect(suggestCalm(wrong.state, wrong.ending)).toBeUndefined();
    const slow = run('perfect, slow').state;
    expect(suggestCalm({ ...slow, difficulty: 'rahulik' }, 'pankrot')).toBeUndefined();
    expect(suggestCalm(slow, 'litsents')).toBeUndefined();
    expect(suggestCalm(slow, 'jatkub')).toBeUndefined();
  });

  it('ellujääjad jäävad piirist allapoole; vanad salvestused ilma loendita ei saa soovitust', () => {
    for (const st of STRATEGIES.filter((x) => x.name.startsWith('perfect'))) {
      const r = simulate(st, 1);
      if (r.ending !== 'jatkub') continue;
      const log = r.state.log!;
      expect(unseenTotal(r.state) / log.length, st.name).toBeLessThan(CALM_HINT.perDay);
    }
    expect(suggestCalm({ log: [{ day: 1, money: 0, burnout: 0, list: 0, fines: 0, audits: 0 }] }, 'pankrot')).toBeUndefined();
  });
});

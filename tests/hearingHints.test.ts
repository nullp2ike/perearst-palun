// Vihjed kuulamise kohta mängu ajal: 🏛 märk õhtustel tegevustel ja õe Maie vahekokkuvõtted.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { EVIDENCE, WITNESSES } from '../src/content/hearing/evidence';
import { countsAtHearing, forecastVote, HEARING_CHECKPOINTS, HEARING_FAR, hearingOutlook } from '../src/rules/forecast';
import { tallyVote, VOTE, VOTE_FLAGS } from '../src/rules/vote';
import { simulate, STRATEGIES } from '../src/sim/simulate';
import { t } from '../src/i18n';
import { newGame } from '../src/state/gameState';

const ACTIONS = DAYS.flatMap((d) => d.resistance ?? []);
const sources = new Set<string>([...EVIDENCE.map((e) => e.from), ...WITNESSES.map((w) => w.from)]);
const player = (name: string) => STRATEGIES.find((x) => x.name.startsWith(name))!;

describe('🏛 märk', () => {
  it('on igal tegevusel, mis toob liitlase, tõendi või tunnistaja või otse hääli; mujal mitte', () => {
    for (const a of ACTIONS) {
      const counts = (a.effects.allies ?? 0) > 0 || sources.has(a.effects.flag ?? '') || (VOTE_FLAGS as readonly string[]).includes(a.effects.flag ?? '');
      expect(countsAtHearing(a), a.id).toBe(counts);
    }
    expect(ACTIONS.filter(countsAtHearing).length).toBeGreaterThan(10);
    expect(ACTIONS.some((a) => !countsAtHearing(a))).toBe(true);
  });

  it('iga hääletuse lipp toob tõesti hääli', () => {
    const base = tallyVote(newGame(), { outcomes: [], wrong: 0 }).against;
    for (const f of VOTE_FLAGS) expect(tallyVote({ ...newGame(), flags: [f] }, { outcomes: [], wrong: 0 }).against, f).toBeGreaterThan(base);
  });

  it('märgitud tegevus tõstab hääletuse seisu (tõendi või tunnistaja allikas)', () => {
    // Tunnistaja või tõendi allikas viib kuulamise prognoosi üles, kui sellele on väide.
    const a = ACTIONS.find((x) => x.effects.flag === 'kuusk_raakis')!;
    expect(countsAtHearing(a)).toBe(true);
    const s = newGame();
    const before = forecastVote(s).against;
    s.flags.push(a.effects.flag!);
    expect(forecastVote(s).against).toBeGreaterThan(before);
  });
});

describe('Maie vahekokkuvõtted', () => {
  it('tulevad ainult vahekokkuvõtte päevadel, enne kuulamist', () => {
    expect(HEARING_CHECKPOINTS.every((d) => d >= 1 && d < DAYS.length)).toBe(true);
    for (let d = 1; d <= DAYS.length; d++) expect(hearingOutlook(d, newGame()) !== undefined, `päev ${d}`).toBe(HEARING_CHECKPOINTS.includes(d));
  });

  it('seis tuleb hääletuse arvutusest: kaugel, lähedal või enamus koos', () => {
    const s = newGame();
    const d = HEARING_CHECKPOINTS[0];
    expect(forecastVote(s).against).toBeLessThan(VOTE.majority - HEARING_FAR);
    expect(hearingOutlook(d, s)).toBe('far');
    s.allies = 30;
    s.flags.push(...VOTE_FLAGS, ...sources);
    expect(forecastVote(s).against).toBeGreaterThanOrEqual(VOTE.majority);
    expect(hearingOutlook(d, s)).toBe('ahead');
  });

  it('õhtuteta mängija kuuleb igal korral, et on kaugel; aktivist kuuleb lõpuks, et enamus on koos', () => {
    const at = (name: string, d: number) => hearingOutlook(d, simulate(player(name), 1, { days: d - 1, audits: false }).state);
    // Telefonist saadud liitlastega on seis sama kaugel, aga puudu on tõendid: vihje nimetab neid ja ka õhtuid.
    for (const d of HEARING_CHECKPOINTS) expect(['far', 'papers'], `päev ${d}`).toContain(at('perfect, careful (30', d));
    expect(at('perfect, careful (30', HEARING_CHECKPOINTS[0])).toBe('far');
    for (const key of ['evening.outlook.far', 'evening.outlook.papers'] as const) {
      expect(t(key), key).toMatch(/õhtu/i);
      expect(t(key), key).toContain('kopeerida laua taga');
    }
    expect(at('perfect, activist', HEARING_CHECKPOINTS[HEARING_CHECKPOINTS.length - 1])).toBe('ahead');
    expect(at('perfect, activist', HEARING_CHECKPOINTS[0])).not.toBe('far');
  });
});

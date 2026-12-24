// Liitlased: nimega inimesed, kes tuleb välja teenida ja kes vastavad kuulamisel igaüks ühele väitele.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { CLAIMS } from '../src/content/hearing';
import { WITNESSES, witnessReply, WITNESS_REPLIES } from '../src/content/hearing/evidence';
import { alliesOf, allyStep, hopefuls, lostAllies, newAllyNotes, winningSteps } from '../src/rules/allies';
import { countsAtHearing } from '../src/rules/forecast';
import { HearingSession } from '../src/rules/hearing';
import { promiseAction } from '../src/content/promises';
import { DaySession } from '../src/rules/session';
import { tallyVote } from '../src/rules/vote';
import { newGame, type GameState } from '../src/state/gameState';
import { t } from '../src/i18n';

const at = (day: number, ...flags: string[]): GameState => ({ ...newGame(), day, flags });
const ids = (s: GameState) => alliesOf(s).map((w) => w.id);
const action = (id: string) => DAYS.flatMap((d) => d.resistance ?? []).find((a) => a.id === id)!;

describe('liitlase võitmine', () => {
  it('uues mängus pole kedagi; igaühe sammud toovad just tema', () => {
    expect(ids(newGame())).toEqual([]);
    for (const w of WITNESSES.filter((x) => !x.need)) {
      expect(ids(at(30, ...winningSteps(w))), w.id).toEqual([w.id]);
      expect(ids(at(30, ...winningSteps(w).slice(1))), `${w.id}: samm puudu`).toEqual([]);
    }
  });

  it('jah-sõna telefonis või liikmemaks veel liitlast ei too', () => {
    expect(ids(at(20, 'leida_liitlane', 'leida_jaab', 'selts_liige', 'blogi', 'ajakirjanik_tuttav', 'triin_kaitse', 'maie_palk'))).toEqual([]);
  });

  it('Leida: murtud lubadus viib ta ära, laupäevane vastuvõtt tema eest annab ühe andeks', () => {
    const kept = 'lubadus:leida_ohtu:peetud';
    expect(ids(at(20, kept))).toEqual(['leida']);
    expect(ids(at(20, kept, 'lubadus:leida_kiri:murtud'))).toEqual([]);
    expect(ids(at(20, kept, 'lubadus:leida_kiri:murtud', 'leida_laupaev'))).toEqual(['leida']);
    expect(ids(at(20, kept, 'lubadus:leida_kiri:murtud', 'lubadus:leida_puhad:murtud', 'leida_laupaev'))).toEqual([]);
    expect(ids(at(20, kept, 'leida_myys', 'leida_laupaev'))).toEqual([]);
  });

  it('Triin ei küsi enam nõu arstilt, kes jättis ta abita', () => {
    const calls = (...flags: string[]) => new DaySession(at(25, 'triin_kaitse', ...flags), DAYS[24]).calls.filter((c) => c.options.some((o) => o.effects?.flag === 'triin_tunnistab')).length;
    expect(calls('lubadus:triin_abi:peetud')).toBe(1);
    expect(calls('lubadus:triin_abi:murtud')).toBe(0);
  });

  it('Maie pakub end Toompeale ainult siis, kui usaldab', () => {
    const offers = (trust: number) => new DaySession({ ...at(27, 'maie_palk'), trust }, DAYS[26]).calls.filter((c) => c.options.some((o) => o.effects?.flag === 'maie_tunnistab')).length;
    expect(offers(60)).toBe(1);
    expect(offers(10)).toBe(0);
  });
});

describe('õhtu', () => {
  it('tegevus näitab, kellele see lähemale viib, kuni ta on juba sinu poolel või kaotatud', () => {
    const post = action('d7-blogi');
    expect(allyStep(post, at(7, 'blogi'))).toMatchObject({ ally: { id: 'blogi' }, n: 2, needed: 2 });
    expect(allyStep(post, at(7, 'blogi', 'apiblogi'))).toBeUndefined();
    expect(countsAtHearing(post, at(7, 'blogi'))).toBe(true);
    expect(countsAtHearing(post, at(7, 'blogi', 'apiblogi'))).toBe(false);
    const clinic = promiseAction('leida_ohtu')!;
    expect(allyStep(clinic, at(16, 'leida_liitlane'))?.ally.id).toBe('leida');
    expect(allyStep(clinic, at(16, 'leida_liitlane', 'lubadus:leida_kiri:murtud'))).toBeUndefined();
  });

  it('aken nimetab ainult tuttavaid, kelle juures on veel midagi teha, ja kaotatuid', () => {
    const names = (s: GameState) => hopefuls(s).map((x) => x.ally.id);
    expect(names(at(7, 'leida_liitlane', 'selts_liige'))).toEqual(['leida', 'selts', 'patsiendid']);
    expect(names(at(27, 'leida_liitlane', 'selts_liige'))).toEqual(['patsiendid']);
    const s = at(17, 'leida_liitlane', 'lubadus:leida_kiri:murtud');
    expect(names(s)).toEqual(['patsiendid']);
    expect(lostAllies(s).map((w) => w.id)).toEqual(['leida']);
  });

  it('uuest liitlasest räägib öö ühe korra', () => {
    const s = at(7, 'blogi', 'blogi_kass');
    expect(newAllyNotes(s)).toEqual([t('evening.newAlly', { names: t('hearing.wit.blogi.name') })]);
    expect(newAllyNotes(s)).toEqual([]);
  });
});

describe('kuulamine', () => {
  it('paber ja liitlane toovad samale väitele sama palju hääli', () => {
    const both = CLAIMS.filter((c) => !c.attack && c.refutedBy.length && c.witnesses.length);
    expect(both.length).toBeGreaterThan(10);
    const c = CLAIMS.find((x) => x.id === 'ti')!;
    const votes = (kind: 'evidence' | 'witness', id: string) => {
      const s = at(30, 'toend:tiprotokoll', 'tanel_tunnistab');
      const ses = new HearingSession(s);
      while (ses.current!.id !== c.id) ses.present({ kind: 'silent' });
      ses.present({ kind, id });
      while (!ses.done) ses.present({ kind: 'silent' });
      return tallyVote(s, ses.result()).against;
    };
    expect(votes('evidence', 'tiprotokoll')).toBe(votes('witness', 'tanel'));
  });

  it('ükski väide ei sõltu ühest inimesest ega paberist ja ükski liitlane ei kanna kõike', () => {
    for (const c of CLAIMS) {
      const n = c.refutedBy.length + c.witnesses.length;
      if (n) expect(n, c.id).toBeGreaterThanOrEqual(2);
    }
    for (const w of WITNESSES) {
      const own = CLAIMS.filter((c) => c.witnesses.includes(w.id));
      expect(own.length, w.id).toBeGreaterThanOrEqual(3);
      expect(own.length, w.id).toBeLessThanOrEqual(6);
      // Iga liitlase vaev tasub ära ka mängijale, kes midagi valesti ei teinud: kuskil on tal vastus, mis ei ole rünnak.
      expect(own.some((c) => !c.attack), w.id).toBe(true);
    }
  });

  it('vastus on selle tunnistaja oma: kellegi teise nime selles ei ole', () => {
    for (const [id, replies] of Object.entries(WITNESS_REPLIES)) for (const c of Object.keys(replies)) expect(CLAIMS.find((x) => x.id === c)?.witnesses, `${id}: ${c}`).toContain(id);
    const names: Record<string, RegExp> = { selts: /Selts/i, maie: /Maie/, leida: /Leida (tõuseb|ütleb)/, kertu: /Kertu/, triin: /Triin/, tanel: /Tanel/ };
    for (const c of CLAIMS) for (const w of c.witnesses) {
      const said = witnessReply(w, c.id, { flags: [] }) ?? c.onRefuted;
      for (const [id, re] of Object.entries(names)) if (id !== w) expect(said, `${c.id}: ${w} vastab, aga jutus on ${id}`).not.toMatch(re);
    }
  });

  it('kolleegile murtud lubadust kasutab MegaKliinik sinu vastu', () => {
    const has = (...flags: string[]) => new HearingSession(at(30, ...flags)).claims.some((c) => c.id === 'sona');
    expect(has()).toBe(false);
    expect(has('sona_murtud')).toBe(true);
  });
});

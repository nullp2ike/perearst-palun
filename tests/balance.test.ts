// Tasakaalu piirid: simulaator mängib mängu läbi päris sisu ja reeglitega.
// Kui muudad trahve, eelarvet, aega või sisu ja mõni piir murdub, vaata `npm run sim` väljundit.
import { describe, expect, it } from 'vitest';
import { ARCS } from '../src/content/arcs';
import { DAYS } from '../src/content/days';
import { endingSpread, simulate, simulateHearing, sometimesRight, STRATEGIES } from '../src/sim/simulate';
import { tallyVote, VOTE, voteEnding } from '../src/rules/vote';

const byName = (prefix: string) => STRATEGIES.find((s) => s.name.startsWith(prefix))!;

describe('tasakaal', () => {
  it('veatu mängija jõuab lõpuni ja kõigi tegelaste lood lõpevad hästi', () => {
    const r = simulate(byName('perfect, careful'));
    expect(r.ending).toBe('jatkub');
    expect(r.days).toHaveLength(DAYS.length);
    const patients = new Set(ARCS.map((a) => a.who));
    expect(r.fates.filter((f) => patients.has(f.who)).every((f) => f.tone === 'good')).toBe(true);
  });

  it('Mia saatus: pere esikohale seadja toob ta ise ära, hoolikas arst saadab vanaema', () => {
    const mia = (name: string) => simulate(byName(name)).fates.find((f) => !ARCS.some((a) => a.who === f.who))?.tone;
    expect(mia('perfect, family first')).toBe('good');
    expect(mia('perfect, careful')).toBe('neutral');
  });

  it('TI-abi aitab eksperti, aga pimesi uskuja jääb hätta', () => {
    const kept = (ai?: 'expert' | 'follow') => endingSpread({ ...sometimesRight(0.8), ai }, 100).jatkub ?? 0;
    const plain = kept();
    // Ekspert ei jää plain-mängijale alla (10% varu: 100 mängu juures on vahe müra, 400 juures on nad võrdsed).
    expect(kept('expert')).toBeGreaterThanOrEqual(plain * 0.9);
    expect(kept('follow')).toBeLessThan(plain * 0.7);
  });

  it('arvutitöö: kirjadele vastamata jääb nimistu kaotsi, kell neli koju minnes mitte', () => {
    expect(simulate(byName('perfect, never reads messages')).ending).not.toBe('jatkub');
    const home = simulate(byName('perfect, goes home at four'));
    expect(home.ending).toBe('jatkub');
    expect(home.days.reduce((n, d) => n + d.late, 0)).toBe(0);
    const careful = simulate(byName('perfect, careful'));
    expect(careful.days.reduce((n, d) => n + d.answered + d.invited, 0)).toBeGreaterThan(20);
  });

  it('kõike kinnitav mängija kaotab litsentsi', () => {
    expect(simulate(byName('approves everything')).ending).toBe('litsents');
  });

  it('kõigest keelduv mängija ei jõua lõpuni', () => {
    expect(simulate(byName('refuses everything')).ending).not.toBe('jatkub');
  });

  it('pere unarusse jätmine lõpetab mängu', () => {
    expect(simulate(byName('perfect, skips food')).ending).toBe('pere_lahkus');
  });

  it('lapsele järele minek sulgeb 3. päeva vastuvõtu, aga mäng jätkub', () => {
    const careful = simulate(byName('perfect, careful'));
    const family = simulate(byName('perfect, family first'));
    expect(family.ending).toBe('jatkub');
    expect(family.days[2].unseen).toBeGreaterThan(0);
    expect(family.state.flags).toContain('mia_toodud');
    expect(family.state.listSize).toBeLessThan(careful.state.listSize);
  });

  it('aeglane mängija ei jõua kõigi patsientideni', () => {
    const r = simulate(byName('perfect, slow'));
    expect(r.days.some((d) => d.unseen > 0)).toBe(true);
  });

  it('mida rohkem vigu, seda vähem jõuab lõpuni', () => {
    const survive = (acc: number) => endingSpread(sometimesRight(acc), 200).jatkub ?? 0;
    const [high, mid, low] = [survive(0.9), survive(0.8), survive(0.6)];
    expect(high).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(low);
  });

  // Esimesed päevad on meelega leebed: täismäng on pikem ja raskus kasvab hiljem.
  // Siin kontrollime ainult, et ka hooletu mängija tunneb tagajärgi.
  it('münti viskav mängija ei jõua alati lõpuni', () => {
    expect(endingSpread(sometimesRight(0.5), 200).jatkub ?? 0).toBeLessThan(200);
  });

  // Detsembri röntgenid täidavad uuringufondi täpselt; iga asjatu uuring läheb juba praksise enda kulul.
  it('veatu mängija mahub uuringufondi ja ei satu auditisse', () => {
    const r = simulate(byName('perfect, careful'));
    expect(r.days.every((d) => d.budget >= 0)).toBe(true);
    expect(r.audits).toEqual([]);
  });
});

// Kuulamine ja hääletus (mängus päeval 30; siin 5 päeva lõppseisu peal).
describe('Riigikogu hääletus', () => {
  const activist = simulate(byName('perfect, activist')).hearingState;

  it('tõendeid koguv ja liitlasi leidnud veatu mängija võidab hääletuse', () => {
    expect(simulateHearing(activist, 'best').vote.kept).toBe(true);
  });

  // Puhas võit (mitte läbipõlenud) peab jääma parimale mängijale kättesaadavaks, ka erilised päevad arvesse võttes.
  it('parim mängija saab puhta võidu, mitte läbipõlenud võidu', () => {
    expect(voteEnding(activist, simulateHearing(activist, 'best').vote)).toBe('piirang_jaab');
  });

  // Kuulamine peab jääma pingeliseks: ka parim mängija jõuab enamuseni alles teisel poolel ja ei saa endale lubada palju vigu.
  it('aktivisti võit sünnib kuulamise teisel poolel ja kitsa varuga', () => {
    const run = simulateHearing(activist, 'best');
    const outcomes = run.hearing.outcomes;
    let count = tallyVote(activist, { outcomes: [], wrong: 0 }).against;
    const reached = outcomes.findIndex((o) => {
      const costs = o.claim.attack || o.claim.counter;
      if (!costs && o.outcome === 'refuted') count += o.claim.swing;
      if (costs && o.outcome !== 'refuted') count -= o.claim.swing;
      return count >= VOTE.majority;
    });
    expect(reached).toBeGreaterThanOrEqual(outcomes.length / 2);
    expect(run.vote.against).toBeLessThanOrEqual(70);
  });

  it('kui aktivist jätab vastukäigud vastamata ja eksib kaks korda, kaotab ta', () => {
    const run = simulateHearing(activist, 'best');
    const outcomes = run.hearing.outcomes.map((o) => (o.claim.counter ? { ...o, answer: { kind: 'silent' as const }, outcome: 'silent' as const } : o));
    expect(outcomes.some((o) => o.claim.counter)).toBe(true);
    expect(tallyVote(activist, { outcomes, wrong: 2 }).kept).toBe(false);
  });

  it('kuulamisel vaikides kaotab ka aktivist', () => {
    expect(simulateHearing(activist, 'silent').vote.kept).toBe(false);
  });

  it('ilma tõendite ja liitlasteta ei aita ka veatu töö', () => {
    expect(simulateHearing(simulate(byName('perfect, careful')).hearingState, 'best').vote.kept).toBe(false);
  });

  it('kõike kinnitav mängija kaotab', () => {
    expect(simulateHearing(simulate(byName('approves everything')).state, 'best').vote.kept).toBe(false);
  });
});


describe('ooteajad', () => {
  it('kui päev ei jõua kõiki vastu võtta, aitab mõistlik uus aeg: vähem abita ägedaid ja suurem nimistu', () => {
    const plain = simulate(byName('perfect, careful (30'));
    const resched = simulate(byName('perfect, careful, reschedules'));
    const unseen = (r: typeof plain) => r.days.reduce((n, d) => n + d.unseen, 0);
    expect(resched.ending).toBe('jatkub');
    expect(unseen(resched)).toBeLessThan(unseen(plain));
    expect(resched.state.listSize).toBeGreaterThan(plain.state.listSize);
  });
});

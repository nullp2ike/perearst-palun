// Tasakaalu piirid: simulaator mängib mängu läbi päris sisu ja reeglitega.
// Kui muudad trahve, eelarvet, aega või sisu ja mõni piir murdub, vaata `npm run sim` väljundit.
// Mängu seeme valib varupatsiendid ja ärajääjad, seepärast kontrollime väiteid mitme seemnega:
// kindlad tulemused peavad kehtima igal seemnel, juhusest sõltuvad vähemalt antud osal.
import { describe, expect, it, vi } from 'vitest';
import { ARCS } from '../src/content/arcs';
import { DAYS } from '../src/content/days';
import { endingSpread, simulate, simulateHearing, sometimesRight, STRATEGIES, type GameRun, type Strategy } from '../src/sim/simulate';
import { tallyVote, VOTE, voteEnding } from '../src/rules/vote';

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
// Üks väide mängib kuni 8 seemne × mitu strateegiat läbi: CI masinal võtab see üle 5 s.
vi.setConfig({ testTimeout: 30_000 });
const byName = (prefix: string) => STRATEGIES.find((s) => s.name.startsWith(prefix))!;

const runs = new Map<string, GameRun>();
/** Üks mäng strateegia ja seemnega; sama mängu ei mängita kaks korda. */
function play(prefix: string, seed: number, extra: Partial<Strategy> = {}): GameRun {
  const key = `${prefix}|${seed}|${JSON.stringify(extra)}`;
  if (!runs.has(key)) runs.set(key, simulate({ ...byName(prefix), ...extra }, seed));
  return runs.get(key)!;
}

/** Seemned, millel väide ei kehti (tühi massiiv = kehtib igal pool). */
const failing = (ok: (seed: number) => boolean) => SEEDS.filter((seed) => !ok(seed));
const unseen = (r: GameRun) => r.days.reduce((n, d) => n + d.unseen, 0);

describe('tasakaal', () => {
  const patients = new Set(ARCS.map((a) => a.who));

  it('veatu mängija jõuab lõpuni ja kõigi tegelaste lood lõpevad hästi', () => {
    expect(failing((seed) => {
      const r = play('perfect, careful (30', seed);
      return r.ending === 'jatkub' && r.days.length === DAYS.length && r.fates.filter((f) => patients.has(f.who)).every((f) => f.tone === 'good');
    })).toEqual([]);
  });

  it('Mia saatus: pere esikohale seadja toob ta ise ära, hoolikas arst saadab vanaema', () => {
    const mia = (r: GameRun) => r.fates.find((f) => !patients.has(f.who))?.tone;
    expect(failing((seed) => mia(play('perfect, family first', seed)) === 'good' && mia(play('perfect, careful (30', seed)) === 'neutral')).toEqual([]);
  });

  it('TI-abi ei sega eksperti, aga pimesi uskuja jääb hätta', () => {
    // Keskmine päevade arv, mitte ellujäänute arv: 200 mängu juures jõuab lõpuni ainult paarkümmend ja nende arv kõigub
    // juhuslikult kolmandiku võrra, päevade keskmine aga ainult protsendi või paari.
    const days = (ai?: 'expert' | 'follow') => {
      let n = 0;
      for (let seed = 1; seed <= 200; seed++) n += simulate({ ...sometimesRight(0.8), ai }, seed).days.length;
      return n / 200;
    };
    const plain = days();
    expect(days('expert')).toBeGreaterThanOrEqual(plain * 0.98);
    expect(days('follow')).toBeLessThan(plain * 0.93);
  }, 60_000);

  it('arvutitöö: kirjadele vastamata jääb nimistu kaotsi, kell neli koju minnes mitte', () => {
    expect(failing((seed) => play('perfect, never reads messages', seed).ending !== 'jatkub')).toEqual([]);
    expect(failing((seed) => {
      const home = play('perfect, goes home at four', seed);
      return home.ending === 'jatkub' && home.days.every((d) => d.late === 0);
    })).toEqual([]);
    expect(failing((seed) => play('perfect, careful (30', seed).days.reduce((n, d) => n + d.answered + d.invited, 0) > 20)).toEqual([]);
  });

  // Tavalises tempos viivad trahvid ta pankrotti enne auditit või auditini. Rahulikus tempos lisapatsiente pole:
  // ta jõuab auditini ja kaotab alati litsentsi.
  it('kõike kinnitav mängija kaotab kolme päevaga: litsentsi või trahvidest pankroti', () => {
    expect(failing((seed) => ['litsents', 'pankrot'].includes(play('approves everything', seed).ending) && play('approves everything', seed).days.length <= 2)).toEqual([]);
    expect(failing((seed) => ['litsents', 'pankrot'].includes(play('approves everything', seed, { thinkSec: 30 }).ending))).toEqual([]);
    expect(failing((seed) => simulate(byName('approves everything'), seed, { difficulty: 'rahulik' }).ending === 'litsents')).toEqual([]);
  });

  it('kõigest keelduv mängija ei jõua lõpuni', () => {
    expect(failing((seed) => play('refuses everything', seed).ending !== 'jatkub')).toEqual([]);
  });

  it('pere unarusse jätmine lõpetab mängu', () => {
    expect(failing((seed) => play('perfect, skips food', seed).ending === 'pere_lahkus')).toEqual([]);
  });

  it('lapsele järele minek sulgeb 3. päeva vastuvõtu, aga mäng jätkub', () => {
    expect(failing((seed) => {
      const family = play('perfect, family first', seed);
      return family.ending === 'jatkub' && family.days[2].unseen > 0 && family.state.flags.includes('mia_toodud') && family.state.listSize < play('perfect, careful (30', seed).state.listSize;
    })).toEqual([]);
  });

  // Vabad ajad (src/rules/sameDay.ts): graafikust ette jõudnud arstile kutsub Maie juurde hommikul helistanu, nii et
  // ka kiire veatu mängija töötab esimesel päeval peaaegu kella neljani (enne lõpetas ta ~4 tundi varem).
  it('esimene päev on täis: hoolikas ja kiire veatu mängija töötavad peaaegu kella neljani', () => {
    const left = (prefix: string, seed: number) => 480 - play(prefix, seed).days[0].endMinute;
    expect(failing((seed) => left('perfect, careful (30', seed) <= 45)).toEqual([]);
    expect(failing((seed) => left('perfect, fast', seed) <= 90)).toEqual([]);
    // Aeglane mängija lisapatsiente peaaegu ei saa.
    expect(failing((seed) => play('perfect, slow', seed).days.filter((d) => d.sameDay > 0).length <= 2)).toEqual([]);
  });

  it('aeglane mängija ei jõua kõigi patsientideni', () => {
    expect(failing((seed) => play('perfect, slow', seed).days.some((d) => d.unseen > 0))).toEqual([]);
  });

  it('mida rohkem vigu, seda vähem jõuab lõpuni', () => {
    const survive = (acc: number) => endingSpread(sometimesRight(acc), 200).jatkub ?? 0;
    const [high, mid, low] = [survive(0.9), survive(0.8), survive(0.6)];
    expect(high).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(low);
  }, 60_000); // 600 mängu

  // Esimesed päevad on meelega leebed: täismäng on pikem ja raskus kasvab hiljem.
  // Siin kontrollime ainult, et ka hooletu mängija tunneb tagajärgi.
  it('münti viskav mängija ei jõua alati lõpuni', () => {
    expect(endingSpread(sometimesRight(0.5), 200).jatkub ?? 0).toBeLessThan(200);
  });

  // Veatu mängija uuringud mahuvad fondi ka siis, kui ta jõuab kõigi patsientideni; iga asjatu uuring läheb praksise enda kulul.
  it('veatu mängija mahub uuringufondi ja ei satu auditisse', () => {
    expect(failing((seed) => {
      const r = play('perfect, careful (30', seed);
      return r.days.every((d) => d.budget >= 0) && r.audits.length === 0;
    })).toEqual([]);
  });
});

// Kuulamine ja hääletus (mängus päeval 30; siin 5 päeva lõppseisu peal).
describe('Riigikogu hääletus', () => {
  const activist = (seed: number) => play('perfect, activist', seed).hearingState;
  const best = (seed: number) => simulateHearing(activist(seed), 'best').vote;

  it('tõendeid koguv ja liitlasi leidnud veatu mängija võidab hääletuse', () => {
    expect(failing((seed) => best(seed).kept)).toEqual([]);
  });

  // Puhas võit (mitte läbipõlenud) peab jääma parimale mängijale kättesaadavaks, ka erilised päevad arvesse võttes.
  // Mõni seeme toob nii raske päevade jada, et aktivist põleb läbi; see on lubatud, aga harva.
  it('parim mängija saab enamasti puhta võidu, mitte läbipõlenud võidu', () => {
    expect(failing((seed) => voteEnding(activist(seed), best(seed)) === 'piirang_jaab').length).toBeLessThanOrEqual(1);
  });

  // Kuulamine peab jääma pingeliseks: ka parim mängija alustab arutelu enamusest allpool ja võidab mõõduka varuga.
  it('aktivist alustab arutelu enamusest allpool ja võidab mõõduka varuga', () => {
    expect(failing((seed) => tallyVote(activist(seed), { outcomes: [], wrong: 0 }).against < VOTE.majority && best(seed).against <= 80)).toEqual([]);
  });

  // Võiduteid on mitu: kaks kolmest (töö laua taga, tõendid, õhtud kuulamisele) võidab, üksi mitte.
  it('veatu töö ja kopeeritud tõendid ilma õhtuteta võidavad napilt; kaks valet vastust kaotavad', () => {
    expect(failing((seed) => {
      const s = play('perfect, careful (30', seed, { evidence: true, keepsPromises: false }).hearingState;
      const run = simulateHearing(s, 'best');
      return run.vote.kept && run.vote.against <= VOTE.majority + 4 && !tallyVote(s, { ...run.hearing, wrong: 2 }).kept;
    })).toEqual([]);
  });

  it('õhtud kuulamisele ilma tõendeid kopeerimata võidavad', () => {
    expect(failing((seed) => simulateHearing(play('perfect, activist', seed, { evidence: false }).hearingState, 'best').vote.kept)).toEqual([]);
  });

  it('kuulamisel vaikides kaotab ka aktivist', () => {
    expect(failing((seed) => !simulateHearing(activist(seed), 'silent').vote.kept)).toEqual([]);
  });

  it('ilma tõendite ja liitlasteta ei aita ka veatu töö', () => {
    expect(failing((seed) => !simulateHearing(play('perfect, careful (30', seed).hearingState, 'best').vote.kept)).toEqual([]);
  });

  it('kõike kinnitav mängija kaotab', () => {
    expect(failing((seed) => !simulateHearing(play('approves everything', seed).state, 'best').vote.kept)).toEqual([]);
  });
});

describe('ooteajad', () => {
  it('kui päev ei jõua kõiki vastu võtta, aitab mõistlik uus aeg: vähem abita ägedaid ja suurem nimistu', () => {
    // Kella kaheni kestval vastuvõtul jääb abita vähe ägedaid: vahe on näha kõigi seemnete peale kokku.
    const total = (prefix: string, of: (r: GameRun) => number) => SEEDS.reduce((n, seed) => n + of(play(prefix, seed)), 0);
    const [plain, resched] = ['perfect, careful (30', 'perfect, careful, reschedules'];
    expect(failing((seed) => play(resched, seed).ending === 'jatkub')).toEqual([]);
    // Üksik mäng sõltub juhusest: edasi lükatud tulevad hommikul esimesena ja võivad seal ägeda aja ära võtta.
    expect(failing((seed) => unseen(play(resched, seed)) <= unseen(play(plain, seed))).length).toBeLessThanOrEqual(1);
    expect(total(resched, unseen)).toBeLessThan(total(plain, unseen));
    expect(total(resched, (r) => r.state.listSize)).toBeGreaterThan(total(plain, (r) => r.state.listSize));
  });
});

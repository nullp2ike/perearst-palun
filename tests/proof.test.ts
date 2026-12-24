// Tõendi rida: mängija joonib paberil alla rea, mis MegaKliiniku väite ümber lükkab. Vale rida teeb tõendi nõrgaks.
import { winningSteps } from '../src/rules/allies';
import { describe, expect, it } from 'vitest';
import { CLAIMS } from '../src/content/hearing';
import { DAYS } from '../src/content/days';
import { EVIDENCE, proofLines, weakFlag, WITNESSES } from '../src/content/hearing/evidence';
import { t } from '../src/i18n';
import { bestAnswer } from '../src/rules/forecast';
import { HearingSession } from '../src/rules/hearing';
import { DaySession } from '../src/rules/session';
import { tallyVote, weakVotes } from '../src/rules/vote';
import { newGame, type GameState } from '../src/state/gameState';

/** Marta (päev 3) laua taga; tema paberil on tõend `mrt`. */
function marta() {
  const s = { ...newGame(1), day: 3 };
  const ses = new DaySession(s, DAYS[2]);
  ses.queue.unshift(...ses.queue.splice(ses.queue.findIndex((p) => p.id === 'd3-marta'), 1));
  const doc = ses.next()!.patient.documents.find((d) => d.evidence)!;
  return { s, ses, doc };
}
const from = (id: string) => EVIDENCE.find((e) => e.id === id)!.from;
const claim = (id: string) => CLAIMS.find((c) => c.id === id)!;
const wit = (id: string) => winningSteps(WITNESSES.find((w) => w.id === id)!);
/** Kuulamise seis kuni väiteni `id` (varasemad jäävad vastamata). */
function upTo(id: string, flags: string[]): { s: GameState; ses: HearingSession } {
  const s = { ...newGame(1), flags };
  const ses = new HearingSession(s);
  while (ses.current!.id !== id) ses.present({ kind: 'silent' });
  return { s, ses };
}

describe('tõendi rida laual', () => {
  it('õige rida teeb tugeva, vale nõrga tõendi; mõlemal juhul on paber kaustas ja aeg kulub', () => {
    for (const right of [true, false]) {
      const { s, ses, doc } = marta();
      const line = doc.fields.findIndex((_, i) => proofLines(doc).includes(i) === right);
      const minute = ses.minute;
      ses.collectEvidence(doc.title, doc.evidenceId!, line);
      expect(ses.minute).toBeGreaterThan(minute);
      expect(s.evidence).toBe(1);
      expect(s.flags).toContain('toend:mrt');
      expect(s.flags.includes(weakFlag('mrt'))).toBe(!right);
      expect(ses.result.log.map((l) => l.text)).toContain(t(right ? 'desk.evidenceLog.strong' : 'desk.evidenceLog.weak', { title: doc.title }));
    }
  });
});

describe('nõrk tõend istungil', () => {
  it('tavalise väite juures toob umbes poole häältest', () => {
    const votes = (flags: string[]) => {
      const { s, ses } = upTo('apteek', flags);
      expect(ses.present({ kind: 'evidence', id: 'apteek' }).outcome).toBe('refuted');
      return tallyVote(s, ses.result()).lines.find((l) => l.key === 'claim:apteek')!;
    };
    expect(votes([from('apteek')]).votes).toBe(claim('apteek').swing);
    const weak = votes([from('apteek'), weakFlag('apteek')]);
    expect(weak.votes).toBe(weakVotes(claim('apteek').swing));
    expect(weak.votes).toBeGreaterThan(0);
    expect(weak.reason).toBe(t('vote.claimWeak', { label: claim('apteek').label }));
  });

  it('vastukäiku tõrjub ainult osaliselt', () => {
    const { s, ses } = upTo('garantii', [from('gripiplaan'), weakFlag('gripiplaan')]);
    ses.present({ kind: 'evidence', id: 'gripiplaan' });
    const line = tallyVote(s, ses.result()).lines.find((l) => l.key === 'held:garantii')!;
    expect(line.votes).toBe(weakVotes(5) - 5);
  });

  it('iga väide annab nõrga tõendiga midagi, aga vähem kui tugevaga', () => {
    for (const c of CLAIMS.filter((x) => x.refutedBy.length)) {
      expect(weakVotes(c.swing), c.id).toBeGreaterThan(0);
      expect(weakVotes(c.swing), c.id).toBeLessThan(c.swing);
    }
  });

  it('parim vastus: tugev tõend enne nõrka ja vaba tunnistaja enne nõrka tõendit', () => {
    const weakLuure = [from('spioon'), from('kysitlusleht'), weakFlag('kysitlusleht')];
    expect(bestAnswer(upTo('luure', weakLuure).ses)).toEqual({ kind: 'evidence', id: 'spioon' });
    const weakAi = [from('tiprotokoll'), weakFlag('tiprotokoll')];
    expect(bestAnswer(upTo('ti', weakAi).ses)).toEqual({ kind: 'evidence', id: 'tiprotokoll' });
    // Tanel oskab vastata ka hilisemale väitele, kus nõrka tõendit pole: seal toob ta rohkem.
    expect(bestAnswer(upTo('ti', [...weakAi, ...wit('tanel')]).ses)).toEqual({ kind: 'evidence', id: 'tiprotokoll' });
    const weakPlan = [from('gripiplaan'), weakFlag('gripiplaan')];
    expect(bestAnswer(upTo('epideemia', [...weakPlan, ...wit('maie')]).ses)).toEqual({ kind: 'witness', id: 'maie' });
  });
});

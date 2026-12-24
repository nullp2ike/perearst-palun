import type { GameState } from '../state/gameState';
import type { Claim } from '../content/hearing';
import { EVIDENCE } from '../content/hearing/evidence';
import type { ResistanceAction } from '../content/types';
import { allyStep, alliesOf } from './allies';
import { HearingSession, type Answer } from './hearing';
import { tallyVote, VOTE, VOTE_FLAGS, weakVotes, type VoteTally } from './vote';

/**
 * Jagab tunnistajad väidete vahel nii, et hääli tuleks kõige rohkem: iga tunnistaja räägib ühe korra. Väited võetakse
 * häälte järjekorras ja iga väide saab tunnistaja, kui kedagi saab ümber tõsta nii, et varasemad väited jäävad
 * vastatuks. Et kasu sõltub ainult väitest, on tulemus alati parim. Tagastab väite id → tunnistaja id.
 */
function assignWitnesses(claims: Claim[], witnesses: string[], gain: (c: Claim) => number): Map<string, string> {
  const busy = new Map<string, Claim>();
  const seat = (c: Claim, seen: Set<string>): boolean => {
    for (const w of witnesses) {
      if (seen.has(w) || !c.witnesses.includes(w)) continue;
      seen.add(w);
      const other = busy.get(w);
      if (other && !seat(other, seen)) continue;
      busy.set(w, c);
      return true;
    }
    return false;
  };
  for (const c of claims.filter((x) => gain(x) > 0).sort((a, b) => gain(b) - gain(a))) seat(c, new Set());
  return new Map([...busy].map(([w, c]) => [c.id, w]));
}

/**
 * Parim vastus praegusele väitele: tugev tõend (seda saab kasutada korduvalt), muidu tunnistaja, kui teda pole
 * mõne hilisema väite juures rohkem vaja, muidu nõrk tõend, muidu vaikus.
 */
export function bestAnswer(ses: HearingSession): Answer {
  const c = ses.current!;
  const find = (x: Claim, weak: boolean) => ses.evidence.find((e) => ses.weak.has(e.id) === weak && x.refutedBy.includes(e.id));
  const strong = find(c, false);
  if (strong) return { kind: 'evidence', id: strong.id };
  // Tunnistaja annab juurde ainult selle, mida nõrk tõend ei anna.
  const gain = (x: Claim) => x.swing - (find(x, true) ? weakVotes(x.swing) : 0);
  const open = ses.claims.slice(ses.claims.indexOf(c)).filter((x) => !find(x, false));
  const wit = assignWitnesses(open, ses.availableWitnesses().map((w) => w.id), gain).get(c.id);
  if (wit) return { kind: 'witness', id: wit };
  const weak = find(c, true);
  return weak ? { kind: 'evidence', id: weak.id } : { kind: 'silent' };
}

/**
 * Hääletuse seis, kui kuulamine oleks täna ja arst vastaks igale väitele nii hästi, kui tal praegu on millega.
 * Päris kuulamisel saab ainult kaotada (vale tõend, kasutamata vastus), nii et see on ülempiir, mitte lubadus.
 */
export function forecastVote(s: GameState): VoteTally {
  // Koopia: pooleli kuulamise vastuseid ei loeta ja seisu ei muudeta.
  const now: GameState = { ...s, hearingAnswers: undefined };
  const ses = new HearingSession(now);
  for (let guard = 0; !ses.done && guard < 100; guard++) ses.present(bestAnswer(ses));
  return tallyVote(now, ses.result());
}

/** Lipud, mis kuulamisel loevad: tõendi allikad ja otse hääli toovad lipud. */
const HEARING_FLAGS = new Set<string>([...EVIDENCE.map((e) => e.from), ...VOTE_FLAGS]);

/** Õhtune tegevus loeb kuulamisel: toob tõendi või otse hääli või viib liitlasele lähemale (seisuga `s` ainult siis, kui teda veel pole). Õhtu kaardil märk 🏛. */
export function countsAtHearing(a: ResistanceAction, s?: GameState): boolean {
  return !!allyStep(a, s) || (a.effects.flag !== undefined && HEARING_FLAGS.has(a.effects.flag));
}

/** Õhtu seab selle lipu, kui arst valib esimest korda 🏛 tegevuse (vt `settleEvening`). */
export const CAMPAIGN_FLAG = 'ohtu_kuulamisele';

/**
 * Arst pole ühtki õhtut kuulamisele kulutanud (ühtki 🏛 tegevust). Laua taga hästi töötaja, kes õhtuid ei kasuta,
 * jääb kuulamisel kaugele maha ega saa enne 30. päeva aru, miks: tema jaoks on Kertu meeldetuletuskõne (päev 10).
 * Liitlased ja tunnistajad telefonikõnedest siia ei loe: need ei ole veel õhtune töö.
 */
export function hearingIdle(s: GameState): boolean {
  return !s.flags.includes(CAMPAIGN_FLAG);
}

/**
 * Õe Maie vahekokkuvõtted: nendel õhtutel ütleb ta, kuidas kuulamine praegu paistab. Ilma arvudeta, aga sama
 * arvutusega, mis hääletus (`forecastVote`): mängija saab teada, et õhtud ja tõendid loevad, enne kui on hilja.
 */
export const HEARING_CHECKPOINTS = [12, 19, 25];
/** Nii palju enamusest allpool on seis „kaugel". */
export const HEARING_FAR = 12;

/** `papers`: samuti kaugel, aga liitlasi on ja puudu on tõendid („pole kedagi rääkimas" oleks vale). */
export type HearingOutlook = 'far' | 'papers' | 'close' | 'ahead';
const ENOUGH_ALLIES = 2;
/** Kaustas on midagi: kopeeritud paber või tõend, mille andis kõne, õhtu või audit. */
const hasPapers = (s: GameState) => s.evidence > 0 || EVIDENCE.some((e) => s.flags.includes(e.from));

/** Kuidas kuulamine selle õhtu seisuga paistab, kui täna on vahekokkuvõtte päev; muidu undefined. */
export function hearingOutlook(day: number, s: GameState): HearingOutlook | undefined {
  if (!HEARING_CHECKPOINTS.includes(day)) return undefined;
  const votes = forecastVote(s).against;
  return votes >= VOTE.majority ? 'ahead' : votes >= VOTE.majority - HEARING_FAR ? 'close' : !hasPapers(s) && alliesOf(s).length >= ENOUGH_ALLIES ? 'papers' : 'far';
}

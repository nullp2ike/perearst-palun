import { CLAIMS, type Claim } from '../content/hearing';
import { EVIDENCE, weakFlag, WITNESSES, type EvidenceItem, type Witness } from '../content/hearing/evidence';
import type { GameState } from '../state/gameState';

/** Kuulamine ja hääletus on kampaania lõpus, pärast viimast päeva (eelvaade: `?kuulamine`). */
export const HEARING_DAY = 30;

export type Answer = { kind: 'evidence'; id: string } | { kind: 'witness'; id: string } | { kind: 'silent' };

/** refuted: tõend/tunnistaja lükkas väite ümber · wrong: vale tõend või tunnistaja (väide jääb, hääli läheb) · silent: vaikisid. */
export type Outcome = 'refuted' | 'wrong' | 'silent';

export interface ClaimOutcome {
  claim: Claim;
  answer: Answer;
  outcome: Outcome;
  /** Ümber lükatud nõrga tõendiga (alla on joonitud vale rida): loeb umbes poole vähem. */
  weak?: boolean;
}

export interface HearingResult {
  /** Lõplik tulemus iga väite kohta (vale tõendi järel uuesti proovitud väide loeb viimase vastuse järgi). */
  outcomes: ClaimOutcome[];
  /** Valed vastused kokku (tõendid ja tunnistajad). */
  wrong: number;
  /** Neist valed tunnistajad (ülejäänud on valed tõendid). */
  wrongWitness?: number;
}

/** Väited, mis selle mängija kuulamisel esitatakse. */
export function claimsFor(s: GameState): Claim[] {
  return CLAIMS.filter(
    (c) => (c.orFlag !== undefined && s.flags.includes(c.orFlag)) || ((!c.ifFlag || s.flags.includes(c.ifFlag)) && (!c.ifNotFlag || !s.flags.includes(c.ifNotFlag)) && (c.ifAuditRisk === undefined || s.auditRisk >= c.ifAuditRisk)),
  );
}

export function heldEvidence(s: GameState): EvidenceItem[] {
  return EVIDENCE.filter((e) => s.flags.includes(e.from));
}

export function heldWitnesses(s: GameState): Witness[] {
  return WITNESSES.filter((w) => (w.need ? w.need(s) : s.flags.includes(w.from)) && !(w.unless && s.flags.includes(w.unless)));
}

/** Kuulamise loogika ilma kasutajaliideseta (kasutavad stseen, simulaator ja testid). */
export class HearingSession {
  readonly claims: Claim[];
  readonly evidence: EvidenceItem[];
  /** Nõrkade tõendite id-d. */
  readonly weak: Set<string>;
  private readonly witnesses: Witness[];
  private readonly used = new Set<string>();
  private readonly outcomes: ClaimOutcome[] = [];
  private i = 0;
  wrong = 0;
  wrongWitness = 0;
  /** Praeguse väite juures juba valeks osutunud tõendid (ka pärast lehe uuesti laadimist). */
  readonly triedNow = new Set<string>();

  constructor(s: GameState) {
    this.claims = claimsFor(s);
    this.evidence = heldEvidence(s);
    this.weak = new Set(this.evidence.filter((e) => s.flags.includes(weakFlag(e.id))).map((e) => e.id));
    this.witnesses = heldWitnesses(s);
    // Pooleli kuulamine (leht laaditi uuesti): antud vastused jäävad kehtima.
    try {
      for (const a of s.hearingAnswers ?? []) this.present(a);
    } catch {
      // Salvestus ei sobi enam (nt sisu muutus) — alusta puhtalt.
      this.used.clear();
      this.triedNow.clear();
      this.outcomes.length = 0;
      this.i = 0;
      this.wrong = 0;
      this.wrongWitness = 0;
      delete s.hearingAnswers;
    }
  }

  get current(): Claim | undefined {
    return this.claims[this.i];
  }

  get done(): boolean {
    return this.i >= this.claims.length;
  }

  /** Tunnistajad, keda veel kutsutud pole. */
  availableWitnesses(): Witness[] {
    return this.witnesses.filter((w) => !this.used.has(w.id));
  }

  /** Vastab praegusele väitele. Vale tõendi järel jääb sama väide alles (võib proovida uuesti või vaikida). */
  present(answer: Answer): ClaimOutcome {
    const claim = this.current;
    if (!claim) throw new Error('present(): kuulamine on läbi');
    let outcome: Outcome;
    if (answer.kind === 'silent') outcome = 'silent';
    else if (answer.kind === 'evidence') {
      if (!this.evidence.some((e) => e.id === answer.id)) throw new Error(`present(): tõendit ${answer.id} pole`);
      outcome = claim.refutedBy.includes(answer.id) ? 'refuted' : 'wrong';
    } else {
      if (!this.availableWitnesses().some((w) => w.id === answer.id)) throw new Error(`present(): tunnistajat ${answer.id} pole`);
      this.used.add(answer.id); // tunnistaja räägib ühe korra, ka siis, kui ta ei aita
      outcome = claim.witnesses.includes(answer.id) ? 'refuted' : 'wrong';
    }
    const res: ClaimOutcome = { claim, answer, outcome };
    if (outcome === 'refuted' && answer.kind === 'evidence' && this.weak.has(answer.id)) res.weak = true;
    if (outcome === 'wrong') {
      this.wrong++;
      if (answer.kind === 'witness') this.wrongWitness++;
      if (answer.kind === 'evidence') this.triedNow.add(answer.id);
    } else {
      this.triedNow.clear();
      this.outcomes.push(res);
      this.i++;
    }
    return res;
  }

  result(): HearingResult {
    return { outcomes: [...this.outcomes], wrong: this.wrong, wrongWitness: this.wrongWitness };
  }
}

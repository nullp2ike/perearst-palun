import { t } from '../i18n';
import type { GameState } from '../state/gameState';
import type { HearingResult } from './hearing';

/** Hääletuse kaalud (andmed, mitte loogika — tasakaalustamiseks siin). */
export const VOTE = {
  seats: 101,
  /** Säilitamise poolt enne kuulamist (erakondade seisukohad). Võiduks on vaja `majority`. */
  baseAgainst: 30,
  majority: 51,
  perWrong: 2,
  perAlly: 1,
  /** Liitlastest tuleb kõige rohkem nii mitu häält: kuulamine peab loeb rohkem kui kontaktid. */
  allyMax: 8,
  media: 3,
  /** Kertu teine lugu kuulamise hommikul. */
  media2: 2,
  /** Ettevalmistatud kõne. */
  speech: 2,
  /** Korda seatud tõendite kaust (päev 25). */
  folder: 1,
  /** Iga nii mitu patsienti üle/alla 1400 annab/võtab ühe hääle. */
  listStep: 25,
  listBase: 1400,
  /** Iga nii mitu auditiriski punkti võtab ühe hääle. */
  auditStep: 25,
};

export interface VoteLine {
  reason: string;
  votes: number;
}

export interface VoteTally {
  /** Omandipiirangu säilitamise poolt. */
  against: number;
  /** Omandipiirangu kaotamise poolt. */
  for: number;
  kept: boolean;
  lines: VoteLine[];
}

export function tallyVote(s: GameState, h: HearingResult): VoteTally {
  const lines: VoteLine[] = [{ reason: t('vote.base'), votes: VOTE.baseAgainst }];
  for (const o of h.outcomes) {
    if (!o.claim.attack && o.outcome === 'refuted') lines.push({ reason: t('vote.claim', { label: o.claim.label }), votes: o.claim.swing });
    if (o.claim.attack && o.outcome !== 'refuted') lines.push({ reason: t('vote.attackLost', { label: o.claim.label }), votes: -o.claim.swing });
  }
  if (h.wrong) lines.push({ reason: t('vote.credibility', { n: h.wrong }), votes: -h.wrong * VOTE.perWrong });
  if (s.allies) lines.push({ reason: t('vote.allies', { n: s.allies }), votes: Math.min(s.allies * VOTE.perAlly, VOTE.allyMax) });
  if (s.flags.includes('toendid_ajakirjanikule')) lines.push({ reason: t('vote.media'), votes: VOTE.media });
  if (s.flags.includes('artikkel_teine')) lines.push({ reason: t('vote.media2'), votes: VOTE.media2 });
  if (s.flags.includes('kone_valmis')) lines.push({ reason: t('vote.speech'), votes: VOTE.speech });
  if (s.flags.includes('kaust_korras')) lines.push({ reason: t('vote.folder'), votes: VOTE.folder });
  const list = Math.trunc((s.listSize - VOTE.listBase) / VOTE.listStep);
  if (list) lines.push({ reason: t('vote.list', { n: s.listSize }), votes: list });
  const audit = Math.floor(s.auditRisk / VOTE.auditStep);
  if (audit) lines.push({ reason: t('vote.audit', { n: s.auditRisk }), votes: -audit });

  const against = Math.max(0, Math.min(VOTE.seats, lines.reduce((sum, l) => sum + l.votes, 0)));
  return { against, for: VOTE.seats - against, kept: against >= VOTE.majority, lines };
}

/** Lõpp pärast hääletust. */
export function voteEnding(s: GameState, v: VoteTally): string {
  if (v.kept) return s.burnout >= 80 ? 'piirang_jaab_labipolenud' : 'piirang_jaab';
  return 'piirang_kaob';
}

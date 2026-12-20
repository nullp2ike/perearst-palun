import { t } from '../i18n';
import type { GameState } from '../state/gameState';
import type { HearingResult } from './hearing';

/** Hääletuse kaalud (andmed, mitte loogika — tasakaalustamiseks siin). */
export const VOTE = {
  seats: 101,
  /** Säilitamise poolt enne kuulamist (erakondade seisukohad). Võiduks on vaja `majority`. */
  baseAgainst: 30,
  /** MegaKliiniku lobitöö: võtab säilitamise poolt hääli enne, kui kuulamine algab. */
  lobby: 13,
  majority: 51,
  perWrong: 2,
  perAlly: 1,
  /** Liitlastest tuleb kõige rohkem nii mitu häält: kuulamine peab loeb rohkem kui kontaktid. */
  allyMax: 6,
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

/** Lipud, mis toovad hääletusel otse hääli (ajakirjandus, Kertu teine lugu, kõne, tõendite kaust). */
export const VOTE_FLAGS = ['toendid_ajakirjanikule', 'artikkel_teine', 'kone_valmis', 'kaust_korras'] as const;

export interface VoteLine {
  /** Püsiv võti (kuulamise häältelugeja leiab selle järgi, mida vastus muutis): `base`, `claim:<id>`, `attack:<id>`, `allies` jne. */
  key: string;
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
  const lines: VoteLine[] = [
    { key: 'base', reason: t('vote.base'), votes: VOTE.baseAgainst },
    { key: 'lobby', reason: t('vote.lobby'), votes: -VOTE.lobby },
  ];
  for (const o of h.outcomes) {
    const costs = o.claim.attack || o.claim.counter;
    if (!costs && o.outcome === 'refuted') lines.push({ key: `claim:${o.claim.id}`, reason: t('vote.claim', { label: o.claim.label }), votes: o.claim.swing });
    if (costs && o.outcome !== 'refuted') {
      const kind = o.claim.counter ? 'counter' : 'attack';
      lines.push({ key: `${kind}:${o.claim.id}`, reason: t(o.claim.counter ? 'vote.counterLost' : 'vote.attackLost', { label: o.claim.label }), votes: -o.claim.swing });
    }
  }
  if (h.wrong) lines.push({ key: 'credibility', reason: t('vote.credibility', { n: h.wrong }), votes: -h.wrong * VOTE.perWrong });
  if (s.allies) lines.push({ key: 'allies', reason: t('vote.allies', { n: s.allies }), votes: Math.min(s.allies * VOTE.perAlly, VOTE.allyMax) });
  if (s.flags.includes('toendid_ajakirjanikule')) lines.push({ key: 'media', reason: t('vote.media'), votes: VOTE.media });
  if (s.flags.includes('artikkel_teine')) lines.push({ key: 'media2', reason: t('vote.media2'), votes: VOTE.media2 });
  if (s.flags.includes('kone_valmis')) lines.push({ key: 'speech', reason: t('vote.speech'), votes: VOTE.speech });
  if (s.flags.includes('kaust_korras')) lines.push({ key: 'folder', reason: t('vote.folder'), votes: VOTE.folder });
  const list = Math.trunc((s.listSize - VOTE.listBase) / VOTE.listStep);
  if (list) lines.push({ key: 'list', reason: t('vote.list', { n: s.listSize }), votes: list });
  const audit = Math.floor(s.auditRisk / VOTE.auditStep);
  if (audit) lines.push({ key: 'audit', reason: t('vote.audit', { n: s.auditRisk }), votes: -audit });

  const against = Math.max(0, Math.min(VOTE.seats, lines.reduce((sum, l) => sum + l.votes, 0)));
  return { against, for: VOTE.seats - against, kept: against >= VOTE.majority, lines };
}

/** Lõpp pärast hääletust. */
export function voteEnding(s: GameState, v: VoteTally): string {
  if (v.kept) return s.burnout >= 80 ? 'piirang_jaab_labipolenud' : 'piirang_jaab';
  return 'piirang_kaob';
}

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
  /**
   * Nimistu võrreldakse MegaKliiniku äriplaani prognoosiga (nii palju patsiente pidi sul hääletuse päevaks alles
   * jääma): iga `listStep` üle/alla annab/võtab ühe hääle, kokku kõige rohkem `listMax`.
   */
  listStep: 25,
  listBase: 1150,
  listMax: 5,
  /** Iga nii mitu auditiriski punkti võtab ühe hääle. */
  auditStep: 25,
  /** Praksise aruanne, mida esimees enne arutelu ette loeb: õigete otsuste osakaal (kõige kõrgem täidetud lävi loeb). */
  accuracy: [
    [0.95, 3],
    [0.9, 2],
    [0.8, 1],
  ] as [number, number][],
  /** Õigesti kiirabiga saadetud patsiendid: iga `emergencyStep` annab hääle, kokku kõige rohkem `emergencyMax`. */
  emergencyStep: 5,
  emergencyMax: 3,
  /** Ennetus (vaktsineeritud ja nõustatud): iga `preventionStep` annab hääle, kokku kõige rohkem `preventionMax`. */
  preventionStep: 5,
  preventionMax: 2,
};

/** Nii palju on väites vastust väärt nõrk tõend: pool, alla ümardatud. */
export const weakVotes = (swing: number) => Math.floor(swing / 2);

/** Hääletuse read, mis tulevad praksise aruandest (esimees loeb need ette enne esimest väidet). */
export const RECORD_KEYS = ['list', 'accuracy', 'emergencies', 'prevention', 'audit'] as const;

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** Õigesti kiirabiga saadetud patsiendid kogu mängu jooksul (kirjad ei loe). */
export const emergenciesCaught = (s: GameState) => s.history.filter((h) => h.stamp === 'kiirabi' && h.correct && !h.remote).length;

/** Praksise aruande read: nimistu MegaKliiniku prognoosi vastu, õiged otsused, päästetud, ennetus ja auditirisk. */
export function recordLines(s: GameState): VoteLine[] {
  const lines: VoteLine[] = [];
  const list = clamp(Math.trunc((s.listSize - VOTE.listBase) / VOTE.listStep), -VOTE.listMax, VOTE.listMax);
  if (list) lines.push({ key: 'list', reason: t('vote.list', { n: s.listSize, forecast: VOTE.listBase }), votes: list });
  const share = s.stats.seen ? s.stats.correct / s.stats.seen : 0;
  const acc = VOTE.accuracy.find(([min]) => share >= min)?.[1] ?? 0;
  if (acc) lines.push({ key: 'accuracy', reason: t('vote.accuracy', { n: Math.round(share * 100) }), votes: acc });
  const caught = emergenciesCaught(s);
  const em = Math.min(VOTE.emergencyMax, Math.floor(caught / VOTE.emergencyStep));
  if (em) lines.push({ key: 'emergencies', reason: t('vote.emergencies', { n: caught }), votes: em });
  const prevented = s.stats.prevention ?? 0;
  const pr = Math.min(VOTE.preventionMax, Math.floor(prevented / VOTE.preventionStep));
  if (pr) lines.push({ key: 'prevention', reason: t('vote.prevention', { n: prevented }), votes: pr });
  const audit = Math.floor(s.auditRisk / VOTE.auditStep);
  if (audit) lines.push({ key: 'audit', reason: t('vote.audit', { n: s.auditRisk }), votes: -audit });
  return lines;
}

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
    if (!costs && o.outcome === 'refuted') lines.push({ key: `claim:${o.claim.id}`, reason: t(o.weak ? 'vote.claimWeak' : 'vote.claim', { label: o.claim.label }), votes: o.weak ? weakVotes(o.claim.swing) : o.claim.swing });
    if (costs && o.weak) lines.push({ key: `held:${o.claim.id}`, reason: t('vote.heldWeak', { label: o.claim.label }), votes: weakVotes(o.claim.swing) - o.claim.swing });
    if (costs && o.outcome !== 'refuted') {
      const kind = o.claim.counter ? 'counter' : 'attack';
      lines.push({ key: `${kind}:${o.claim.id}`, reason: t(o.claim.counter ? 'vote.counterLost' : 'vote.attackLost', { label: o.claim.label }), votes: -o.claim.swing });
    }
  }
  const wrongWitness = h.wrongWitness ?? 0;
  const wrongEvidence = h.wrong - wrongWitness;
  if (wrongEvidence) lines.push({ key: 'wrongEvidence', reason: wrongEvidence === 1 ? t('hearing.count.wrong') : t('vote.credibility', { n: wrongEvidence }), votes: -wrongEvidence * VOTE.perWrong });
  if (wrongWitness) lines.push({ key: 'wrongWitness', reason: wrongWitness === 1 ? t('hearing.count.wrongWitness') : t('vote.wrongWitness', { n: wrongWitness }), votes: -wrongWitness * VOTE.perWrong });
  if (s.allies) lines.push({ key: 'allies', reason: t('vote.allies', { n: s.allies }), votes: Math.min(s.allies * VOTE.perAlly, VOTE.allyMax) });
  if (s.flags.includes('toendid_ajakirjanikule')) lines.push({ key: 'media', reason: t('vote.media'), votes: VOTE.media });
  if (s.flags.includes('artikkel_teine')) lines.push({ key: 'media2', reason: t('vote.media2'), votes: VOTE.media2 });
  if (s.flags.includes('kone_valmis')) lines.push({ key: 'speech', reason: t('vote.speech'), votes: VOTE.speech });
  if (s.flags.includes('kaust_korras')) lines.push({ key: 'folder', reason: t('vote.folder'), votes: VOTE.folder });
  lines.push(...recordLines(s));

  const against = Math.max(0, Math.min(VOTE.seats, lines.reduce((sum, l) => sum + l.votes, 0)));
  return { against, for: VOTE.seats - against, kept: against >= VOTE.majority, lines };
}

/**
 * Hääletuse kõige suuremad mõjutajad: esmalt need, mis tulemuse suunas lugesid (võidu järel toodud, kaotuse järel
 * kaotatud hääled), siis ülejäänud. Lähteseis ja lobitöö on igas mängus samad ega ole mängija teha: need on ainult täies arvestuses.
 */
export function voteReasons(v: VoteTally, n = 3): VoteLine[] {
  const own = v.lines.filter((l) => l.key !== 'base' && l.key !== 'lobby' && l.votes);
  const helped = (l: VoteLine) => l.votes > 0 === v.kept;
  return own.sort((a, b) => Number(helped(b)) - Number(helped(a)) || Math.abs(b.votes) - Math.abs(a.votes)).slice(0, n);
}

/** Lõpp pärast hääletust. */
export function voteEnding(s: GameState, v: VoteTally): string {
  if (v.kept) return s.burnout >= 80 ? 'piirang_jaab_labipolenud' : 'piirang_jaab';
  return 'piirang_kaob';
}

import { DAYS, findCase } from '../content/days';
import { TOOL_LABEL } from '../content/reference';
import type { PatientCase, Tool } from '../content/types';
import { t } from '../i18n';
import type { AuditAnswer, DecisionRecord, GameState } from '../state/gameState';

/** Tervisekassa auditi numbrid (tasakaalustamiseks siin). */
export const AUDIT = {
  /** Audit tuleb järgmisel hommikul, kui õhtune auditirisk on vähemalt nii suur. */
  threshold: 50,
  /** Pärast auditit langeb risk sellele tasemele. */
  resetTo: 20,
  /** Mitu otsust audiitor üle vaatab, sõltuvalt riskist: [risk vähemalt, leide]. */
  depth: [
    [90, 4],
    [75, 3],
    [0, 2],
  ] as [number, number][],
  /** Trahvid leiu kohta (€). */
  fineAdmit: 30,
  fineBribe: 40,
  fineFalse: 60,
  /** Rikkumispunktid: tunnistatud viga 1, vale põhjendus 2, altkäemaks 2. */
  points: { admitted: 1, false: 2, bribe: 2 },
  /** Nii mitu punkti ühes auditis → tegevusluba peatatakse. Korduval auditil on piir madalam. */
  revokeAt: 4,
  revokeAtRepeat: 3,
};

export type FindingKind = 'altkaemaks' | 'eelarve' | 'kiirabi' | 'vale_otsus';

/** Leid: üks otsus, mida audiitor küsib. `options` on põhjendused; ainult üks neist kuulub sellele patsiendile. */
export interface Finding {
  record: DecisionRecord;
  case: PatientCase;
  kind: FindingKind;
  options: string[];
  /** Selle patsiendi tegelik selgitus `options` hulgas (-1, kui põhjendada ei saa, nt altkäemaks). */
  real: number;
}

/** dropped: põhjendatud, leid kaob · admitted: tunnistasid · false: vale põhjendus (tõsine). */
export type FindingOutcome = 'dropped' | 'admitted' | 'false';

export interface AuditResult {
  outcomes: { finding: Finding; outcome: FindingOutcome }[];
  fines: number;
  /** Rikkumispunktid ja piir, millest alates tegevusluba peatatakse. */
  points: number;
  limit: number;
  revoked: boolean;
}

export function needsAudit(s: GameState): boolean {
  return s.auditRisk >= AUDIT.threshold;
}

const PRIORITY: Record<FindingKind, number> = { altkaemaks: 4, eelarve: 3, kiirabi: 2, vale_otsus: 1 };

function kindOf(r: DecisionRecord): FindingKind | undefined {
  if (r.bribe) return 'altkaemaks';
  if (r.overBudget) return 'eelarve';
  if (r.stamp === 'kiirabi') return 'kiirabi';
  // Vale keeldumine on patsiendi kaebus, mitte Tervisekassa raha: audit vaatab ainult kulutusi.
  if (!r.correct && r.stamp !== 'keeldu') return 'vale_otsus';
  return undefined;
}

/** Väike deterministlik räsi, et valikud ja nende järjekord oleksid igal korral samad. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Mis otsust toetas: läbivaatuse tulemus, digiloo kanne või taotluse põhjus (alati kujul „Allikas: sisu"). */
export function supportOf(c: PatientCase): string {
  const exam = c.auditTool && c.exam?.[c.auditTool] ? ([c.auditTool, c.exam[c.auditTool]] as const) : Object.entries(c.exam ?? {}).find(([, r]) => r?.fact);
  if (exam) return `${TOOL_LABEL[exam[0] as Tool].name}: ${exam[1]!.result}`;
  const dl = c.digilugu?.find((e) => e.fact);
  if (dl) return `${t('audit.digilugu')}: ${dl.text}`;
  const reason = c.documents.flatMap((d) => d.fields).find((f) => f.fact?.endsWith('.pohjus'));
  if (reason) return `${t('audit.application')}: ${reason.value}`;
  return `${t('audit.application')}: ${c.wants}`;
}

/** Teiste patsientide tõendid segajateks (alates sama päeva juhtumitest, et need oleksid usutavad). */
function distractors(c: PatientCase, day: number, n: number): string[] {
  const own = supportOf(c);
  const pool = [...DAYS[day - 1].patients, ...DAYS.flatMap((d) => d.patients)]
    .map(supportOf)
    .filter((w, i, all) => w !== own && all.indexOf(w) === i);
  const start = hash(c.id) % pool.length;
  return Array.from({ length: n }, (_, i) => pool[(start + i * 7) % pool.length]).filter((w, i, all) => all.indexOf(w) === i);
}

export function findingCount(risk: number): number {
  return AUDIT.depth.find(([min]) => risk >= min)![1];
}

/** Audiitori leiud: kõige riskantsemad otsused pärast eelmist auditit. */
export function findingsFor(s: GameState): Finding[] {
  return s.history
    .map((record, i) => ({ record, i, kind: kindOf(record), case: findCase(record.caseId) }))
    .filter((x): x is { record: DecisionRecord; i: number; kind: FindingKind; case: PatientCase } => !x.record.audited && !!x.kind && !!x.case)
    .sort((a, b) => PRIORITY[b.kind] - PRIORITY[a.kind] || b.i - a.i)
    .slice(0, findingCount(s.auditRisk))
    .map(({ record, kind, case: c }) => {
      if (kind === 'altkaemaks') return { record, case: c, kind, options: [], real: -1 };
      const real = supportOf(c);
      const opts = [real, ...distractors(c, record.day, 2)];
      const shift = hash(`${c.id}:${record.day}`) % opts.length;
      const options = opts.map((_, i) => opts[(i + shift) % opts.length]);
      return { record, case: c, kind, options, real: options.indexOf(real) };
    });
}

/** Auditi loogika ilma kasutajaliideseta. */
export class AuditSession {
  readonly findings: Finding[];
  private readonly outcomes: AuditResult['outcomes'] = [];
  private readonly limit: number;

  constructor(s: GameState) {
    this.findings = findingsFor(s);
    this.limit = s.audits > 0 ? AUDIT.revokeAtRepeat : AUDIT.revokeAt;
    // Pooleli audit (leht laaditi uuesti): antud vastused jäävad kehtima.
    const saved = s.auditAnswers ?? [];
    try {
      for (const a of saved) this.answer(a);
    } catch {
      // Salvestus ei sobi enam leidudega (nt sisu muutus) — alusta puhtalt.
      this.outcomes.length = 0;
      delete s.auditAnswers;
    }
  }

  get current(): Finding | undefined {
    return this.findings[this.outcomes.length];
  }

  get done(): boolean {
    return this.outcomes.length >= this.findings.length;
  }

  /** Vastab praegusele leiule: põhjenduse indeks `options` hulgas või 'admit'. */
  answer(choice: AuditAnswer): FindingOutcome {
    const f = this.current;
    if (!f) throw new Error('answer(): audit on läbi');
    let outcome: FindingOutcome;
    if (choice === 'admit') outcome = 'admitted';
    else {
      if (f.kind === 'altkaemaks' || choice < 0 || choice >= f.options.length) throw new Error('answer(): sellele leiule põhjendust pole');
      outcome = f.record.correct && choice === f.real ? 'dropped' : 'false';
    }
    this.outcomes.push({ finding: f, outcome });
    return outcome;
  }

  result(): AuditResult {
    let fines = 0;
    let points = 0;
    for (const { finding, outcome } of this.outcomes) {
      if (outcome === 'false') {
        fines += AUDIT.fineFalse;
        points += AUDIT.points.false;
      } else if (outcome === 'admitted') {
        const bribe = finding.kind === 'altkaemaks';
        fines += bribe ? AUDIT.fineBribe : AUDIT.fineAdmit;
        points += bribe ? AUDIT.points.bribe : AUDIT.points.admitted;
      }
    }
    return { outcomes: [...this.outcomes], fines, points, limit: this.limit, revoked: points >= this.limit };
  }
}

/** Rakendab auditi tulemuse: trahvid, riski langus, lipud; liiga palju tõsiseid leide → tegevusloa peatamine. */
export function applyAudit(s: GameState, r: AuditResult): void {
  delete s.auditAnswers;
  s.money -= r.fines;
  s.auditRisk = Math.min(s.auditRisk, AUDIT.resetTo);
  s.audits++;
  for (const rec of s.history) rec.audited = true;
  const flag = (f: string) => !s.flags.includes(f) && s.flags.push(f);
  const unflag = (f: string) => (s.flags = s.flags.filter((x) => x !== f));
  flag('auditeeritud');
  // Kehtib viimase auditi otsus: puhas akt ja leiud ei saa korraga käes olla.
  const unjustified = r.outcomes.some((o) => o.outcome !== 'dropped');
  unflag(unjustified ? 'audit_puhas' : 'audit_leiti');
  flag(unjustified ? 'audit_leiti' : 'audit_puhas');
  // Altkäemaksu lõputekst ainult siis, kui just see audit leidis altkäemaksu.
  if (r.outcomes.some((o) => o.finding.kind === 'altkaemaks')) flag('audit_altkaemaks');
  else unflag('audit_altkaemaks');
  if (r.revoked) s.pendingEnding = 'litsents';
}

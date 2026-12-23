import { perksOf } from './doctors';
import { DAYS, findCase } from '../content/days';
import { TOOL_LABEL } from '../content/reference';
import type { PatientCase, Tool } from '../content/types';
import { t } from '../i18n';
import type { AuditAnswer, DecisionRecord, GameState } from '../state/gameState';
import { hash } from './hash';
import { remoteView } from './inbox';
import { allCases } from './alternates';

/** Tervisekassa auditi numbrid (tasakaalustamiseks siin). */
export const AUDIT = {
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
  /**
   * Rikkumispunktid: tunnistatud viga 1, vale põhjendus 2. Altkäemaks: esimesel korral 1 (hoiatus), pärast hoiatust 2.
   * Altkäemaksu trahvile lisandub kingi rahaline väärtus: see makstakse tagasi.
   */
  points: { admitted: 1, false: 2, bribe: 2, bribeFirst: 1 },
  /** Harjumus: iga varem vastu võetud altkäemaks lisab järgmise kingi auditiriskile nii palju. */
  bribeHabit: 5,
  /** Nii mitu punkti ühes auditis → tegevusluba peatatakse. Korduval auditil on piir madalam. */
  revokeAt: 4,
  revokeAtRepeat: 3,
};

export type FindingKind = 'altkaemaks' | 'kiirabi' | 'vale_otsus';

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
  /** Altkäemaks leiti esimest korda: hoiatus (järgmine leitud kink on raske rikkumine). */
  warning?: boolean;
}

export function needsAudit(s: GameState): boolean {
  return s.auditRisk >= perksOf(s).auditAt;
}

/** Reegli või hommikuse teate tekst: `{audit}` on selle arsti auditi piir (sõltub arstist ja raamatupidajast). */
export const withAuditLimit = (text: string, s: Pick<GameState, 'persona' | 'investments'>): string => text.replace('{audit}', String(perksOf(s).auditAt));

const PRIORITY: Record<FindingKind, number> = { altkaemaks: 3, kiirabi: 2, vale_otsus: 1 };

function kindOf(r: DecisionRecord): FindingKind | undefined {
  if (r.bribe) return 'altkaemaks';
  if (r.stamp === 'kiirabi') return 'kiirabi';
  // Vale keeldumine on patsiendi kaebus, mitte Tervisekassa raha: audit vaatab ainult kulutusi.
  if (!r.correct && r.stamp !== 'keeldu') return 'vale_otsus';
  return undefined;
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
  const pool = [...allCases(DAYS[day - 1]), ...DAYS.flatMap(allCases)]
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
    .map((record, i) => {
      const found = findCase(record.caseId);
      // Kirja peale tehtud otsuse põhjenduseks ei saa olla läbivaatus, mida arst ei teinud.
      return { record, i, kind: kindOf(record), case: found && record.remote ? remoteView(found) : found };
    })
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
  private readonly warned: boolean;

  constructor(s: GameState) {
    this.findings = findingsFor(s);
    this.warned = !!s.bribeWarned;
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
      // Audit vaatab kulutust: õige tempel õige tõendiga on põhjendatud ka siis, kui diagnoos läks valesti.
      // Tühja vaktsiinikapi ajal oli õige KEELDU, nagu arst seda laua taga nägi, mitte sisus kirjas olev KINNITA.
      const right = f.record.emptyCabinet ? ['keeldu'] : f.case.correct;
      const stampOk = f.record.correct || (right.includes(f.record.stamp) && !f.record.untested);
      outcome = stampOk && !f.record.interrupted && choice === f.real ? 'dropped' : 'false';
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
        fines += bribe ? AUDIT.fineBribe + bribePayback(finding) : AUDIT.fineAdmit;
        points += bribe ? (this.warned ? AUDIT.points.bribe : AUDIT.points.bribeFirst) : AUDIT.points.admitted;
      }
    }
    const warning = !this.warned && this.outcomes.some((o) => o.finding.kind === 'altkaemaks');
    return { outcomes: [...this.outcomes], fines, points, limit: this.limit, revoked: points >= this.limit, warning };
  }
}

/** Altkäemaksuna saadud raha, mis tuleb leiu korral tagasi maksta. */
export function bribePayback(f: Finding): number {
  return f.kind === 'altkaemaks' ? Math.max(0, f.case.bribe?.accept.money ?? 0) : 0;
}

/** Järgmise altkäemaksu auditirisk: kingi oma risk pluss harjumus (iga varem vastu võetud altkäemaks lisab `bribeHabit`). */
export function bribeRisk(s: GameState, base: number): { risk: number; habit: number } {
  const habit = AUDIT.bribeHabit * s.history.filter((r) => r.bribe).length;
  return { risk: base + habit, habit };
}

/** Rakendab auditi tulemuse: trahvid, riski langus, lipud; liiga palju tõsiseid leide → tegevusloa peatamine. */
export function applyAudit(s: GameState, r: AuditResult): void {
  delete s.auditAnswers;
  s.money -= r.fines;
  if (r.fines) s.auditFine = r.fines;
  s.auditRisk = Math.min(s.auditRisk, AUDIT.resetTo);
  s.audits++;
  s.auditDays = [...(s.auditDays ?? []), s.day];
  // Üle vaadatud otsused on suletud. Altkäemaksud, milleni audiitor seekord ei jõudnud, jäävad lahtiseks: harjumus tuleb järgmisel auditil välja.
  const reviewed = new Set(r.outcomes.map((o) => o.finding.record));
  for (const rec of s.history) if (!rec.bribe || reviewed.has(rec)) rec.audited = true;
  if (r.warning) s.bribeWarned = true;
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

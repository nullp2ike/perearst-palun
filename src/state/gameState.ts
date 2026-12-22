import { perksOf, type DoctorId } from '../rules/doctors';
import { refundRemoved, type InvestmentId } from '../rules/investments';
import type { Answer } from '../rules/hearing';
import type { Diagnosis, Effects, Stamp, RefusalReason } from '../content/types';
import type { ConditionId } from '../content/mentalHealth';
import type { Difficulty } from '../rules/difficulty';
import type { Midday } from '../rules/midday';
import type { DayResult } from '../rules/session';

export interface FamilyState {
  hungry: number; // päevi järjest söömata
  cold: number;
  childSick: boolean;
}

/** Üks otsus, mida Tervisekassa audit saab hiljem üle vaadata. */
export interface DecisionRecord {
  day: number;
  caseId: string;
  stamp: Stamp;
  diagnosis?: Diagnosis;
  /** KEELDU põhjus, mille arst märkis (vanadel salvestustel puudub). */
  refusal?: RefusalReason;
  correct: boolean;
  overBudget: boolean;
  bribe: boolean;
  /** Otsus tehti kirja peale (arst ei näinud patsienti ega teinud läbivaatust). */
  remote?: true;
  /** Audit on selle otsuse juba üle vaadanud. */
  audited?: boolean;
  /** Visiit katkes (arst lahkus kõne peale) enne otsust; kirje on ainult vastu võetud kingi pärast. */
  interrupted?: true;
  /** Kinnitav test jäi tegemata (auditis ei saa seda testi põhjenduseks tuua). */
  untested?: true;
  /** Riskirühma vaktsiinisoov tuli tühja kapi ajal: õige oli KEELDU (ootenimekiri), mitte sisus kirjas olev KINNITA. */
  emptyCabinet?: true;
}

/** Ühe tööpäeva lõpuseis (õhtu järel): mängu lõpus joonistatakse sellest kuu graafik (vt rules/month.ts). */
export interface DayLog {
  day: number;
  money: number;
  burnout: number;
  list: number;
  /** Tänased trahvid (€). */
  fines: number;
  /** Mitu auditit on seni olnud (kasv näitab, et tol hommikul oli audit). */
  audits: number;
  /** Patsiendid, kes jäid abita või lahkusid ootamata (vanadel salvestustel puudub). */
  unseen?: number;
}

export interface GameState {
  day: number;
  money: number;
  burnout: number; // 0..100
  listSize: number; // nimistu suurus
  auditRisk: number; // 0..100
  evidence: number;
  allies: number;
  budget: number; // uuringufondi kuu osa (€): röntgen, MRT, analüüsid. Eriarsti saatekiri seda ei kuluta.
  flags: string[];
  /** Tasuta gripivaktsiini doosid kapis (riskirühmale). */
  vaccines: number;
  /** Riskirühma patsiendid, kes ootavad järgmist vaktsiinitarnet. `flag` seatakse, kui nad vaktsiini saavad. */
  vaccineWaiting: { name: string; flag?: string }[];
  /** Ootenimekirjas gripiga haigestunud patsient (kord mängus, vt rules/vaccine.ts `WAIT_FLU`). */
  vaccineSick?: string;
  family: FamilyState;
  /** Uue aja saanud patsiendid: tulevad järgmisel tööpäeval esimesena (vt rules/reschedule.ts). */
  /** `started`: visiit algas juba (arst lahkus kõne peale), saabumise mõju ja kink ei kordu. */
  rebooked: { caseId: string; since: number; started?: true }[];
  /** Selle kuu kvaliteedinäitajad: kuu viimasel tööpäeval maksab Tervisekassa nende järgi kvaliteeditasu. */
  month: MonthStats;
  pendingEnding?: string;
  /** Hommikuse auditi trahv: õhtune arveraamat näitab seda eraldi reana. */
  auditFine?: number;
  /** Kuulamisel antud vastused (lehe uuesti laadimine ei lase kuulamist uuesti teha). */
  hearingAnswers?: Answer[];
  /** Hääletuse tulemus (lõpu id), kui kuulamine on läbi. */
  hearingEnding?: string;
  /** Mäng on läbi ja see lõpp on ekraanil: uuesti laadimine näitab sama lõppu. */
  shownEnding?: string;
  /** Mäng algas testija valikutest: lõpud ei lähe lõppude kogusse (vt collection.ts), ka hiljem jätkates. */
  tester?: true;
  /** Arsti välimus (`DOCTOR_LOOKS` indeks), valitud uue mängu alguses. */
  doctor?: number;
  /** Valitud arst: tugevus ja nõrkus (vt rules/doctors.ts); vanadel salvestustel puudub. */
  persona?: DoctorId;
  /** Arsti nimi (mängija võib seda muuta). */
  doctorName?: string;
  /** Kogu mängu otsused; `prevention` = vaktsineeritud ja nõustatud (kuu näitajad on `month`-is ja algavad uuel kuul nullist). */
  stats: { correct: number; wrong: number; seen: number; prevention?: number };
  /** Kõik otsused (auditi jaoks). */
  history: DecisionRecord[];
  /** Mitu auditit on olnud. */
  audits: number;
  /** Audit on altkäemaksu juba leidnud ja hoiatuse teinud: järgmine leitud kink on raske rikkumine. */
  bribeWarned?: boolean;
  /** Mängu seeme juhuslikele sündmustele (src/rules/noShow.ts). 0: juhuslikke sündmusi pole. */
  seed: number;
  /** Usaldus õde Maiega 0..100 (vt rules/maie.ts); mängijale numbrit ei näidata. */
  trust: number;
  /** Kohvijutud Maiega: mis päeval ta rääkis ja kas seda on hiljem meenutatud. */
  coffee: Record<string, { day: number; recalled?: true }>;
  /** Kõrgeim usalduse tase, mille abi Maie on juba pakkunud. */
  maieLevel?: number;
  /** Õhtuti ostetud investeeringud praksisesse (vt rules/investments.ts); puudub = mitte ühtegi. */
  investments?: InvestmentId[];
  /** Maie palk pärast palgatõusu (vaikimisi `NURSE.raised`). */
  nurseWage?: number;
  /** Uue mängu alguses valitud tempo (vt rules/difficulty.ts); puudub = tavaline. */
  difficulty?: Difficulty;
  /** Vaimse tervise teatmik: haigused, mida mängija on vastuvõtul kohanud (vt content/mentalHealth.ts). */
  seenConditions: ConditionId[];
  /** Päevade lõpuseisud kuu graafiku jaoks; vanadel salvestustel puudub. */
  log?: DayLog[];
  /** Laua päev on läbi, õhtu on pooleli: päeva tulemus (lehe uuesti laadimine näitab sama õhtut). */
  pendingEvening?: DayResult;
  /** Vastuvõtt on pooleli: seis on päeva alguse oma ja siin on senised tegevused (vt rules/midday.ts). */
  midday?: Midday;
  /** Päevad, mille hommikul oli Tervisekassa audit (ka mängu lõpetanud audit); vanadel salvestustel puudub. */
  auditDays?: number[];
  /** Pooleli auditi senised vastused (salvestatakse kohe, et lehe uuesti laadimine ei laseks vastust muuta). */
  auditAnswers?: AuditAnswer[];
}

/** Kvaliteeditasu alus (vt rules/economy.ts `qualityBonus`). */
export interface MonthStats {
  seen: number;
  correct: number;
  /** Ennetus: vaktsineeritud ja eluviisi muutma veendunud patsiendid. */
  prevention: number;
  /** Ooteaja rikkumised: äge patsient jäi abita või keegi ootas üle 5 tööpäeva. */
  violations: number;
}

export const emptyMonth = (): MonthStats => ({ seen: 0, correct: 0, prevention: 0, violations: 0 });

/** Auditi vastus: põhjenduse indeks või ülestunnistus. */
export type AuditAnswer = number | 'admit';

export const SAVE_KEY = 'perearst-palun-save-v2';

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Juhuslik seeme uuele mängule (kunagi mitte 0). */
export const randomSeed = () => 1 + Math.floor(Math.random() * 0x7fffffff);

export function newGame(seed = 0): GameState {
  return {
    day: 1,
    money: 120,
    burnout: 10,
    listSize: 1400,
    auditRisk: 0,
    evidence: 0,
    allies: 0,
    budget: 180,
    flags: [],
    vaccines: 0,
    vaccineWaiting: [],
    seenConditions: [],
    family: { hungry: 0, cold: 0, childSick: false },
    rebooked: [],
    month: emptyMonth(),
    stats: { correct: 0, wrong: 0, seen: 0 },
    history: [],
    audits: 0,
    trust: TRUST_START,
    coffee: {},
    seed,
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const addTrust = (s: GameState, n: number) => void (s.trust = clamp(s.trust + (n > 0 ? n * perksOf(s).trustGain : n), 0, 100));

/** Uuele arstile annab Maie võimaluse. */
export const TRUST_START = 10;
/** Usaldus mängus, mis algas enne selle lisamist: nagu tavaline töö ilma kohvijuttudeta. */
const oldTrust = (day: number) => Math.min(30, TRUST_START + day - 1);

export function applyEffects(s: GameState, e: Effects | undefined): void {
  if (!e) return;
  if (e.money) s.money += e.money;
  if (e.burnout) s.burnout = clamp(s.burnout + e.burnout, 0, 100);
  if (e.listSize) s.listSize = Math.max(0, s.listSize + e.listSize);
  if (e.auditRisk) s.auditRisk = clamp(s.auditRisk + e.auditRisk, 0, 100);
  if (e.evidence) s.evidence += e.evidence;
  if (e.allies) s.allies += e.allies;
  if (e.budget) s.budget += e.budget;
  if (e.trust) addTrust(s, e.trust);
  if (e.nurseWage) s.nurseWage = e.nurseWage;
  if (e.vaccines) s.vaccines = Math.max(0, s.vaccines + e.vaccines);
  if (e.childSick) s.family.childSick = true;
  if (e.flag && !s.flags.includes(e.flag)) s.flags.push(e.flag);
}

/** Ennetus (vaktsineeritud või eluviisi muutma veendunud patsient): kuu kvaliteedinäitaja ja kogu mängu aruanne. */
export function addPrevention(s: GameState): void {
  s.month.prevention++;
  s.stats.prevention = (s.stats.prevention ?? 0) + 1;
}

export function save(s: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(s));
  } catch {
    /* privaatrežiim vms */
  }
}

export function load(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    // Vanemates salvestustes uusi välju pole: täida need uue mängu vaikeväärtustega.
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    const base = newGame(randomSeed());
    // Vigase kujuga väli (nt `null` massiivi asemel) asendub vaikeväärtusega; mõistetamatu päev tähendab uut algust.
    const saved = Object.fromEntries(
      Object.entries(parsed).filter(([k, v]) => {
        const want = (base as unknown as Record<string, unknown>)[k];
        if (want === undefined) return v !== null;
        return typeof v === typeof want && Array.isArray(v) === Array.isArray(want) && v !== null && (typeof v !== 'number' || Number.isFinite(v));
      }),
    ) as Partial<GameState>;
    if (!Number.isInteger(saved.day) || saved.day! < 1) return null;
    const s = refundRemoved({ ...base, ...saved, family: { ...base.family, ...saved.family }, month: { ...base.month, ...saved.month }, stats: { ...base.stats, ...saved.stats } });
    if (saved.trust === undefined) s.trust = oldTrust(s.day);
    // Seemneta salvestus saab seemne kohe: muidu loosiks iga uus laadimine juhuslikud sündmused uuesti.
    if (saved.seed === undefined) save(s);
    return s;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

/** Iga päeva hommikune seis: mängu lõpus saab valida, millisest varasemast päevast uuesti proovida. */
export const SNAP_KEY = 'perearst-palun-snapshots-v1';

function readSnaps(): Record<string, GameState> {
  try {
    const all: unknown = JSON.parse(localStorage.getItem(SNAP_KEY) ?? '{}');
    return isRecord(all) ? Object.fromEntries(Object.entries(all).filter(([, v]) => isRecord(v))) as Record<string, GameState> : {};
  } catch {
    return {};
  }
}

function writeSnaps(all: Record<string, GameState>): void {
  try {
    localStorage.setItem(SNAP_KEY, JSON.stringify(all));
  } catch {
    /* privaatrežiim või ruum otsas */
  }
}

/** Salvestab päeva `s.day` hommikuse seisu (sama päeva vana koopia asendub). */
export function saveSnapshot(s: GameState): void {
  const all = readSnaps();
  // Päeva esimene koopia on päris hommik. Hiljem (nt lehe uuesti laadimisel auditi keskel) on seisus juba
  // auditi vastused või tulemus, ja „proovi uuesti" kordaks neid.
  if (all[s.day]) return;
  const { auditAnswers: _answers, ...morning } = s;
  writeSnaps({ ...all, [s.day]: morning as GameState });
}

/** Päevad, mille hommikust saab jätkata (kasvavas järjekorras). */
export function snapshotDays(): number[] {
  return Object.keys(readSnaps()).map(Number).filter((d) => d >= 1).sort((a, b) => a - b);
}

/**
 * Päeva `day` hommikune seis (uute väljade vaikeväärtustega). Hilisemad koopiad kustutatakse: need on teisest
 * mängukäigust, mida enam ei toimu.
 */
export function restoreSnapshot(day: number): GameState | null {
  const all = readSnaps();
  const snap = all[day];
  if (!snap) return null;
  writeSnaps(Object.fromEntries(Object.entries(all).filter(([d]) => Number(d) <= day)));
  const s = { ...newGame(randomSeed()), ...structuredClone(snap) };
  if (snap.trust === undefined) s.trust = oldTrust(day);
  return s;
}

export function clearSnapshots(): void {
  try {
    localStorage.removeItem(SNAP_KEY);
  } catch {
    /* ignore */
  }
}

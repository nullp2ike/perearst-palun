// Ühe tööpäeva reeglid ilma kasutajaliideseta. Laud (scenes/desk.ts) ja simulaator (src/sim) kasutavad mõlemad seda.
import type { DayContent, Diagnosis, Discrepancy, FollowUp, PatientCase, PhoneCall, PhoneOption, Stamp, Tool, CounselReply } from '../content/types';
import { FLU_NEGATIVE, STREP_NEGATIVE } from '../content/reference';
import { t } from '../i18n';
import { applyEffects, type GameState } from '../state/gameState';
import { DAYS } from '../content/days';
import { NO_SHOW, pickNoShow, type NoShow } from './noShow';
import { deliver, vaccineCase, type Delivery } from './vaccine';
import { AI_BLIND_FLAG, AI_FROM_DAY, aiAnswer, aiRight } from './ai';
import { isAcute, MAX_WAIT_DAYS, POSTPONE_PENALTY, rebookedCases, RESCHEDULE_FROM_DAY, waitedDays, WAITED_TOO_LONG } from './reschedule';
import { citationFine, evaluate, factPairKey, findDiscrepancy, referralKind, TEST_COST, type Verdict } from './evaluate';

/** Mängu-minuteid reaalajas sekundis. 480 min / 1.6 ≈ 5 min päev. */
export const CLOCK_SPEED = 1.6;
/** Tööpäeva pikkus mängu-minutites (08:00–16:00). */
export const DAY_LENGTH = 480;
/** Tegevuste hind mängu-minutites. */
export const COST = { question: 4, tool: 3, rapidTest: 8, evidence: 3, phone: 10, followUp: 6, translate: 4, translatePhone: 7, triage: 3, persuade: 5, counsel: 8, ai: 2 };
/** Tervisekassa tasu eluviisi lühinõustamise eest (päris tasu on suurem; teenus on perearstil 2022. aastast). */
export const COUNSEL_FEE = 5;
/** Kiirtestid: võtavad kauem aega ja on negatiivsed, kui juhtum ei ütle teisiti. */
const RAPID_NEGATIVE: Partial<Record<Tool, { result: string; fact: string }>> = { kiirtest: FLU_NEGATIVE, streptotest: STREP_NEGATIVE };
/** Mitu lisaküsimust võib ühele patsiendile esitada. */
export const FOLLOWUP_LIMIT = 1;
/** Kui kaua telefon heliseb, enne kui kõne jääb vastamata (mängu-minutites). */
export const RING_MINUTES = 40;
/** Äge patsient, kes jäi päeva lõpuks abita (või kellele anti ägeda murega uus aeg): läheb mujale. */
export const UNSEEN_PENALTY = -10;
/** Ilma ajata tulijad hakkavad tulema sellest päevast (reegel ja memo on päeval 8). */
export const WALK_IN_FROM_DAY = 8;
/** Uuring üle uuringufondi: Tervisekassa maksab väiksema koefitsiendiga, ülejäänu (see osa) maksab praksis ise. Päris koefitsienti allikad ei nimeta; veerand hoiab tasakaalu nagu enne. */
export const OVER_FUND_SHARE = 0.25;

/** Kes tõlgib: Maie oskab vene keelt, inglise keelt oskab ta lapselaps, asendusõe ajal aitab tõlketelefon. */
export type Translator = 'maie' | 'lapselaps' | 'telefon';

export interface Citation {
  name: string;
  reason: string;
  fine: number;
}

export interface DayResult {
  /** Eraldi makstavate teenuste tasud (eluviisi nõustamine). Visiidi eest perearst tasu ei saa. */
  serviceFees: number;
  fines: number;
  citations: Citation[];
  /** Ägedad patsiendid, kes jäid abita (ootesaalis päeva lõpus või ägeda murega uue ajaga ära saadetud). */
  unseen: number;
  /** Patsiendid, kes said uue aja järgmiseks tööpäevaks. */
  rebooked: number;
  /** Patsiendid, kes ootasid üle 5 tööpäeva ja lahkusid nimistust. */
  left: number;
  seen: number;
  log: string[]; // olulised sündmused õhtuks
  /** Uuringufondi ületanud uuringute osa, mille praksis maksab ise (€). */
  ownTests?: number;
  /** Raha päeva alguses: õhtune vahe (patsientide tasud, kõned, kingid) näidatakse eraldi real. */
  startMoney?: number;
}

export type SessionEvent = { kind: 'closed' } | { kind: 'ring'; call: PhoneCall } | { kind: 'missed'; call: PhoneCall } | { kind: 'walkin'; patient: PatientCase };

/** Ilma ajata tulija: `vastu` = võtan täna vahele, `aeg` = annan aja. */
export type WalkInChoice = 'vastu' | 'aeg';

export type InspectResult = { kind: 'found'; discrepancy: Discrepancy } | { kind: 'already' } | { kind: 'none' };

/** Vaktsiini pakkumise tulemus: `now` = sai kohe, `waiting` = kapp tühi, läks ootenimekirja. */
export interface PersuadeResult {
  option: CounselReply;
  vaccinated?: 'now' | 'waiting';
}

export interface DecideResult {
  verdict: Verdict;
  /** Uuring läks üle uuringufondi. */
  overBudget: boolean;
  /** Vaktsiinidoos: `given` = kapist, `wasted` = anti mitte-riskirühmale, `waiting` = ootenimekirja. */
  vaccine?: 'given' | 'wasted' | 'waiting';
  /** Mitu eurot sellest uuringust maksab praksis ise (fondi ületamise korral). */
  ownCost: number;
  citation?: Citation;
}

export class DaySession {
  minute = 0;
  closed = false;
  current: PatientCase | null = null;
  ringing: { call: PhoneCall; until: number } | null = null;
  readonly queue: PatientCase[];
  readonly calls: PhoneCall[];
  readonly result: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 0, log: [] };
  /** Uue ajaga tagasi tulnud patsiendid: juhtumi id → esimene ootepäev ja kas mure oli äge tema esimesel päeval. */
  private readonly waiting = new Map<string, { since: number; acute: boolean }>();
  private readonly doneCalls = new Set<PhoneCall>();
  private readonly found = new Set<string>();
  private readonly usedTools = new Set<Tool>();
  private asked = 0;
  private translated = false;
  /** Vaktsiini on sellele patsiendile juba pakutud. */
  private persuaded = false;
  /** TI-abilt on selle patsiendi kohta juba küsitud. */
  private aiAsked = false;
  /** Laua taga istuja tuli vaktsiinile, aga kapp oli tühi: KEELDU paneb ta ootenimekirja. */
  private waitlist = false;
  /** Hommikune vaktsiinitarne (kui täna tuli). */
  readonly delivery?: Delivery;
  /** Laua taga istuja kinki võeti vastu (auditi ajaloo jaoks). */
  private bribed = false;
  /** Kes täna kohale ei ilmu (harva). */
  private readonly absent?: NoShow;
  /** Ilma ajata tulijad, kes pole veel ootesaali jõudnud (saabumise järjekorras). */
  private readonly comingWalkIns: PatientCase[];
  /** Ilma ajata tulijad ootesaalis, kelle kohta arst pole veel otsustanud. */
  private readonly waitingWalkIns: PatientCase[] = [];

  constructor(
    readonly s: GameState,
    readonly day: DayContent,
  ) {
    this.calls = day.calls.filter((c) => (!c.ifFlag || s.flags.includes(c.ifFlag)) && (!c.ifNotFlag || !s.flags.includes(c.ifNotFlag)));
    this.result.startMoney = s.money;
    // Tarne enne järjekorda: ootenimekirjast vaktsineeritud ei tule enam gripiga tagasi.
    this.delivery = deliver(s, day);
    if (this.delivery) this.result.log.push(t('vaccine.deliveryLog', { n: this.delivery.doses, served: this.delivery.served.length }));
    const today = day.patients.filter((p) => (!p.ifFlag || s.flags.includes(p.ifFlag)) && (!p.ifNotFlag || !s.flags.includes(p.ifNotFlag)));
    // Eile uue aja saanud tulevad hommikul esimesena.
    const back = rebookedCases(s, day);
    s.rebooked = [];
    for (const b of back) this.waiting.set(b.patient.id, { since: b.since, acute: isAcute(b.original, DAYS.find((d) => d.day === b.since)?.date ?? day.date) });
    const booked = today.filter((p) => !p.walkIn);
    this.queue = [...back.map((b) => b.patient), ...booked];
    this.comingWalkIns = today.filter((p) => p.walkIn).sort((a, b) => a.walkIn!.atMinute - b.walkIn!.atMinute);
    this.absent = pickNoShow(s.seed, day.day, booked);
    if (back.length) this.result.log.push(t('reschedule.backLog', { n: back.length }));
  }

  /** Kell liigub edasi (reaalajas või simulaatoris). Tagastab sündmused: uksed kinni, telefon heliseb, kõne jäi vastamata. */
  /** Tänase vastuvõtu pikkus (vaikimisi `DAY_LENGTH`). */
  get dayLength(): number {
    return this.day.dayLength ?? DAY_LENGTH;
  }

  advance(minutes: number): SessionEvent[] {
    this.minute += minutes;
    const events: SessionEvent[] = [];
    if (this.minute >= this.dayLength && !this.closed) {
      this.closed = true;
      events.push({ kind: 'closed' });
      // Pärast uste sulgemist enam keegi ilma ajata sisse ei saa.
      this.comingWalkIns.length = 0;
    }
    while (this.comingWalkIns.length && this.minute >= this.comingWalkIns[0].walkIn!.atMinute) {
      const patient = this.comingWalkIns.shift()!;
      this.waitingWalkIns.push(patient);
      events.push({ kind: 'walkin', patient });
    }
    if (this.ringing) {
      if (this.minute > this.ringing.until) {
        const call = this.ringing.call;
        this.ringing = null;
        applyEffects(this.s, call.ignore.effects);
        this.result.log.push(call.ignore.note);
        events.push({ kind: 'missed', call });
      }
      return events;
    }
    const due = this.calls.find((c) => !this.doneCalls.has(c) && this.minute >= c.atMinute);
    if (due) {
      this.doneCalls.add(due);
      this.ringing = { call: due, until: this.minute + RING_MINUTES };
      events.push({ kind: 'ring', call: due });
    }
    return events;
  }

  /** Tegevus võtab aega. Sündmused (kõned) tulevad järgmise `advance` ajal. */
  spend(minutes: number): void {
    this.minute += minutes;
  }

  /** Ootesaalis on veel inimesi ja uksed on lahti. */
  get canCallNext(): boolean {
    return !this.current && !this.closed && this.queue.length > 0;
  }

  /** Ootesaalis on ilma ajata tulija, kelle kohta tuleb otsustada enne järgmise kutsumist. */
  get walkInWaiting(): PatientCase | undefined {
    return this.current ? undefined : this.waitingWalkIns[0];
  }

  /** Millal jõuab ootesaali järgmine ilma ajata tulija (`undefined`, kui täna enam kedagi ei tule). */
  get nextWalkInAt(): number | undefined {
    return this.closed ? undefined : this.comingWalkIns[0]?.walkIn!.atMinute;
  }

  /**
   * Otsus ilma ajata tulija kohta. `vastu`: ta läheb järjekorras esimeseks (ajaga patsiendid ootavad).
   * `aeg`: ta saab aja hilisemaks; ägeda haigestumise korral on see rikkumine.
   */
  triage(choice: WalkInChoice): { patient: PatientCase; citation?: Citation } | undefined {
    const p = this.walkInWaiting;
    if (!p) return undefined;
    const w = p.walkIn!;
    this.waitingWalkIns.shift();
    this.spend(COST.triage);
    if (choice === 'vastu') {
      this.queue.unshift(p);
      this.result.log.push(t('walkin.acceptLog', { name: p.name }));
      return { patient: p };
    }
    applyEffects(this.s, w.onBooked);
    this.result.log.push(t('walkin.bookLog', { name: p.name }));
    if (!w.sameDay) {
      // Aeg järgmiseks tööpäevaks: ta tuleb hommikul esimesena tagasi, sama murega.
      this.s.rebooked.push({ caseId: p.id, since: this.day.day });
      return { patient: p };
    }
    this.s.month.violations++;
    return { patient: p, citation: this.cite(p.name, w.wrongReason ?? t('walkin.wrongReason')) };
  }

  private cite(name: string, reason: string): Citation {
    const citation = { name, reason, fine: citationFine(this.result.citations.length) };
    this.result.citations.push(citation);
    this.result.fines += citation.fine;
    return citation;
  }

  /** Kas patsiendi mure on äge (uue ajaga tagasi tulnul loeb tema esimese päeva mure). */
  isAcute(p: PatientCase): boolean {
    return this.waiting.get(p.id)?.acute ?? isAcute(p, this.day.date);
  }

  /** Mitu tööpäeva on ootesaalis istuja juba oodanud (0 = tal oli aeg täna). */
  waitedDays(p: PatientCase): number {
    const w = this.waiting.get(p.id);
    return w ? this.day.day - w.since : 0;
  }

  /** Mängija saab ootesaalis istujale ise uue aja anda (päevast 8, kui uksed on lahti). */
  get canReschedule(): boolean {
    return this.day.day >= RESCHEDULE_FROM_DAY && !this.closed && this.queue.length > 0;
  }

  /**
   * Maie annab ootesaalis istujale uue aja järgmiseks tööpäevaks. Ägeda murega patsiendi ära saatmine on rikkumine:
   * trahv ja ta läheb mujale.
   */
  reschedule(index: number): { patient: PatientCase; citation?: Citation; left?: boolean } | undefined {
    if (!this.canReschedule) return undefined;
    const p = this.queue[index];
    if (!p) return undefined;
    this.queue.splice(index, 1);
    this.spend(COST.triage);
    if (this.isAcute(p)) {
      this.result.unseen++;
      this.s.month.violations++;
      applyEffects(this.s, { listSize: UNSEEN_PENALTY });
      this.result.log.push(t('reschedule.acuteLog', { name: p.name }));
      return { patient: p, citation: this.cite(p.name, t('reschedule.acuteReason')) };
    }
    const left = this.postpone(p);
    if (!left) this.result.log.push(t('reschedule.log', { name: p.name }));
    return { patient: p, left };
  }

  /** Uus aeg järgmiseks tööpäevaks. Kes on juba üle 5 tööpäeva oodanud, lahkub nimistust (tagastab `true`). */
  private postpone(p: PatientCase): boolean {
    const w = this.waiting.get(p.id);
    const since = w?.since ?? this.day.day;
    if (waitedDays(since, this.day.day) > MAX_WAIT_DAYS) {
      applyEffects(this.s, WAITED_TOO_LONG);
      this.s.month.violations++;
      this.result.left++;
      this.result.log.push(t('reschedule.leftLog', { name: p.name }));
      return true;
    }
    // Esimene uus aeg on tavaline asi; iga järgmine ajab patsiendi närvi.
    if (w) applyEffects(this.s, { listSize: POSTPONE_PENALTY });
    this.s.rebooked.push({ caseId: p.id, since });
    this.result.rebooked++;
    return false;
  }

  /**
   * Kui järgmisena kutsutav ei ilmunud kohale: ta läheb järjekorrast maha, ootamine võtab aega ja visiiditasu
   * jääb saamata. Muidu `undefined`. Kutsu enne `next()`-i.
   */
  takeNoShow(): NoShow | undefined {
    const a = this.absent;
    if (!a || !this.canCallNext || this.queue[0] !== a.patient) return undefined;
    this.queue.shift();
    applyEffects(this.s, a.reason.effects);
    this.spend(NO_SHOW.wait);
    this.result.log.push(t('noshow.log', { name: a.patient.name }));
    return a;
  }

  /** Kutsub järgmise patsiendi. `returning`: korduv tegelane, keda mängija on varem näinud. */
  next(): { patient: PatientCase; returning: boolean } | undefined {
    if (!this.canCallNext) return undefined;
    // Tühja kapi korral on vaktsiinile tulnud riskirühma patsiendi õige otsus ootenimekiri.
    const booked = this.queue.shift()!;
    const p = vaccineCase(booked, this.s);
    this.waitlist = p !== booked;
    this.current = p;
    this.bribed = false;
    this.persuaded = false;
    this.aiAsked = false;
    this.found.clear();
    this.usedTools.clear();
    this.asked = 0;
    this.translated = false;
    const seenKey = `nahtud:${p.name}`;
    const returning = !!p.recurring && this.s.flags.includes(seenKey);
    if (p.recurring && !returning) this.s.flags.push(seenKey);
    applyEffects(this.s, p.onArrive);
    return { patient: p, returning };
  }

  /** Uurimisvahend. `undefined`, kui seda vahendit on sellel patsiendil juba kasutatud. */
  useTool(tool: Tool): { result?: { result: string; fact?: string } } | undefined {
    if (!this.current || this.usedTools.has(tool)) return undefined;
    this.usedTools.add(tool);
    const negative = RAPID_NEGATIVE[tool];
    this.spend(negative ? COST.rapidTest : COST.tool);
    return { result: this.current.exam?.[tool] ?? negative };
  }

  /** Mängija väidab, et kaks fakti on vastuolus. */
  inspect(a: string, b: string): InspectResult {
    if (!this.current) return { kind: 'none' };
    const d = findDiscrepancy(this.current, a, b);
    if (!d) return { kind: 'none' };
    const key = factPairKey(a, b);
    if (this.found.has(key)) return { kind: 'already' };
    this.found.add(key);
    applyEffects(this.s, d.onFound);
    this.spend(COST.question);
    return { kind: 'found', discrepancy: d };
  }

  /** Õde Maie läks MegaKliinikusse ja pole tagasi: tema asemel on agentuuri õde. */
  get maieLeft(): boolean {
    return this.s.flags.includes('maie_lahkus') && !this.s.flags.includes('maie_tagasi');
  }

  /** Kes saaks praeguse patsiendi jutu tõlkida. `undefined`, kui patsient räägib eesti keelt. */
  get translator(): Translator | undefined {
    if (!this.current?.language) return undefined;
    if (this.maieLeft) return 'telefon';
    return this.current.language === 'vene' ? 'maie' : 'lapselaps';
  }

  get translateCost(): number {
    return this.translator === 'telefon' ? COST.translatePhone : COST.translate;
  }

  /** Võõrkeelse patsiendi juttu saab veel tõlkida lasta. */
  get canTranslate(): boolean {
    return !!this.translator && !this.translated;
  }

  /** Tõlge kehtib kogu visiidi: ka hilisemad vastused tulevad koos tõlkega. */
  translate(): boolean {
    if (!this.canTranslate) return false;
    this.translated = true;
    this.spend(this.translateCost);
    return true;
  }

  get canAskFollowUp(): boolean {
    return !!this.current?.followUps?.length && this.asked < FOLLOWUP_LIMIT;
  }

  askFollowUp(i: number): FollowUp | undefined {
    if (!this.canAskFollowUp) return undefined;
    const f = this.current!.followUps![i];
    if (!f) return undefined;
    this.asked++;
    applyEffects(this.s, f.effects);
    this.spend(COST.followUp);
    return f;
  }

  /** TI-abi on olemas (päevast 15) ja selle patsiendi kohta pole veel küsitud. */
  get canAskAi(): boolean {
    return !!this.current && this.day.day >= AI_FROM_DAY && !this.aiAsked;
  }

  /** TI-abi loeb paberid ja digiloo. Tagastab vastuse teksti. */
  askAi(): string | undefined {
    if (!this.canAskAi) return undefined;
    this.aiAsked = true;
    this.spend(COST.ai);
    return aiAnswer(this.current!);
  }

  /** Vaktsiinist või eluviisist saab patsiendiga rääkida üks kord. */
  get canPersuade(): boolean {
    return !!this.current?.hesitant && !this.persuaded;
  }

  /**
   * Arst vastab patsiendi murele. Vaktsiin: veendunud patsient saab doosi kapist või läheb ootenimekirja.
   * Eluviis: nõustamine võtab kauem, Tervisekassa maksab selle eest tasu (iga vastuse korral) ja veendunud patsient saab lipu.
   */
  persuade(i: number): PersuadeResult | undefined {
    if (!this.canPersuade) return undefined;
    const h = this.current!.hesitant!;
    const option = h.options[i];
    if (!option) return undefined;
    this.persuaded = true;
    applyEffects(this.s, option.effects);
    const name = this.current!.name;
    if (h.topic !== 'vaktsiin') {
      this.spend(COST.counsel);
      this.result.serviceFees += COUNSEL_FEE;
      this.result.log.push(t(`counsel.log.${option.result}`, { name, topic: t(`counsel.topic.${h.topic}`) }));
      if (option.result === 'veendunud') {
        applyEffects(this.s, { flag: h.flag });
        this.s.month.prevention++;
      }
      return { option };
    }
    this.spend(COST.persuade);
    if (option.result === 'arritatud') this.result.log.push(t('vaccine.irritatedLog', { name }));
    if (option.result !== 'veendunud') return { option };
    if (this.s.vaccines > 0) {
      this.s.vaccines--;
      applyEffects(this.s, { flag: h.flag });
      this.s.month.prevention++;
      this.result.log.push(t('vaccine.givenLog', { name }));
      return { option, vaccinated: 'now' };
    }
    this.s.vaccineWaiting.push({ name, flag: h.flag });
    this.result.log.push(t('vaccine.waitLog', { name }));
    return { option, vaccinated: 'waiting' };
  }

  takeBribe(): void {
    const b = this.current?.bribe;
    if (!b) return;
    applyEffects(this.s, b.accept);
    if (!b.small) this.bribed = true;
    this.result.log.push(t('desk.bribeLog', { item: b.item }));
  }

  collectEvidence(title: string, evidenceId?: string): void {
    applyEffects(this.s, { evidence: 1, flag: evidenceId ? `toend:${evidenceId}` : undefined });
    this.spend(COST.evidence);
    this.result.log.push(t('desk.evidenceLog', { title }));
  }

  /** Võtab heliseva telefoni vastu (laud peatab kella, kuni mängija valib vastuse). */
  pickUp(): PhoneCall | undefined {
    const call = this.ringing?.call;
    this.ringing = null;
    return call;
  }

  answer(call: PhoneCall, optionIndex: number): PhoneOption {
    const o = call.options[optionIndex];
    applyEffects(this.s, o.effects);
    if (o.ending) this.s.pendingEnding = o.ending;
    this.spend(call.cost ?? COST.phone);
    this.result.log.push(`${call.caller}: ${o.label}`);
    if (o.endsDay) this.leaveEarly();
    return o;
  }

  /** Arst lahkub enne aega: uksed kinni, laua taga istuja läheb tagasi ootajate hulka, tänased kõned jäävad vastamata. */
  private leaveEarly(): void {
    this.closed = true;
    this.comingWalkIns.length = 0;
    // Vastu võetud kink jääb ajalukku ka siis, kui otsust ei jõutud teha (audit leiab selle).
    if (this.current && this.bribed) this.s.history.push({ day: this.day.day, caseId: this.current.id, stamp: 'keeldu', correct: true, overBudget: false, bribe: true });
    this.bribed = false;
    if (this.current) this.queue.unshift(this.current);
    this.current = null;
    for (const c of this.calls) {
      if (this.doneCalls.has(c)) continue;
      this.doneCalls.add(c);
      applyEffects(this.s, c.ignore.effects);
      this.result.log.push(c.ignore.note);
    }
    this.result.log.push(t('desk.leftEarlyLog'));
  }

  /** Templi löömine: hinnang, mõjud, tasu, uuringufond ja trahv. */
  decide(stamp: Stamp, diagnosis?: Diagnosis): DecideResult {
    const c = this.current;
    if (!c) throw new Error('decide(): laua taga pole kedagi (arst võis kõne peale lahkuda)');
    this.current = null;
    const verdict = evaluate(c, { stamp, diagnosis, tools: [...this.usedTools] }, this.day.diagnosis);
    verdict.effects.forEach((fx) => applyEffects(this.s, fx));
    const test = stamp === 'saatekiri' && referralKind(c) === 'uuring';
    const overBudget = test && this.s.budget < 0;
    let vaccine: DecideResult['vaccine'];
    if (c.vaccine && stamp === 'kinnita' && this.s.vaccines > 0) {
      this.s.vaccines--;
      vaccine = verdict.correct ? 'given' : 'wasted';
      if (vaccine === 'given') this.s.month.prevention++;
      if (vaccine === 'wasted') this.result.log.push(t('vaccine.wastedLog', { name: c.name }));
    } else if (c.vaccine && stamp === 'keeldu' && this.waitlist) {
      this.s.vaccineWaiting.push({ name: c.name });
      this.result.log.push(t('vaccine.waitLog', { name: c.name }));
      vaccine = 'waiting';
    }
    let ownCost = 0;
    if (overBudget) {
      ownCost = Math.round(Math.min(TEST_COST, -this.s.budget) * OVER_FUND_SHARE);
      this.result.ownTests = (this.result.ownTests ?? 0) + ownCost;
      this.result.log.push(t('desk.overBudgetLog', { n: ownCost }));
    }
    // Arst kinnitas TI-abi vale soovituse: see jääb piloodi logisse.
    if (this.aiAsked && c.ai && !aiRight(c) && !verdict.correct && stamp === c.ai.stamp) {
      applyEffects(this.s, { flag: AI_BLIND_FLAG });
      this.result.log.push(t('ai.followedLog', { name: c.name }));
    }
    this.s.history.push({ day: this.day.day, caseId: c.id, stamp, diagnosis, correct: verdict.correct, overBudget, bribe: this.bribed });
    this.bribed = false;
    this.result.seen++;
    this.s.stats.seen++;
    this.s.month.seen++;
    if (verdict.correct) {
      this.s.stats.correct++;
      this.s.month.correct++;
    } else this.s.stats.wrong++;
    const citation = verdict.correct ? undefined : this.cite(c.name, verdict.reason ?? t('desk.violation'));
    return { verdict, overBudget, ownCost, vaccine, citation };
  }

  /** Kõne, mis pidi täna veel tulema. Kui mängija lõpetab varem, jõuab kell selle kõneni. */
  nextPendingCall(): PhoneCall | undefined {
    return this.calls.filter((c) => !this.doneCalls.has(c)).sort((a, b) => a.atMinute - b.atMinute)[0];
  }

  /**
   * Päeva lõpp: helisev kõne jääb vastamata. Ootesaali jäänud saavad Maielt uue aja järgmiseks tööpäevaks;
   * ägedad patsiendid jäid aga abita: see on rikkumine.
   */
  finish(): DayResult {
    if (this.ringing) {
      applyEffects(this.s, this.ringing.call.ignore.effects);
      this.result.log.push(this.ringing.call.ignore.note);
      this.ringing = null;
    }
    // Ootesaalis jäid ka need ilma ajata tulijad, kelle kohta arst ei jõudnud otsustada.
    const left = [...this.queue, ...this.waitingWalkIns];
    this.queue.length = 0;
    this.waitingWalkIns.length = 0;
    const acute = left.filter((p) => this.isAcute(p));
    for (const p of acute) this.cite(p.name, t('desk.unseenReason'));
    this.result.unseen += acute.length;
    this.s.month.violations += acute.length;
    if (acute.length) {
      applyEffects(this.s, { listSize: UNSEEN_PENALTY * acute.length });
      this.result.log.push(t('desk.unseenLog', { n: acute.length }));
    }
    const before = this.result.rebooked;
    for (const p of left) if (!acute.includes(p)) this.postpone(p);
    if (this.result.rebooked > before) this.result.log.push(t('reschedule.closingLog', { n: this.result.rebooked - before }));
    return this.result;
  }
}

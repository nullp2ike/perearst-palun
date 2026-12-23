// Ühe tööpäeva reeglid ilma kasutajaliideseta. Laud (scenes/desk.ts) ja simulaator (src/sim) kasutavad mõlemad seda.
import { proofLines, weakFlag } from '../content/hearing/evidence';
import { freeWarnings, perksOf, type Perks } from './doctors';
import { sumOf } from './investments';
import { BOND, bondLevel, isCold, nudgeBond } from './family';
import { fulfilPromise, makePromise, settlePromises } from './promises';
import { homeContacts, kaiCoolLine, kaiLine, maieExtra, miaLine, patientLine, todaysExtraCall, type ExtraCall } from '../content/outcalls';
import { DATE_CALL_IDS, dateCallTalk, dateCallWho, openDateCalls, type DateCallId } from '../content/dateCalls';
import type { ConditionId } from '../content/mentalHealth';
import type { DayContent, Diagnosis, Discrepancy, Effects, FollowUp, PatientCase, PhoneCall, PhoneOption, Stamp, Tool, CounselReply, RefusalReason } from '../content/types';
import { FLU_NEGATIVE, STREP_NEGATIVE } from '../content/reference';
import { REFUSAL_LABEL, refusalReasons } from '../content/refusals';
import { foreignLanguage, NO_INTERPRETER } from '../content/helpers';
import { t } from '../i18n';
import { addPrevention, addTrust, applyEffects, type GameState } from '../state/gameState';
import { DAYS } from '../content/days';
import { NO_SHOW, pickNoShow, type NoShow } from './noShow';
import { deliver, serveWaiting, vaccineCase, type Delivery } from './vaccine';
import { caseTopics, type RuleTopic } from '../content/ruleTopics';
import { AI_BLIND_FLAG, AI_FEE, AI_FROM_DAY, aiAnswer, aiRight } from './ai';
import { isAcute, MAX_WAIT_DAYS, POSTPONE_PENALTY, rebookedCases, RESCHEDULE_FROM_DAY, waitedDays, WAITED_TOO_LONG } from './reschedule';
import { citationFine, evaluate, fundCost, type Verdict } from './evaluate';
import { residentLevel, residentSays, TAUGHT_FLAG, type Taught } from '../content/resident';
import { isResidentDay, TWIST } from './twist';
import { bribeRisk } from './audit';
import { NURSE_FROM_DAY } from '../content/nurse';
import { isStandby, MIN_BOOKED } from '../content/standby';
import { extraMessages, isExtraMessage } from '../content/messages';
import { ANSWERED_REWARD, canInvite, EXTRA_MESSAGE_TIME, INBOX_CLOCK_SPEED, LATE_BURNOUT, remoteCorrect, remoteView, UNANSWERED_PENALTY, visitsEnd } from './inbox';
import { todaysCases } from './alternates';
import { hearingIdle } from './forecast';
import { ECHO, returningCaller, todaysMessages } from './echo';
import { NURSE_SHIFT, nurseAwayOn, nurseCount, nurseSees, nurseTriage } from './nurse';
import { DIFFICULTY, difficultyOf } from './difficulty';
import { SAME_DAY, sameDayPool } from './sameDay';
import { maieLeft, answerCoffee, COFFEE, maieLevel, NURSE_TOOLS, secondLook, THINK_MINUTES, todaysCoffee, TRUST, type Coffee, type MaieLevel } from './maie';

/** Mängu-minuteid reaalajas sekundis. 480 min / 2 = 4 min päev. */
export const CLOCK_SPEED = 2;
/** Tööpäeva pikkus mängu-minutites (08:00–16:00). */
export const DAY_LENGTH = 480;
/** Tegevuste hind mängu-minutites. */
export const COST = { question: 4, tool: 3, rapidTest: 8, evidence: 3, phone: 10, translate: 4, translatePhone: 7, triage: 3, persuade: 5, counsel: 8, ai: 2 };
/** Tervisekassa tasu eluviisi lühinõustamise eest (päris tasu on suurem; teenus on perearstil 2022. aastast). */
export const COUNSEL_FEE = 5;
/** Kiirtestid: võtavad kauem aega ja on negatiivsed, kui juhtum ei ütle teisiti. */
const RAPID_NEGATIVE: Partial<Record<Tool, { result: string; fact: string }>> = { kiirtest: FLU_NEGATIVE, streptotest: STREP_NEGATIVE };
/** Nii mitmest vahendist alates on need madalas telefonis sahtlis (riba oleks kaherealine). */
export const TOOL_DRAWER_FROM = 5;
/** Mitu mängu-minutit vahend võtab (kiirtest kauem); `factor` on arsti ja aparaadi kordaja. */
export function toolMinutes(tool: Tool, factor = 1): number {
  return Math.ceil((RAPID_NEGATIVE[tool] ? COST.rapidTest : COST.tool) * factor);
}
/** Kui kaua telefon heliseb, enne kui kõne jääb vastamata (mängu-minutites). */
export const RING_MINUTES = 40;
/** Äge patsient, kes jäi päeva lõpuks abita (või kellele anti ägeda murega uus aeg): läheb mujale. */
export const UNSEEN_PENALTY = -10;
/** Ilma ajata tulijad hakkavad tulema sellest päevast (reegel ja memo on päeval 8). */
export const WALK_IN_FROM_DAY = 8;
/** Uuring üle uuringufondi: Tervisekassa maksab väiksema koefitsiendiga, ülejäänu (see osa) maksab praksis ise. Päris koefitsienti allikad ei nimeta; veerand hoiab tasakaalu nagu enne. */
export const OVER_FUND_SHARE = 0.25;

/** Õige keeldumine, aga vale põhjus: trahvi pole, aga audiitor loeb pabereid. */
export const REFUSAL_RISK = 2;

/** Kes tõlgib: Maie oskab vene keelt, inglise keelt oskab ta lapselaps, asendusõe ajal aitab tõlketelefon. */
export type Translator = 'maie' | 'lapselaps' | 'telefon' | 'puudub' | 'ise';

export interface Citation {
  name: string;
  reason: string;
  fine: number;
  /** Mis teemaga viga oli seotud (õhtul pakutakse selle teema päriselu juhiseid). */
  topics?: RuleTopic[];
  /** Hoiatuse korral: mitu tasuta hoiatust täna veel alles on (kirja vastuse puhul puudub). */
  warningsLeft?: number;
}

/** Täna vastu võetud kink: see jääb lauale ja õhtul on näha, mida see tegi. */
export interface Gift {
  item: string;
  icon: string;
  from: string;
  small: boolean;
  effects: Effects;
  remark?: string;
  /** Patsient, kes kinki laual märkas. */
  seenBy?: string;
  /** Altkäemaksu auditiriskist harjumuse osa (varasemad altkäemaksud). */
  habit?: number;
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
  /** Täna vastu võetud kingid. */
  gifts?: Gift[];
  /** Uuringufondi ületanud uuringute osa, mille praksis maksab ise (€). */
  ownTests?: number;
  /** TI-abi päringute tasu (praksis maksab). */
  aiFees?: number;
  /** Erilise päeva asendusõe agentuuritasu (praksis maksab). */
  agencyFee?: number;
  /** Kas täna töötas lahkunud Maie asemel agentuuri õde (selle järgi käib õe palga rida). */
  agencyNurse?: boolean;
  /** Kontrollija hinnang päevale (ainult kontrollipäeval). */
  inspection?: 'clean' | 'dirty';
  /** Residendi vead: mitu parandasid ja mitu kinnitasid (päev 11). */
  resident?: { caught: number; followed: number };
  /** Raha päeva alguses: õhtune vahe (patsientide tasud, kõned, kingid) näidatakse eraldi real. */
  startMoney?: number;
  /** Side perega hommikul: kodu kaart näitab, kuidas tänane päev sinna mõjus. */
  startBond?: number;
  /** Täna hommikul makstud auditi trahv (juba `startMoney` sees). */
  auditFine?: number;
  /** Arvutitöö: kaugelt lahendatud kirjad, vastuvõtule kutsutud, pärast kella nelja avatud ja vastamata jäänud kirjad. */
  answered?: number;
  /** Neist õigesti vastatud (igaüks annab nimistule `ANSWERED_REWARD`). */
  answeredRight?: number;
  invited?: number;
  late?: number;
  unanswered?: number;
  /** Mis mänguminutil arst töölt lahkus (0 = 08:00). Õhtune vaba aeg sõltub sellest. */
  leftAt?: number;
  /** Vabale ajale kutsutud (arst jõudis graafikust ette) ja neist need, kes jäid päeva lõpuks ootama. */
  sameDay?: number;
  sameDayLeft?: number;
}

export type SessionEvent = { kind: 'closed' } | { kind: 'visitsClosed' } | { kind: 'message'; patient: PatientCase } | { kind: 'ring'; call: PhoneCall } | { kind: 'missed'; call: PhoneCall } | { kind: 'walkin'; patient: PatientCase } | { kind: 'power' };

/** Ilma ajata tulija: `vastu` = võtan täna vahele, `aeg` = annan aja. */
export type WalkInChoice = 'vastu' | 'aeg';


/** Kellele arst saab ise helistada (kui telefon ei helise). */
/** Juhtum, mille otsus selgub alles küsides. */
export const isUnclear = (c?: PatientCase | null): boolean => !!c?.followUps?.some((f) => f.key);

/** Atsi repliik pärast otsust (`twist.resident.<väärtus>`). */
export type ResidentReaction = 'agreeRight' | 'overruled' | 'caught' | 'followed';

export type OutCallTo = 'maie' | 'kai' | 'mia' | 'patsient' | 'eri' | `kp:${DateCallId}`;

/** Kuupäevakõne kontakt (`kp:<id>`, vt content/dateCalls.ts). */
export const dateCallOf = (to: OutCallTo): DateCallId | undefined => (to.startsWith('kp:') ? (to.slice(3) as DateCallId) : undefined);

/** Arsti enda kõned: aeg mänguminutites ja mõju. Kodune kõne aitab vähe, aga pere mure teeb rohkem halba. */
export const OUT_CALL = { nurseCost: 2, homeCost: 6, patientCost: 6, homeRelief: -1, homeWorry: 1, patientList: 1 };

/** Vaktsiini pakkumise tulemus: `now` = sai kohe, `waiting` = kapp tühi, läks ootenimekirja. */
export interface PersuadeResult {
  option: CounselReply;
  vaccinated?: 'now' | 'waiting';
}

export interface DecideResult {
  resident?: ResidentReaction;
  verdict: Verdict;
  /** Uuring läks üle uuringufondi. */
  overBudget: boolean;
  /** Vaktsiinidoos: `given` = kapist, `wasted` = anti mitte-riskirühmale, `waiting` = ootenimekirja. */
  vaccine?: 'given' | 'wasted' | 'waiting';
  /** Mitu eurot sellest uuringust maksab praksis ise (fondi ületamise korral). */
  ownCost: number;
  citation?: Citation;
  /** Kiri: patsient kutsuti homseks vastuvõtule. */
  invited?: boolean;
  /** Vaimse tervise teema: desk näitab „Loe lähemalt" kaarti. */
  condition?: ConditionId;
  /** Õige otsuse peale ütleb arst vastuolu välja ja patsient tunnistab (vt `confessions`). */
  confessions?: Discrepancy[];
}

export class DaySession {
  minute = 0;
  /** Kell neli: tööpäev läbi (kirjadele võib veel hiljaks jääda). */
  closed = false;
  /** Vastuvõtt läbi (päevast 6 kell 14, epideemia ajal 15, enne seda kell 16): uusi patsiente ei kutsuta, algab arvutitöö. */
  visitsClosed = false;
  /** Arst lahkus kõne peale: postkasti enam ei avata. */
  private leftEarly = false;
  /** Patsient, kelle visiit algas, kui arst kõne peale lahkus (homme ei korra tema saabumise mõju ega kinki). */
  private startedVisit?: string;
  /** Kirjade vastuste rikkumised (trahvita, ei loe trahvide järjekorras). */
  private readonly messageCitations = new Set<Citation>();
  current: PatientCase | null = null;
  ringing: { call: PhoneCall; until: number } | null = null;
  readonly queue: PatientCase[];
  readonly calls: PhoneCall[];
  readonly result: DayResult = { serviceFees: 0, fines: 0, citations: [], unseen: 0, rebooked: 0, left: 0, seen: 0, log: [] };
  /** Uue ajaga tagasi tulnud patsiendid: juhtumi id → esimene ootepäev ja kas mure oli äge tema esimesel päeval. */
  /** Millal lõppes viimane töö (otsus või kõne): selle järgi arvestatakse, millal arst koju sai. */
  private workedUntil = 0;
  private readonly waiting = new Map<string, { since: number; acute: boolean; started: boolean; invited: boolean }>();
  private readonly doneCalls = new Set<PhoneCall>();
  /** Kellele arst täna ise helistas (igaühele üks kord päevas; patsiendile üks kõne päevas). */
  private readonly calledOut = new Set<OutCallTo>();
  /** Täna laua taga aidatud patsiendid (mitte kirjad), kellele saab tagasi helistada. */
  readonly seenToday: PatientCase[] = [];
  /** Faktid, mille arst sai sellel visiidil uuringu või lisaküsimusega (paberid ja jutt on nähtavad niikuinii). */
  private readonly learned = new Set<string>();
  private readonly usedTools = new Set<Tool>();
  private readonly asked = new Set<number>();
  readonly perks: Perks;
  private translated = false;
  /** Vaktsiini on sellele patsiendile juba pakutud. */
  private persuaded = false;
  /** TI-abilt on selle patsiendi kohta juba küsitud. */
  private aiAsked = false;
  /** Laua taga istuja tuli vaktsiinile, aga kapp oli tühi: KEELDU paneb ta ootenimekirja. */
  private waitlist?: PatientCase;
  /** Hommikune vaktsiinitarne (kui täna tuli). */
  readonly delivery?: Delivery;
  /** Laua taga istuja kinki võeti vastu (auditi ajaloo jaoks). */
  private bribed = false;
  /** Viimase kõne vastusega tulnud doosidest ootenimekirjast vaktsineeritud (laud näitab Maie lauset). */
  courierServed: string[] = [];
  /** Kingid, millest mõni patsient on juba rääkinud. */
  private readonly remarked = new Set<Gift>();
  /** Kes täna kohale ei ilmu (harva). */
  private readonly absent?: NoShow;
  /** Ilma ajata tulijad, kes pole veel ootesaali jõudnud (saabumise järjekorras). */
  private readonly comingWalkIns: PatientCase[];
  /** Ilma ajata tulijad ootesaalis, kelle kohta arst pole veel otsustanud. */
  private readonly waitingWalkIns: PatientCase[] = [];
  /** Ilma ajata tulijad, kelle arst lubas vahele: õhtune rida tuleb siis, kui ta päriselt vastu võeti. */
  private readonly acceptedWalkIns = new Set<string>();
  /** Saabunud ja lahendamata kirjad (saabumise järjekorras). */
  readonly inbox: PatientCase[] = [];
  /** Kirjad, mis tulevad täna hiljem. */
  private readonly comingMessages: PatientCase[];
  /** Laua taga on kiri: algne juhtum (kutsumise ja vastamata jätmise jaoks). */
  private message: PatientCase | null = null;
  /** Vaba aega ootavad hommikused helistajad (src/rules/sameDay.ts) ja need, kes on juba ootesaali kutsutud. */
  private readonly sameDay: PatientCase[];
  private readonly extras = new Set<string>();
  /** Elektrikatkestuse päeval: selle patsiendi paberkaart on arhiivist toodud. */
  private paperCard = false;
  /** Maie usalduse tase täna (hommikul; 0, kui teda pole tööl) ja tase, mille abi ta täna esimest korda pakub. */
  readonly maie: MaieLevel;
  readonly newHelp?: MaieLevel;
  /** Maiet polnud hommikul tööl. */
  private readonly awayAtOpening: boolean;
  /** Maie peab täna oma vastuvõttu, ja päeva patsiendid, kelle ta ise vastu võttis. */
  private readonly maieSees: boolean;
  private readonly maieSaw: PatientCase[];
  /** Lihtsad külmetused, mis jõudsid täna arstini. */
  private colds = 0;
  private hadCoffee = false;
  /** Read kõnedest, mille Kai jättis nõrga sideme pärast tegemata. */
  private readonly silent: string[];
  private measured = false;
  private thought = false;
  /** Elekter tuli tagasi (sündmus on antud). */
  private powerBack = false;

  constructor(
    readonly s: GameState,
    readonly day: DayContent,
  ) {
    this.perks = perksOf(s);
    // Uus madrats: tööpäev algab natuke hiljem.
    this.calls = day.calls.filter((c) => (!c.ifFlag || s.flags.includes(c.ifFlag)) && (!c.ifNotFlag || !s.flags.includes(c.ifNotFlag)) && (!c.ifIdle || hearingIdle(s)) && s.trust >= (c.minTrust ?? 0) && s.trust < (c.belowTrust ?? Infinity) && s.bond >= (c.minBond ?? 0) && s.bond < (c.belowBond ?? Infinity));
    this.silent = day.calls.flatMap((c) => (c.silent && s.bond < (c.minBond ?? 0) ? [c.silent] : []));
    this.awayAtOpening = nurseAwayOn(day, s);
    this.maie = this.awayAtOpening ? 0 : maieLevel(s);
    if (this.maie > (s.maieLevel ?? 0)) this.newHelp = s.maieLevel = this.maie;
    this.result.startMoney = s.money;
    this.result.startBond = s.bond;
    // Hommikune auditi trahv: õhtu algsaldo näitab raha enne trahvi ja trahv on eraldi real.
    if (s.auditFine) this.result.auditFine = s.auditFine;
    delete s.auditFine;
    // Tarne enne järjekorda: ootenimekirjast vaktsineeritud ei tule enam gripiga tagasi.
    this.delivery = deliver(s, day);
    if (this.delivery?.sick) this.result.log.push(t('vaccine.sickLog', { name: this.delivery.sick }));
    if (this.delivery) this.result.log.push(t('vaccine.deliveryLog', { n: this.delivery.doses, served: this.delivery.served.length }));
    // Kõrvaltegelaste asemel võivad tulla varupatsiendid (seemne järgi, iga mäng isemoodi).
    // Lihtsad külmetused võtab õde Maie ise vastu; kui teda pole, tulevad need arsti juurde (src/rules/nurse.ts).
    const triage = nurseTriage(day, s, todaysCases(day, s.seed));
    this.maieSees = nurseSees(day, s);
    this.maieSaw = triage.seen;
    const today = [...triage.here, ...todaysMessages(day, s)].filter((p) => (!p.ifFlag || s.flags.includes(p.ifFlag)) && (!p.ifNotFlag || !s.flags.includes(p.ifNotFlag)));
    // Eile uue aja saanud tulevad hommikul esimesena.
    // Kui sama inimese uus visiit on täna niikuinii järjekorras (või kirjana postkastis), loobub ta vanast ootamisest:
    // muidu tuleks ta täna kaks korda.
    const todayNames = new Set(today.filter((p) => !p.walkIn).map((p) => p.name));
    const rebooked = rebookedCases(s, day);
    const back = rebooked.filter((b) => !todayNames.has(b.patient.name));
    s.rebooked = [];
    for (const b of rebooked.filter((x) => todayNames.has(x.patient.name))) {
      applyEffects(s, WAITED_TOO_LONG);
      s.month.violations++;
      this.result.left++;
      this.result.log.push(t('reschedule.gaveUpLog', { name: b.patient.name }));
    }
    for (const b of back) this.waiting.set(b.patient.id, { since: b.since, acute: isAcute(b.original, DAYS.find((d) => d.day === b.since)?.date ?? day.date), started: b.started, invited: b.invited });
    const visits = today.filter((p) => !p.walkIn && !p.remote);
    // Tuttav, kes eelmist korda mäletab: mõnel päeval kindla ajaga, muidu esimesele vabale ajale (rahulikus tempos ka).
    const known = returningCaller(day, s, [...today, ...back.map((b) => b.patient)]);
    const swap = known && ECHO.booked[day.day];
    // Tavalised kõrvaltegelased ootavad vaba aega: Maie kutsub nad sisse, kui arst jõuab (src/content/standby.ts).
    const waits = (p: PatientCase) => isStandby(p) || (!!swap && (p.alternateOf ?? p.id) === swap);
    const standby = visits.filter((p) => !isStandby(p)).length >= MIN_BOOKED ? visits.filter(waits) : [];
    const booked = visits.filter((p) => !standby.includes(p));
    this.queue = [...back.map((b) => b.patient), ...booked.slice(0, 2), ...(swap ? [known!] : []), ...booked.slice(2)];
    const messages = today.filter((p) => p.remote).sort((a, b) => (a.remote!.atMinute ?? 0) - (b.remote!.atMinute ?? 0));
    this.comingMessages = messages.filter((p) => (p.remote!.atMinute ?? 0) > 0);
    this.inbox.push(...messages.filter((p) => !p.remote!.atMinute));
    this.comingWalkIns = today.filter((p) => p.walkIn).sort((a, b) => a.walkIn!.atMinute - b.walkIn!.atMinute);
    this.extraMessages = DIFFICULTY[difficultyOf(s)].freeSlots ? extraMessages(day, s.seed) : [];
    this.absent = pickNoShow(s.seed, day.day, booked);
    this.sameDay = [...(known && !swap ? [known] : []), ...standby, ...sameDayPool(day, s, today)];
    if (back.length) this.result.log.push(t('reschedule.backLog', { n: back.length }));
    this.hadInbox = this.visitsEnd < this.dayLength || messages.length > 0;
  }

  /** Kell liigub edasi (reaalajas või simulaatoris). Tagastab sündmused: uksed kinni, telefon heliseb, kõne jäi vastamata. */
  /** Tänase vastuvõtu pikkus (vaikimisi `DAY_LENGTH`). */
  get dayLength(): number {
    return this.day.dayLength ?? DAY_LENGTH;
  }

  /**
   * Kiire arst: kui vastuvõtt on läbi (või ootesaal tühi) ja kõik kirjad on vastatud, tuleb PADIsse järgmine lisakiri,
   * kuni aega jätkub. Aeglasem arst neid ei näe ja ilma nendeta ei jää keegi vastuseta.
   */
  private refillInbox(): void {
    if (this.leftEarly || this.current || this.inbox.length || this.comingMessages.length || this.canCallNext || this.walkInWaiting) return;
    if (this.minute > this.dayLength - EXTRA_MESSAGE_TIME) return;
    const next = this.extraMessages.shift();
    if (next) this.inbox.push(next);
  }
  private readonly extraMessages: PatientCase[];

  /** Avamata lisakiri ei too ületunde ega pahameelt: sellele vastatakse homme. */
  private dropExtraMessages(): void {
    const i = this.inbox.findIndex(isExtraMessage);
    if (i >= 0) this.inbox.splice(i, 1);
  }

  /** Mis minutil vastuvõtt lõpeb (arvutitööta päeval sama mis `dayLength`). */
  get visitsEnd(): number {
    return visitsEnd(this.day, this.dayLength);
  }

  /** Kas tänasel päeval on arvutitöö (vastuvõtt lõpeb enne nelja või tuleb kirju). */
  get hasInbox(): boolean {
    // Otsustatakse hommikul: jääb nii ka pärast viimast kirja (kell ei hüppa ületunnist tagasi) ja päeva jätkates.
    return this.hadInbox;
  }
  private readonly hadInbox: boolean;

  /** Arst on arvutis: kiri laual või vastuvõtt on läbi (ka siis, kui ootesaal tühjenes varem). */
  get atComputer(): boolean {
    if (this.current) return !!this.message;
    return this.visitsClosed || (this.queue.length === 0 && this.hasInbox && !this.walkInWaiting);
  }

  /** Mängu-minuteid reaalajas sekundis: arvutis liigub kell aeglasemalt. */
  get clockSpeed(): number {
    return (this.atComputer ? INBOX_CLOCK_SPEED : CLOCK_SPEED) * DIFFICULTY[difficultyOf(this.s)].clock;
  }

  advance(minutes: number): SessionEvent[] {
    this.minute += minutes;
    const events: SessionEvent[] = [];
    if (this.minute >= this.visitsEnd && !this.visitsClosed) {
      this.visitsClosed = true;
      // Pärast uste sulgemist enam keegi ilma ajata sisse ei saa.
      this.comingWalkIns.length = 0;
      this.refillInbox();
      if (this.visitsEnd < this.dayLength) events.push({ kind: 'visitsClosed' });
    }
    if (this.minute >= this.dayLength && !this.closed) {
      this.closed = true;
      this.dropExtraMessages();
      events.push({ kind: 'closed' });
    }
    while (this.comingMessages.length && this.minute >= this.comingMessages[0].remote!.atMinute!) {
      const patient = this.comingMessages.shift()!;
      this.inbox.push(patient);
      events.push({ kind: 'message', patient });
    }
    while (this.comingWalkIns.length && this.minute >= this.comingWalkIns[0].walkIn!.atMinute) {
      const patient = this.comingWalkIns.shift()!;
      this.waitingWalkIns.push(patient);
      events.push({ kind: 'walkin', patient });
    }
    if (this.day.twist === 'elekter' && !this.powerBack && this.minute >= TWIST.powerBackAt) {
      this.powerBack = true;
      this.result.log.push(t('twist.elekter.log'));
      events.push({ kind: 'power' });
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
    return !this.current && !this.visitsClosed && this.queue.length > 0;
  }

  /** Kirja saab avada, kui laud on vaba (ka patsientide vahel: kiire kiri ei oota vastuvõtu lõppu). */
  get canOpenMessage(): boolean {
    return !this.current && !this.leftEarly && this.inbox.length > 0 && !this.walkInWaiting;
  }

  /** Millal tuleb järgmine kiri (`undefined`, kui täna enam ei tule või arst on läinud). */
  get nextMessageAt(): number | undefined {
    return this.leftEarly ? undefined : this.comingMessages[0]?.remote!.atMinute;
  }

  /** Avab järgmise kirja. Pärast kella nelja: arst jääb hiljaks ja väsib. */
  openMessage(index = 0): { patient: PatientCase; late: boolean } | undefined {
    if (!this.canOpenMessage || !this.inbox[index]) return undefined;
    const [original] = this.inbox.splice(index, 1);
    const p = remoteView(original);
    this.resetDesk(p);
    this.message = original;
    const late = this.closed;
    if (late) {
      applyEffects(this.s, { burnout: LATE_BURNOUT });
      this.result.late = (this.result.late ?? 0) + 1;
    }
    return { patient: p, late };
  }

  /** Laua taga on kiri (mitte patsient). */
  get isMessage(): boolean {
    return !!this.message;
  }

  /** Ootesaalis on ilma ajata tulija, kelle kohta tuleb otsustada enne järgmise kutsumist. */
  get walkInWaiting(): PatientCase | undefined {
    // Pärast uste sulgemist jäävad ootajad ootesaali nagu järjekordki (päeva lõpp otsustab nende üle).
    return this.current || this.visitsClosed ? undefined : this.waitingWalkIns[0];
  }

  /** Millal jõuab ootesaali järgmine ilma ajata tulija (`undefined`, kui täna enam kedagi ei tule). */
  /** Ilma ajata tulijaid ootesaalis (arst pole veel otsustanud). */
  get walkInsWaiting(): number {
    return this.waitingWalkIns.length;
  }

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
      this.acceptedWalkIns.add(p.id);
      return { patient: p };
    }
    applyEffects(this.s, w.onBooked);
    if (!w.sameDay) {
      this.result.log.push(t('walkin.bookLog', { name: p.name }));
      // Aeg järgmiseks tööpäevaks: ta tuleb hommikul esimesena tagasi, sama murega.
      this.s.rebooked.push({ caseId: p.id, since: this.day.day });
      return { patient: p };
    }
    // Ägeda murega inimene ei tule homme tagasi: ta jäi täna abita (läheb arvesse ka üleostmisel).
    this.result.log.push(t('walkin.sentAwayLog', { name: p.name }));
    this.result.unseen++;
    this.s.month.violations++;
    return { patient: p, citation: this.cite(p.name, w.wrongReason ?? t('walkin.wrongReason')) };
  }

  private cite(name: string, reason: string, message = false, topics: RuleTopic[] = ['kord']): Citation {
    // Kirja vale vastus on rikkumine, aga trahvi ei too: trahv käib vastuvõtul tehtud vigade kohta.
    const inspector = this.day.twist === 'kontroll' && !message;
    const counted = this.result.citations.filter((x) => !this.messageCitations.has(x)).length;
    const free = freeWarnings(this.s);
    const fine = message ? 0 : inspector ? TWIST.inspectorFine : citationFine(counted, free);
    if (inspector) applyEffects(this.s, { auditRisk: TWIST.inspectorRisk });
    const citation: Citation = { name, reason, fine, topics };
    if (!fine && !message) citation.warningsLeft = Math.max(0, free - counted - 1);
    if (message) this.messageCitations.add(citation);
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
    return this.day.day >= RESCHEDULE_FROM_DAY && !this.visitsClosed && this.queue.length > 0;
  }

  /**
   * Maie annab ootesaalis istujale uue aja järgmiseks tööpäevaks. Ägeda murega patsiendi ära saatmine on rikkumine:
   * trahv ja ta läheb mujale.
   */
  reschedule(index: number): { patient: PatientCase; citation?: Citation; left?: boolean; later?: true } | undefined {
    if (!this.canReschedule) return undefined;
    const p = this.queue[index];
    if (!p) return undefined;
    this.queue.splice(index, 1);
    this.spend(this.rescheduleCost);
    if (this.extras.has(p.id)) {
      this.result.sameDayLeft = (this.result.sameDayLeft ?? 0) + 1;
      // Täna polnud talle midagi lubatud ja homme ta ei tule: „järgmiseks tööpäevaks" oleks vale.
      this.result.log.push(t('sameDay.movedLog', { name: p.name }));
      return { patient: p, later: true };
    }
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
    this.s.rebooked.push({ caseId: p.id, since, ...(w?.started || p.id === this.startedVisit ? { started: true as const } : {}) });
    this.result.rebooked++;
    return false;
  }

  /**
   * Arst on graafikust ees: Maie kutsub vabale ajale korraga nii mitu hommikul helistanut, kui aega jätkub (järjekorra lõppu).
   * Ainult siis, kui ootesaalis on kuni `SAME_DAY.waiting` inimest ja iga ootaja ja uue tulija jaoks jääb vastuvõtuaega arsti tänase tempo järgi (vähemalt `SAME_DAY.minutes`) ja
   * arvutitöö päeval jõuab ka kirjad enne nelja.
   * Laud ja simulaator küsivad seda, kui laud vabaneb. Tagastab lisatud patsiendid.
   */
  offerFreeSlot(): PatientCase[] {
    if (this.current || this.visitsClosed || this.leftEarly || !this.sameDay.length) return [];
    // Arsti tänane tempo: aeglasem arst ei saa lisapatsienti, kes jääks talle üle kella nelja.
    if (!this.result.seen) return [];
    const pace = Math.max(SAME_DAY.minutes, (this.minute / this.result.seen) * SAME_DAY.margin);
    const waiting = this.queue.length + this.waitingWalkIns.length + this.comingWalkIns.length;
    // Maie kutsub juurde alles siis, kui ootesaal hakkab tühjaks jääma (hommikune kiire algus ei loe).
    if (waiting > SAME_DAY.waiting) return [];
    const messages = this.inbox.length + this.comingMessages.length;
    const time = Math.min(this.visitsEnd - this.minute, this.dayLength - this.minute - SAME_DAY.messageMinutes * messages);
    const added = this.sameDay.splice(0, Math.max(0, Math.floor(time / pace) - waiting));
    if (!added.length) return [];
    this.queue.push(...added);
    for (const p of added) this.extras.add(p.id);
    this.result.sameDay = (this.result.sameDay ?? 0) + added.length;
    return added;
  }

  /** Vabale ajale kutsutu (temale ei ole aega lubatud: kui täna ei jõua, leiab Maie talle aja ilma trahvita). */
  isSameDay(p: PatientCase): boolean {
    return this.extras.has(p.id);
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

  /** Päeva lõpus: kes täna niikuinii ei ilmunud, seda ei jäetud ootesaali (temast ei saa abita jäänud patsienti). */
  private dropNoShow(): void {
    const i = this.absent ? this.queue.indexOf(this.absent.patient) : -1;
    if (i < 0) return;
    this.queue.splice(i, 1);
    this.result.log.push(t('noshow.log', { name: this.absent!.patient.name }));
  }

  /** Kutsub järgmise patsiendi. Et ta on varem käinud, peab mängija ise mäletama: laud seda ei ütle. */
  next(): { patient: PatientCase } | undefined {
    if (!this.canCallNext) return undefined;
    // Tühja kapi korral on vaktsiinile tulnud riskirühma patsiendi õige otsus ootenimekiri.
    const booked = this.queue.shift()!;
    const p = vaccineCase(booked, this.s);
    this.resetDesk(p);
    if (p !== booked) this.waitlist = booked;
    const seenKey = `nahtud:${p.name}`;
    // Selle järgi ei tule sama nimega inimene vabale ajale (src/rules/sameDay.ts).
    if (!this.s.flags.includes(seenKey)) this.s.flags.push(seenKey);
    applyEffects(this.s, p.onArrive);
    if (this.perks.smallTalk) this.spend(this.perks.smallTalk);
    return { patient: p };
  }

  /** Uus patsient või kiri laual: eelmise visiidi olek maha. */
  private resetDesk(p: PatientCase): void {
    this.current = p;
    this.message = null;
    this.waitlist = undefined;
    this.bribed = false;
    this.persuaded = false;
    this.aiAsked = false;
    this.learned.clear();
    this.usedTools.clear();
    this.asked.clear();
    this.translated = false;
    this.paperCard = false;
  }

  /** Residendi ettepanek laua taga istuja kohta (kirjadele ta ei vasta). */
  get resident(): { stamp: Stamp; text: string } | undefined {
    return isResidentDay(this.day.twist) && this.current && !this.message ? residentSays(this.current, this.s.seed, this.taught) : undefined;
  }

  /** Päeval, mil Ats tagasi tuleb: mida ta päeval 11 õppis. */
  get taught(): Taught | undefined {
    return this.day.twist === 'resident_tagasi' ? residentLevel(this.s.flags) : undefined;
  }

  /** Kas seda vahendit on praegusel patsiendil juba kasutatud. */
  hasUsedTool(tool: Tool): boolean {
    return this.usedTools.has(tool);
  }

  /** Kohvipaus Maiega: kord päevas vastuvõtu ajal alates kella 11-st, kui laud on vaba ja tal on midagi rääkida. */
  get coffee(): Coffee | undefined {
    if (this.minute < COFFEE.from || this.current || this.hadCoffee || this.visitsClosed || this.nurseAway || maieLeft(this.s)) return undefined;
    return todaysCoffee(this.s, this.day.day);
  }

  /** Kohvipausi pikkus (kohvinurgas istutakse kauem). */
  get coffeeMinutes(): number {
    return COFFEE.minutes + sumOf(this.s, 'coffee');
  }

  /** Arsti vastus kohvipausil. Tagastab Maie vastuse. */
  drinkCoffee(i: number): string | undefined {
    const c = this.coffee;
    if (!c?.part.options[i]) return undefined;
    this.hadCoffee = true;
    this.spend(this.coffeeMinutes);
    this.result.log.push(t('maie.coffeeLog'));
    return answerCoffee(this.s, this.day.day, c, i);
  }

  /** Mida Maie enne praegust patsienti märkas (kolleegist alates). */
  get maieHint(): string | undefined {
    return this.maie >= 1 ? this.current?.maieHint : undefined;
  }

  /** Mõõtmised, mille Maie saab praeguse patsiendi eest ära teha (partnerist alates, kord päevas). */
  get nurseTools(): Tool[] {
    if (this.maie < 2 || this.measured || !this.current || this.message) return [];
    return this.day.tools.filter((x) => NURSE_TOOLS.includes(x) && !this.usedTools.has(x));
  }

  /** Maie mõõdab ise: sama tulemus, aga arsti aega ei kulu. */
  nurseMeasure(tool: Tool): { result?: { result: string; fact?: string } } | undefined {
    if (!this.nurseTools.includes(tool)) return undefined;
    this.measured = true;
    return { result: this.examine(tool) };
  }

  /** Sõber: „Maie, mis sa arvad?" (kord päevas, mitte kirja kohta). */
  get canAskMaie(): boolean {
    return this.maie >= 3 && !this.thought && !!this.current && !this.message;
  }

  askMaie(): string | undefined {
    if (!this.canAskMaie) return undefined;
    this.thought = true;
    this.spend(THINK_MINUTES);
    return secondLook(this.current!, this.day, this.usedTools);
  }

  /** Mitu minutit see uuring sellel arstil võtab. */
  toolMinutes(tool: Tool): number {
    return toolMinutes(tool, this.perks.tools * (this.taught === 'oppis' ? TWIST.residentTools : 1));
  }

  /** Uurimisvahend. `undefined`, kui seda vahendit on sellel patsiendil juba kasutatud (või kui laual on kiri). */
  useTool(tool: Tool): { result?: { result: string; fact?: string } } | undefined {
    if (!this.current || this.message || this.usedTools.has(tool)) return undefined;
    this.spend(this.toolMinutes(tool));
    return { result: this.examine(tool) };
  }

  private examine(tool: Tool): { result: string; fact?: string } | undefined {
    this.usedTools.add(tool);
    const result = this.current!.exam?.[tool] ?? RAPID_NEGATIVE[tool];
    if (result?.fact) this.learned.add(result.fact);
    return result;
  }

  /**
   * Vastuolud, mille mõlemat poolt arst nägi: paberid, patsiendi jutt, digilugu (kui see päeval on), päev ja
   * ID-foto on alati laual; uuringu tulemus ja lisaküsimuse vastus ainult siis, kui arst neid küsis.
   */
  private confessions(c: PatientCase): Discrepancy[] {
    if (!c.discrepancies?.length) return [];
    const seen = new Set<string>(['kuupaev', 'patient.look', ...this.learned]);
    c.lines.forEach((l) => l.fact && seen.add(l.fact));
    c.documents.forEach((d) => {
      if (d.photo) seen.add('id.foto');
      d.fields.forEach((f) => f.fact && seen.add(f.fact));
    });
    if (this.recordVisible && c.digilugu) {
      // Paberkaardil on sissekanded, aga kindlustust saab vaadata ainult Tervisekassa andmetest (elekter).
      if (!this.powerOut) seen.add('kindlustus');
      c.digilugu.forEach((e) => e.fact && seen.add(e.fact));
    }
    return c.discrepancies.filter((d) => d.facts.every((f) => seen.has(f)));
  }

  /** Õde Maie läks MegaKliinikusse ja pole tagasi: tema asemel on agentuuri õde. */
  get maieLeft(): boolean {
    return maieLeft(this.s);
  }

  /** Maie pole täna tööl (lahkus või on haige): laua taga on agentuuri asendusõde. Kes täna lahkumisest teatas või lubas tagasi tulla, läheb või tuleb homme. */
  get nurseAway(): boolean {
    return this.awayAtOpening;
  }

  /** Ootesaalis istujale uue aja andmine (asendusõega kauem). */
  get rescheduleCost(): number {
    return COST.triage * (this.day.twist === 'ode_haige' ? TWIST.sickRescheduleFactor : 1);
  }

  /** Elektrikatkestuse päev ja elekter pole veel tagasi. */
  get powerOut(): boolean {
    return this.day.twist === 'elekter' && this.minute < TWIST.powerBackAt;
  }

  /** Arst näeb praeguse patsiendi digilugu (elektri ajal ainult toodud paberkaarti). */
  get recordVisible(): boolean {
    return this.day.digilugu && (!this.powerOut || this.paperCard);
  }

  /** Elektri ajal saab laua taga istuja paberkaardi arhiivist tuua (üks kord, mitte kirjale). */
  get canFetchPaperCard(): boolean {
    return !!this.current && !this.message && this.day.digilugu && this.powerOut && !this.paperCard;
  }

  /** Toob paberkaardi (võtab aega). `false`, kui seda ei saa praegu teha. */
  fetchPaperCard(): boolean {
    if (!this.canFetchPaperCard) return false;
    this.paperCard = true;
    this.spend(TWIST.paperCard);
    return true;
  }

  /**
   * Kes saaks praeguse patsiendi jutu tõlkida. `undefined`: patsient räägib eesti keelt. `puudub`: tõlketelefonile saab
   * helistada, aga selle keele tõlki ei ole.
   */
  get translator(): Translator | undefined {
    const lang = foreignLanguage(this.current);
    if (!lang) return undefined;
    if (this.perks.languages && (lang === 'vene' || lang === 'inglise' || lang === 'soome')) return 'ise';
    if (NO_INTERPRETER.includes(lang)) return 'puudub';
    if (this.nurseAway) return 'telefon';
    if (lang === 'vene' || lang === 'soome') return 'maie';
    return lang === 'inglise' ? 'lapselaps' : 'telefon';
  }

  get translateCost(): number {
    return this.translator === 'telefon' || this.translator === 'puudub' ? COST.translatePhone : COST.translate;
  }

  /** Võõrkeelse patsiendi juttu saab veel tõlkida lasta. */
  get canTranslate(): boolean {
    return !!this.translator && this.translator !== 'ise' && !this.translated;
  }

  /** Tõlge kehtib kogu visiidi: ka hilisemad vastused tulevad koos tõlkega. */
  translate(): boolean {
    if (!this.canTranslate) return false;
    this.translated = true;
    this.spend(this.translateCost);
    return true;
  }

  get canAskFollowUp(): boolean {
    return !!this.current?.followUps?.length && this.followUpsLeft > 0;
  }

  /** Mitu küsimust sellelt patsiendilt veel küsida saab. Ebamäärase juhtumi puhul kõiki (vt FollowUp.key). */
  get followUpsLeft(): number {
    const max = isUnclear(this.current) ? Math.max(this.perks.followUps, this.current!.followUps!.length) : this.perks.followUps;
    return max - this.asked.size;
  }

  hasAsked(i: number): boolean {
    return this.asked.has(i);
  }

  askFollowUp(i: number): FollowUp | undefined {
    if (!this.canAskFollowUp || this.asked.has(i)) return undefined;
    const f = this.current!.followUps![i];
    if (!f) return undefined;
    this.asked.add(i);
    if (f.fact) this.learned.add(f.fact);
    applyEffects(this.s, f.effects);
    this.spend(this.perks.followUpMinutes);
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
    this.result.aiFees = (this.result.aiFees ?? 0) + AI_FEE;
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
        addPrevention(this.s);
      }
      return { option };
    }
    this.spend(COST.persuade);
    if (option.result === 'arritatud') this.result.log.push(t('vaccine.irritatedLog', { name }));
    if (option.result !== 'veendunud') return { option };
    if (this.s.vaccines > 0) {
      this.s.vaccines--;
      applyEffects(this.s, { flag: h.flag });
      addPrevention(this.s);
      this.result.log.push(t('vaccine.givenLog', { name }));
      return { option, vaccinated: 'now' };
    }
    this.s.vaccineWaiting.push({ name, flag: h.flag });
    this.result.log.push(t('vaccine.waitLog', { name }));
    return { option, vaccinated: 'waiting' };
  }

  takeBribe(): Gift | undefined {
    const c = this.current;
    const b = c?.bribe;
    if (!c || !b || this.result.gifts?.some((g) => g.from === c.name && g.item === b.item)) return undefined;
    // Iga varasem altkäemaks teeb järgmise riskantsemaks (väike tänukink pole altkäemaks).
    const { risk, habit } = b.small ? { risk: b.accept.auditRisk ?? 0, habit: 0 } : bribeRisk(this.s, b.accept.auditRisk ?? 0);
    const effects = habit ? { ...b.accept, auditRisk: risk } : b.accept;
    applyEffects(this.s, effects);
    if (!b.small) {
      this.bribed = true;
      if (!this.nurseAway) addTrust(this.s, TRUST.bribe);
    }
    const gift: Gift = { item: b.item, icon: b.icon ?? '🎁', from: c.name, small: !!b.small, effects, remark: b.remark, ...(habit ? { habit } : {}) };
    (this.result.gifts ??= []).push(gift);
    return gift;
  }

  /**
   * Laual olev kink jääb järgmistele patsientidele silma: igast kingist räägib üks patsient (mitte see, kes ise kingi
   * tõi, mitte võõrkeelne, mitte saatjaga tulnud (laps), mitte kiirabi- ega kriisipatsient, mitte kiri). Tagastab, mida ta ütleb.
   */
  giftRemark(): string | undefined {
    const c = this.current;
    if (!c || this.isMessage || c.bribe || foreignLanguage(c) || c.companion || c.correct.includes('kiirabi') || c.condition) return undefined;
    const g = this.result.gifts?.find((x) => x.remark && x.from !== c.name && !this.remarked.has(x));
    if (!g) return undefined;
    this.remarked.add(g);
    g.seenBy = c.name;
    return g.remark;
  }

  /** Ta jäi eelmisel tööpäeval ootama (mitte: arst kutsus ta ise kirja peale siia). */
  leftWaiting(p: PatientCase): boolean {
    const w = this.waiting.get(p.id);
    return !!w && !w.invited;
  }

  /** Sama tõend (sama `evidenceId`, nt mitu MegaÄpi väljatrükki) läheb kausta üks kord. */
  hasEvidence(evidenceId?: string): boolean {
    return !!evidenceId && this.s.flags.includes(`toend:${evidenceId}`);
  }

  /**
   * Kopeerib paberi tõendite kausta; `line` on rida, mille mängija alla joonis. Vale rida teeb tõendi nõrgaks. Mängija
   * saab seda teada alles õhtul: laual oleks see vihje patsiendi paberite kohta.
   */
  collectEvidence(title: string, evidenceId: string, line: number): void {
    if (this.hasEvidence(evidenceId)) return;
    const doc = this.current?.documents.find((d) => d.evidenceId === evidenceId) ?? { evidenceId };
    const weak = !proofLines(doc).includes(line);
    applyEffects(this.s, { evidence: 1, flag: `toend:${evidenceId}` });
    if (weak) applyEffects(this.s, { flag: weakFlag(evidenceId) });
    this.spend(COST.evidence);
    this.result.log.push(t(weak ? 'desk.evidenceLog.weak' : 'desk.evidenceLog.strong', { title }));
  }

  /** Arst saab ise helistada, kui telefon ei helise ja tööpäev käib. */
  get canCallOut(): boolean {
    return !this.ringing && !this.closed && !this.leftEarly;
  }

  /** Kas sellele saab praegu helistada (igaühele üks kord päevas; patsiendile, kui täna keegi käis). */
  callable(to: OutCallTo): boolean {
    if (!this.canCallOut || this.calledOut.has(to)) return false;
    if (to === 'eri') return !!this.extraCall;
    const date = dateCallOf(to);
    if (date) return openDateCalls(this.day.day, this.s).includes(date);
    return to !== 'patsient' || this.seenToday.length > 0;
  }

  /** Tänane lisakõne (paarispäevadel): keegi, kellega tuleb midagi otsustada. */
  get extraCall(): ExtraCall | undefined {
    return todaysExtraCall(this.day.day, this.s.seed, this.nurseAway);
  }

  /** Kuupäevakõnede numbrid täna: ka see, kellega on täna juba räägitud. */
  private get dateCalls(): DateCallId[] {
    const open = openDateCalls(this.day.day, this.s);
    return DATE_CALL_IDS.filter((id) => open.includes(id) || this.calledOut.has(`kp:${id}`));
  }

  /** Kellele telefon täna helistada pakub. */
  get contacts(): OutCallTo[] {
    return ['maie', ...homeContacts(this.day.day, this.s.family), ...(this.extraCall ? (['eri'] as const) : []), ...this.dateCalls.map((id) => `kp:${id}` as const), ...(this.seenToday.length ? (['patsient'] as const) : [])];
  }

  /**
   * Arsti enda kõne. Maie ütleb, mis ootesaalis toimub; Kai ja Mia toovad natuke rahu (kui kodus on mure, teeb see
   * hoopis rohkem muret); täna käinud patsient on üllatunud ja räägib sellest teistelegi (nimistu +1);
   * lisakõnes (`eri`) on teine argument valitud vastuse number; kuupäevakõne (`kp:…`) loeb ainult õigel päeval.
   * Tagastab vastuse teksti.
   */
  callOut(to: OutCallTo, arg?: PatientCase | number): string | undefined {
    if (!this.callable(to)) return undefined;
    const patient = typeof arg === 'object' ? arg : undefined;
    if (to === 'patsient' && (!patient || !this.seenToday.includes(patient))) return undefined;
    const extra = to === 'eri' && typeof arg === 'number' ? this.extraCall?.options[arg] : undefined;
    if (to === 'eri' && !extra) return undefined;
    this.calledOut.add(to);
    const date = dateCallOf(to);
    const f = this.s.family;
    let reply: string;
    let label: string;
    if (to === 'maie') {
      const n = this.queue.length + this.waitingWalkIns.length;
      // PADI kirju mainitakse alles siis, kui postkast on mängus.
      const key = this.nurseAway
        ? this.hasInbox ? 'outcall.agencyReply' : 'outcall.agencyReplyNoMail'
        : this.hasInbox ? 'outcall.maieReply' : 'outcall.maieReplyNoMail';
      reply = t(key, { n, mail: this.inbox.length, extra: maieExtra(this.day.day) });
      label = t(this.nurseAway ? 'desk.agencyNurse' : 'desk.nurse');
      this.spend(OUT_CALL.nurseCost);
    } else if (to === 'kai') {
      const worry = f.hungry > 0 || isCold(f);
      const distant = !worry && bondLevel(this.s) < 2;
      reply = worry ? t(isCold(f) ? 'outcall.kaiCold' : 'outcall.kaiHungry') : distant ? kaiCoolLine(this.day.day) : kaiLine(this.day.day);
      label = t('outcall.kai');
      applyEffects(this.s, { burnout: worry ? OUT_CALL.homeWorry : distant ? 0 : OUT_CALL.homeRelief });
      nudgeBond(this.s, BOND.call);
      this.spend(OUT_CALL.homeCost);
    } else if (to === 'mia') {
      reply = f.childSick ? t('outcall.miaSick') : miaLine(this.day.day);
      label = t('outcall.mia');
      applyEffects(this.s, { burnout: f.childSick ? OUT_CALL.homeWorry : OUT_CALL.homeRelief });
      nudgeBond(this.s, BOND.call);
      this.spend(OUT_CALL.homeCost);
    } else if (extra) {
      reply = extra.reply;
      label = this.extraCall!.who;
      applyEffects(this.s, extra.effects);
      makePromise(this.s, extra.promise);
      this.spend(extra.min);
    } else if (date) {
      const talk = dateCallTalk(date, this.day.day);
      reply = talk.reply;
      label = dateCallWho(date);
      applyEffects(this.s, talk.effects);
      this.spend(talk.min);
    } else {
      const p = patient!;
      reply = patientLine(this.day.day, p.name.split(' ')[0]);
      label = p.name;
      applyEffects(this.s, { listSize: OUT_CALL.patientList });
      this.spend(OUT_CALL.patientCost);
    }
    this.result.log.push(t('outcall.log', { who: label }));
    return reply;
  }

  /**
   * Testimiseks (vt debug/testCall.ts): need kõned helisevad kohe järjest, kellaajast ja tingimustest hoolimata.
   * `harmless`: vastustel pole mõju (ei raha, lippe, lõppu ega lahkumist), tekst ja vastused on samad.
   */
  ringTestCalls(calls: PhoneCall[], harmless = false): void {
    const copies = calls.map((c) => ({
      ...c,
      atMinute: 0,
      ifFlag: undefined,
      ifNotFlag: undefined,
      ifIdle: undefined,
      ...(harmless ? { options: c.options.map((o) => ({ label: o.label, reply: o.reply })), ignore: { note: c.ignore.note } } : {}),
    }));
    const rest = this.calls.filter((c) => !calls.includes(c));
    this.calls.splice(0, this.calls.length, ...copies, ...rest);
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
    makePromise(this.s, o.promise);
    fulfilPromise(this.s, call.keeps);
    // Kulleriga tulnud doosid: Maie kutsub ootenimekirja kohe kohale.
    this.courierServed = o.effects?.vaccines ? serveWaiting(this.s) : [];
    if (this.courierServed.length) this.result.log.push(t('vaccine.courierLog', { names: this.courierServed.join(', ') }));
    // Kapis on nüüd doos ka sellele, kes istub laua taga: tema õige otsus on jälle vaktsineerida.
    if (this.waitlist && this.s.vaccines > 0) {
      this.current = this.waitlist;
      this.waitlist = undefined;
    }
    if (o.ending) this.s.pendingEnding = o.ending;
    this.spend(call.cost ?? COST.phone);
    this.workedUntil = this.minute;
    // Õhtul peab aru saama, millele vastati: kõne sisu ja sinu vastus (ilma vastuse enda jutumärkideta).
    this.result.log.push(t('call.log', { topic: call.topic, answer: o.label.replace(/^[„“]|["”]$/g, '') }));
    if (o.endsDay) this.leaveEarly();
    return o;
  }

  /** Arst lahkub enne aega: uksed kinni, laua taga istuja läheb tagasi ootajate hulka, tänased kõned jäävad vastamata. */
  private leaveEarly(): void {
    this.closed = true;
    this.visitsClosed = true;
    this.leftEarly = true;
    this.comingWalkIns.length = 0;
    // Vastu võetud kink jääb ajalukku ka siis, kui otsust ei jõutud teha (audit leiab selle).
    if (this.current && this.bribed) this.s.history.push({ day: this.day.day, caseId: this.current.id, stamp: 'keeldu', correct: true, overBudget: false, bribe: true, interrupted: true });
    this.bribed = false;
    if (this.current && this.message) this.inbox.unshift(this.message);
    else if (this.current) {
      this.queue.unshift(this.current);
      this.startedVisit = this.current.id;
    }
    this.current = null;
    this.message = null;
    for (const c of this.calls) {
      if (this.doneCalls.has(c)) continue;
      this.doneCalls.add(c);
      applyEffects(this.s, c.ignore.effects);
      this.result.log.push(c.ignore.note);
    }
    this.dropNoShow();
    // Kirjad ei istu ootesaalis: vastamata kirjadest räägib oma rida.
    const nobodyWaiting = !this.queue.length && !this.waitingWalkIns.length;
    this.result.log.push(t(nobodyWaiting ? 'desk.leftEarlyEmptyLog' : 'desk.leftEarlyLog'));
  }

  /** Templi löömine: hinnang, mõjud, tasu, uuringufond ja trahv. */
  /** Kas KEELDU vajab põhjust. Tühja kapi ajal läheb riskirühma patsient ootenimekirja: see pole keeldumine. */
  get needsRefusal(): boolean {
    return !this.waitlist;
  }

  decide(stamp: Stamp, diagnosis?: Diagnosis, refusal?: RefusalReason): DecideResult {
    const result = this.settle(stamp, diagnosis, refusal);
    this.refillInbox();
    return result;
  }

  private settle(stamp: Stamp, diagnosis?: Diagnosis, refusal?: RefusalReason): DecideResult {
    const c = this.current;
    if (!c) throw new Error('decide(): laua taga pole kedagi (arst võis kõne peale lahkuda)');
    const message = this.message;
    const proposal = this.resident;
    this.current = null;
    this.message = null;
    if (message && stamp === 'vastuvott' && canInvite(message)) return this.invite(message);
    if (!message && this.acceptedWalkIns.has(c.id)) this.result.log.push(t('walkin.acceptLog', { name: c.name }));
    const verdict = evaluate(c, { stamp, diagnosis, tools: [...this.usedTools] }, this.day.diagnosis);
    verdict.effects.forEach((fx) => applyEffects(this.s, fx));
    // Põhjuseta otsus (testid) jääb kontrollimata.
    const reasons = stamp === 'keeldu' && verdict.correct && refusal && this.needsRefusal ? refusalReasons(c) : [];
    if (reasons.length && !reasons.includes(refusal!)) {
      applyEffects(this.s, { auditRisk: REFUSAL_RISK });
      this.result.log.push(t('refusal.wrongLog', { name: c.name, picked: REFUSAL_LABEL[refusal!], right: REFUSAL_LABEL[reasons[0]], risk: REFUSAL_RISK }));
    }
    if (message) this.result.answered = (this.result.answered ?? 0) + 1;
    if (message && verdict.correct) {
      this.result.answeredRight = (this.result.answeredRight ?? 0) + 1;
      applyEffects(this.s, { listSize: ANSWERED_REWARD });
    }
    const cost = fundCost(c, stamp);
    const overBudget = cost > 0 && this.s.budget < 0;
    let vaccine: DecideResult['vaccine'];
    if (c.vaccine && stamp === 'kinnita' && this.s.vaccines > 0) {
      this.s.vaccines--;
      // Riskirühm sai doosi ka siis, kui diagnoos läks valesti (selle eest tuleb oma hoiatus).
      vaccine = c.correct.includes('kinnita') ? 'given' : 'wasted';
      if (vaccine === 'given') addPrevention(this.s);
      if (vaccine === 'wasted') this.result.log.push(t('vaccine.wastedLog', { name: c.name }));
    } else if (c.vaccine && stamp === 'keeldu' && this.waitlist) {
      this.s.vaccineWaiting.push({ name: c.name });
      this.result.log.push(t('vaccine.waitLog', { name: c.name }));
      vaccine = 'waiting';
    }
    let ownCost = 0;
    if (overBudget) {
      ownCost = Math.round(Math.min(cost, -this.s.budget) * OVER_FUND_SHARE);
      this.result.ownTests = (this.result.ownTests ?? 0) + ownCost;
      this.result.log.push(t('desk.overBudgetLog', { n: ownCost }));
    }
    // Arst kinnitas TI-abi vale soovituse: see jääb piloodi logisse.
    if (this.aiAsked && c.ai && !aiRight(c) && !verdict.correct && stamp === c.ai.stamp) {
      applyEffects(this.s, { flag: AI_BLIND_FLAG });
      this.result.log.push(t('ai.followedLog', { name: c.name }));
    }
    this.workedUntil = this.minute;
    this.s.history.push({ day: this.day.day, caseId: c.id, stamp, diagnosis, ...(stamp === 'keeldu' && refusal ? { refusal } : {}), correct: verdict.correct, overBudget, bribe: this.bribed, ...(message ? { remote: true as const } : {}), ...(verdict.untested ? { untested: true as const } : {}), ...(this.waitlist ? { emptyCabinet: true as const } : {}) });
    this.bribed = false;
    const resident = proposal && this.judgeResident(c, proposal.stamp, stamp, verdict.correct);
    // Tagasi helistada saab ainult neile, keda aidati: keeldutud, kiirabiga saadetud või valesti otsustatud patsient ei täna.
    if (!message && verdict.correct && stamp !== 'keeldu' && stamp !== 'kiirabi') this.seenToday.push(c);
    this.result.seen++;
    this.s.stats.seen++;
    this.s.month.seen++;
    if (verdict.correct) {
      this.s.stats.correct++;
      this.s.month.correct++;
    } else this.s.stats.wrong++;
    if (!message && c.diagnosis === 'viirus') this.colds++;
    if (verdict.correct) this.noteHeeded(message);
    if (verdict.correct && !message && !this.nurseAway && (c.maieNote || (this.maie >= 1 && c.maieHint))) addTrust(this.s, TRUST.heeded);
    const citation = verdict.correct ? undefined : this.cite(c.name, verdict.reason ?? t('desk.violation'), !!message, caseTopics(c, stamp));
    // Vaimse tervise teatmik: pärast otsust (mitte enne, see reedaks vastuse) saab haiguse kohta lugeda.
    const condition = c.condition;
    if (condition && !this.s.seenConditions.includes(condition)) this.s.seenConditions.push(condition);
    // Õige otsuse järel ütleb arst välja, mis ei klappinud, ja patsient tunnistab (kirja puhul pole kellelegi öelda).
    const confessions = verdict.correct && !message ? this.confessions(c) : [];
    confessions.forEach((d) => applyEffects(this.s, d.onFound));
    return { verdict, overBudget, ownCost, vaccine, citation, condition, ...(resident ? { resident } : {}), ...(confessions.length ? { confessions } : {}) };
  }

  /** Mida resident sinu otsusest õpib. Loeb ainult tema tempel: diagnoosi ta ei paku. */
  private judgeResident(c: PatientCase, his: Stamp, stamp: Stamp, correct: boolean): ResidentReaction {
    const tally = (this.result.resident ??= { caught: 0, followed: 0 });
    if (c.correct.includes(his)) return correct ? 'agreeRight' : 'overruled';
    if (stamp === his) {
      tally.followed++;
      return 'followed';
    }
    if (!correct) return 'overruled';
    tally.caught++;
    return 'caught';
  }

  /**
   * Kiri vajab läbivaatust (või arst eelistab näha): patsient saab aja järgmiseks tööpäevaks ja otsus tehakse siis.
   * See ei ole viga, aga võtab homme vastuvõtuaega.
   */
  private invite(message: PatientCase): DecideResult {
    this.s.rebooked.push({ caseId: message.id, since: this.day.day, invited: true });
    this.result.invited = (this.result.invited ?? 0) + 1;
    // Ka kutsumine on töö: pärast nelja vastatud kiri hoiab arsti tööl.
    this.workedUntil = this.minute;
    if (remoteView(message).correct.includes('vastuvott')) this.noteHeeded(message);
    this.result.log.push(t('inbox.invitedLog', { name: message.name }));
    return { verdict: { correct: true, effects: [] }, overBudget: false, ownCost: 0, invited: true };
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
    this.dropNoShow();
    // Ootesaalis jäid ka need ilma ajata tulijad, kelle kohta arst ei jõudnud otsustada.
    // Vabale ajale kutsutud said aja ainult siis, kui see vabaneb: kes täna ei jõudnud, saab Maielt aja hiljemaks.
    const extras = this.queue.filter((p) => this.extras.has(p.id));
    if (extras.length) this.result.sameDayLeft = (this.result.sameDayLeft ?? 0) + extras.length;
    const left = [...this.queue.filter((p) => !this.extras.has(p.id)), ...this.waitingWalkIns];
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
    const fitted = (this.result.sameDay ?? 0) - (this.result.sameDayLeft ?? 0);
    // Üks lause: „olid graafikust ees" ja „kõiki vastu võtta ei jõudnud" eraldi ridadel räägiksid teineteisele vastu.
    if (fitted > 0 && extras.length) this.result.log.push(t('sameDay.mixedLog', { n: fitted + extras.length, seen: fitted }));
    else if (fitted > 0) this.result.log.push(t('sameDay.log', { n: fitted }));
    else if (extras.length) this.result.log.push(t('sameDay.leftLog', { n: extras.length }));
    if (this.result.answeredRight) this.result.log.push(t('inbox.answeredLog', { n: this.result.answeredRight, list: this.result.answeredRight * ANSWERED_REWARD }));
    this.result.log.push(...this.silent);
    this.closeInbox();
    this.closeTwist();
    this.nurseLog();
    this.result.agencyNurse = this.awayAtOpening && this.day.twist !== 'ode_haige';
    if (!this.nurseAway) addTrust(this.s, this.result.unseen ? Math.max(TRUST.unseenMax, TRUST.unseen * this.result.unseen) : this.result.rebooked ? 0 : TRUST.cleanDay);
    // Pärast tööaega loeb ainult töö: tühja laua taga oodatud minutid ei tee arsti hilinejaks.
    // Kes lahkus kõne peale, läks siis (laud ootab lõpetamist, aga arsti seal enam pole).
    this.result.leftAt = this.leftEarly ? this.workedUntil : Math.min(this.minute, Math.max(this.dayLength, this.workedUntil));
    this.result.log.unshift(...settlePromises(this.s, { at: 'closing', leftAt: this.result.leftAt, unseen: this.result.unseen }));
    return this.result;
  }

  /** Arst märkas Maie märkmetes, et inimest peab ise nägema: Maie teab, et need loetakse läbi. */
  private noteHeeded(message: PatientCase | null): void {
    if (message?.remote?.channel === 'ode' && message.remote.correct && !this.nurseAway) addTrust(this.s, TRUST.heeded);
  }

  /** Õhtune märkus õe tööst: mida Maie arsti eest ära tegi või mis tuli arsti juurde, sest teda polnud. Mitte iga päev, et see ei muutuks müraks. */
  private nurseLog(): void {
    const { day } = this.day;
    if (day < NURSE_FROM_DAY || this.day.dayLength) return;
    if (!this.maieSees) {
      // „Enam ei ole" sobib ainult siis, kui Maie on läinud ega ole lubanud tagasi tulla.
      if (this.colds) this.result.log.push(t(maieLeft(this.s) ? 'nurse.leftLog' : 'nurse.sickLog', { n: this.colds }));
      return;
    }
    applyEffects(this.s, { listSize: NURSE_SHIFT.list });
    const n = nurseCount(day, this.s.seed) + this.maieSaw.length;
    if (this.maieSaw.length) this.result.log.push(t('nurse.namedLog', { n, names: this.maieSaw.map((p) => p.name).join(', ') }));
    else if (day === NURSE_FROM_DAY || day % 3 === 0) this.result.log.push(t(`nurse.log.${Math.floor(day / 3) % 4}` as 'nurse.log.0', { n }));
  }

  /** Erilise päeva lõpp: asendusõe tasu ja väsimus; kontrollija hinnang. */
  private closeTwist(): void {
    if (this.day.twist === 'ode_haige') {
      this.result.agencyFee = TWIST.agencyFee;
      applyEffects(this.s, { burnout: TWIST.sickBurnout });
      this.result.log.push(t('twist.ode_haige.log', { fee: TWIST.agencyFee }));
    }
    if (isResidentDay(this.day.twist)) {
      const { caught, followed } = this.result.resident ?? { caught: 0, followed: 0 };
      const calm = TWIST.residentCalm * Math.min(caught, TWIST.residentMax);
      const risk = TWIST.residentRisk * followed;
      applyEffects(this.s, { burnout: calm, auditRisk: risk });
      if (this.day.twist === 'resident') applyEffects(this.s, { flag: TAUGHT_FLAG[caught >= TWIST.taughtMin && caught > 2 * followed ? 'oppis' : followed > caught ? 'pimesi' : 'poolik'] });
      if (caught) this.result.log.push(t('twist.resident.goodLog', { n: caught, calm: -calm }));
      if (followed) this.result.log.push(t('twist.resident.badLog', { n: followed, risk }));
      if (!caught && !followed) this.result.log.push(t('twist.resident.plainLog'));
    }
    if (this.day.twist === 'kontroll') {
      const mistakes = this.result.citations.filter((x) => !this.messageCitations.has(x)).length;
      if (!mistakes) applyEffects(this.s, { auditRisk: TWIST.cleanAudit });
      this.result.inspection = mistakes ? 'dirty' : 'clean';
      this.result.log.push(mistakes ? t('twist.kontroll.dirtyLog', { n: mistakes, risk: mistakes * TWIST.inspectorRisk }) : t('twist.kontroll.cleanLog', { risk: -TWIST.cleanAudit }));
    }
  }

  /**
   * Vastamata kirjad: ohtliku murega kirjutaja jäi abita (rikkumine); teised tulevad järgmisel tööpäeval ise kohale
   * ja on pahased. Kirjad, mis pidid hiljem tulema, tulevad ikkagi (homseks vastuvõtuks).
   */
  private closeInbox(): void {
    this.dropExtraMessages();
    const left = [...this.inbox, ...this.comingMessages];
    this.inbox.length = 0;
    this.comingMessages.length = 0;
    if (!left.length) return;
    this.result.unanswered = left.length;
    let n = 0;
    for (const m of left) {
      if (remoteCorrect(m).includes('kiirabi')) {
        this.cite(m.name, t('inbox.unansweredAcute'));
        this.result.unseen++;
        this.s.month.violations++;
        applyEffects(this.s, { listSize: UNSEEN_PENALTY });
        continue;
      }
      applyEffects(this.s, { listSize: UNANSWERED_PENALTY });
      this.s.rebooked.push({ caseId: m.id, since: this.day.day });
      n++;
    }
    if (n) this.result.log.push(t('inbox.unansweredLog', { n }));
  }
}

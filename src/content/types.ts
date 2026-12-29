import type { PromiseId } from './promises';
import type { Sex } from '../rules/idCode';
import type { ConditionId } from './mentalHealth';

/**
 * Otsus. `ekonsult`: perearst küsib eriarstilt e-konsultatsiooni (päevast 13).
 * `vastuvott`: kiri (PADI) vajab läbivaatust, patsient kutsutakse homseks vastuvõtule (ainult kirjadel, mitte templiribal).
 */
export type Stamp = 'kinnita' | 'keeldu' | 'saatekiri' | 'kiirabi' | 'ekonsult' | 'vastuvott';
export type Tool = 'kraadiklaas' | 'stetoskoop' | 'vererohk' | 'spaatel' | 'nagemine' | 'pulsoks' | 'kiirtest' | 'streptotest';
export type Diagnosis = 'terve' | 'viirus' | 'gripp' | 'kopsupoletik' | 'infarkt' | 'pohjus_tundmatu' | 'kriis' | 'ennetus' | 'angiin' | 'kurnatus' | 'arevus' | 'psyyhika';

export interface Look {
  sex: Sex;
  age: 'laps' | 'teismeline' | 'noor' | 'kesk' | 'vana';
  skin: string;
  hair: string;
  hairStyle: 'luhike' | 'pikk' | 'kiilas' | 'nutt' | 'salk';
  shirt: string;
  glasses?: boolean;
  beard?: boolean;
  hat?: string; // müts (värv)
  pale?: boolean; // kahvatu / higine
  /**
   * Riided: vaikimisi vanuse ja soo järgi (krae, nööbid, ehted). Arstidel ja nende perel: `kodu` = kapuutsiga pusa,
   * `kampsun` = nööbitav kampsun, `sport` = dressipluus, `triibud` = triibuline särk ja sall, `valve` = EMO tööriided,
   * `pintsak` = pintsak ja lips, `muster` = kootud mustriga kampsun.
   */
  outfit?: 'kodu' | 'kampsun' | 'sport' | 'triibud' | 'valve' | 'pintsak' | 'muster';
}

/** Patsiendi meeleolu portreel. Vaikimisi `haige`, kui nägu on kahvatu, muidu `rahulik` (vt content/moods.ts). */
export type Mood = 'rahulik' | 'roomus' | 'haige' | 'arev' | 'vihane' | 'kurb';

/** Keel, mida patsient räägib, kui see pole eesti keel. */
export type Language = 'vene' | 'inglise' | 'ukraina' | 'soome' | 'lati' | 'turgi' | 'prantsuse' | 'hispaania' | 'urdu' | 'bengali' | 'vietnami';

/** Miks arst keeldus (vt content/refusals.ts). */
export type RefusalReason = 'terve' | 'paberid' | 'tingimus' | 'ohtlik' | 'teine' | 'tolk';

/** Effektid ressurssidele (deltad). */
export interface Effects {
  money?: number;
  burnout?: number;
  listSize?: number;
  auditRisk?: number;
  evidence?: number;
  budget?: number;
  /** Tasuta gripivaktsiini doosid kapis. */
  vaccines?: number;
  /** Usaldus õde Maiega (peidus, vt rules/maie.ts). */
  trust?: number;
  /** Side perega (peidus, vt rules/family.ts). */
  bond?: number;
  /** Maie uus päevapalk (€), kui ta jääb (lipp `maie_palk`). */
  nurseWage?: number;
  /** Laps jääb haigeks (kodukaart, rohtude rida õhtul). */
  childSick?: true;
  flag?: string;
}

export interface Line {
  text: string;
  fact?: string; // fakt, millele vastuolu (`discrepancies`) võib viidata
  factLabel?: string;
  /** Rida on võõrkeeles: mida see eesti keeles tähendab. Mängija näeb seda pärast tõlke palumist. */
  translation?: string;
  /** Kui juhtumil on saatja, räägib vaikimisi saatja; see rida on patsiendi enda oma. */
  byPatient?: boolean;
}

export interface DocField {
  label: string;
  value: string;
  fact?: string;
}

export interface Document {
  kind: 'id' | 'avaldus' | 'kliinik' | 'retsept' | 'saatekiri_soov' | 'muu';
  title: string;
  fields: DocField[];
  evidence?: boolean; // saab kopeerida tõendite kausta
  /** Tõendi id kuulamise jaoks (vt content/hearing/evidence.ts); kopeerimine seab lipu `toend:<id>`. */
  evidenceId?: string;
  /** Read, mis MegaKliiniku väite ümber lükkavad, kui need on sellel paberil teised kui tõendi enda `proof.lines`. */
  proof?: number[];
  photo?: Look; // ID-kaardi pilt
  /** Õde Maie on need uuringud juba teinud ja näidud on sellel paberil: arst ei pea neid kordama. */
  readings?: Tool[];
}

export interface DigiluguEntry {
  date: string;
  text: string;
  fact?: string;
}

export interface Discrepancy {
  facts: [string, string];
  question: string;
  answer: string;
  /** Vastus on võõrkeeles: tähendus eesti keeles. */
  translation?: string;
  /** Mõju, kui patsient õige otsuse järel selle vastuolu üles tunnistab (vt DaySession.decide). */
  onFound?: Effects;
}

/**
 * Lisaküsimus, mille arst võib patsiendile esitada. Mängija valib kolmest ühe (vt rules/doctors.ts `followUps`);
 * see võtab aega ja vastus võib aidata, olla tühi või tuua halbu tagajärgi.
 */
export interface FollowUp {
  question: string;
  answer: string;
  /** Vastus on võõrkeeles: tähendus eesti keeles. */
  translation?: string;
  /** Vastus on fakt, millele vastuolu võib viidata (tunnistus tuleb ainult siis, kui see küsimus esitati). */
  fact?: string;
  factLabel?: string;
  /** Vastab patsient ise, mitte saatja. */
  byPatient?: boolean;
  /**
   * Otsus selgub alles sellest vastusest: jutt, paberid ja läbivaatus jätavad asja lahtiseks. Sellise patsiendi
   * (`isUnclear`) käest saab küsida kõiki küsimusi, et õige küsimus ei oleks loterii.
   */
  key?: true;
  /** Mõju, kui küsimus esitatakse (nt solvunud patsient). */
  effects?: Effects;
  /** Ainult arendajale (lugude kaart, testid): kas vastus aitab otsust teha. Mängijale ei näidata. */
  value: 'abi' | 'tühi' | 'halb';
}

export interface Bribe {
  item: string;
  text: string;
  accept: Effects;
  /** Väike tänuavaldus (alla 30 €): lubatud, ei lähe auditisse altkäemaksuna. */
  small?: boolean;
  /** Sularaha: õhtul on kirjas saadud, mitte säästetud raha. */
  cash?: boolean;
  /** Mis laual paistab, kui kink on vastu võetud: emoji või joonistatud pilt (`moos`, vt art/gifts.ts). */
  icon?: string;
  /** Mida mõni järgmine patsient ütleb, kui näeb kinki laual. */
  remark?: string;
}

/**
 * Patsient tuli ilma ajata. Õde räägib temaga ootesaalis ja arst otsustab: võtab täna vahele või annab aja.
 * Äge haigestumine (ja elu ohus) tuleb vastu võtta samal päeval, muu mure 5 tööpäeva jooksul.
 */
export interface WalkIn {
  /** Mängu-minut, mil patsient ootesaali jõuab (0 = 08:00). */
  atMinute: number;
  /** Mida õde ootesaalis kuulis ja mõõtis. Mängija otsustab ainult selle põhjal. */
  triage: string;
  /** Äge haigestumine või elu ohus: aja andmine on viga. */
  sameDay: boolean;
  /** Miks aja andmine oli vale (trahvikviitungil). Ainult `sameDay` korral. */
  wrongReason?: string;
  /** Mida patsient ütleb, kui talle antakse aeg. */
  bookedReply: string;
  /** Mõju, kui talle antakse aeg (ägeda puhul lisaks trahvile). */
  onBooked?: Effects;
}

/** Millest arst patsiendiga räägib: gripivaktsiin või eluviis (lühinõustamine). */
export type CounselTopic = 'vaktsiin' | 'suitsetamine' | 'alkohol' | 'toitumine' | 'liikumine';

/** Mida arst vastab patsiendi murele ja kuidas see mõjub. */
export interface CounselReply {
  /** Arsti vastus. */
  text: string;
  /** Patsiendi vastus sellele. */
  reply: string;
  /** `veendunud`: laseb end vaktsineerida / tahab muutust proovida · `neutraalne`: ei muuda midagi · `arritatud`: solvub. */
  result: 'veendunud' | 'neutraalne' | 'arritatud';
  /** Mõju (nt ärritunud patsient räägib sõpradele). */
  effects?: Effects;
}

/**
 * Patsient tuli muu asjaga, aga arst võib rääkida vaktsiinist või eluviisist (suitsetamine, alkohol, toitumine, liikumine).
 * Patsient ütleb oma vastuväite ja arst valib kolmest vastusest ühe. Vt rules/session.ts `persuade`.
 */
export interface Hesitancy {
  topic: CounselTopic;
  /** Patsiendi vastuväide, kui arst teema üles võtab. */
  worry: string;
  options: CounselReply[];
  /**
   * Lipp, mis seatakse veendunud patsiendile. Vaktsiini puhul siis, kui ta vaktsiini saab (kohe või ootenimekirjast);
   * eluviisi puhul kohe (õhtul tuleb märge, vt rules/evening.ts FLAG_NOTES).
   */
  flag: string;
}

/**
 * Patsient ei tule kohale, vaid kirjutab (perearstiabi digiplatvorm PADI, e-post või eriarsti e-konsultatsiooni vastus).
 * Kiri tuleb arvutisse; arst vastab sellele pärast vastuvõttu. Läbi vaadata ei saa (vahendeid pole).
 * Kui kiri jääb vastamata või patsient kutsutakse vastuvõtule, tuleb ta järgmisel tööpäeval kohale: siis kehtib tavaline `correct`.
 */
export interface RemoteMessage {
  /** Kirja tekst (asendab vastuvõtul räägitud read). */
  text: string;
  /**
   * `padi`: tuvastatud kiri platvormilt · `epost`: tavaline e-kiri, saatjat ei saa tuvastada · `ekonsult`: eriarsti vastus ·
   * `ode`: õde Maie märkmed oma vastuvõtult (Maie räägib, diagnoosi on ta juba kirja pannud).
   */
  channel?: 'padi' | 'epost' | 'ekonsult' | 'ode';
  /** Mängu-minut, mil kiri saabub (vaikimisi on see hommikul juba arvutis). */
  atMinute?: number;
  /** Õige vastus kirja peale (vaikimisi sama mis vastuvõtul). `vastuvott` = vajab läbivaatust. */
  correct?: Stamp[];
  /** Miks vale vastus kirjale on vale (vaikimisi `wrongReason`). */
  wrongReason?: string;
  /** Mida kirja saatja arsti otsusele vastab (vaikimisi patsiendi `reply`). */
  reply?: Partial<Record<Stamp, string>>;
  /** Vastuvõtule kutsumine on viga (nt äge oht või tuvastamata saatja). Vaikimisi viga ainult siis, kui õige on KIIRABI. */
  noInvite?: boolean;
}

/** TI-abi soovitus: mida ta paberitest leidis ja mida soovitab. */
export interface AiNote {
  text: string;
  stamp: Stamp;
  diagnosis?: Diagnosis;
}

export interface PatientCase {
  id: string;
  name: string;
  look: Look;
  /** Mida patsient räägib. Esimene rida = tervitus/kaebus. */
  lines: Line[];
  /** Patsient räägib selles keeles; tema võõrkeelsetel ridadel on `translation`. Vigane eesti keel ei vaja seda. */
  language?: Language;
  /** Saatja (nt lapsevanem), kes räägib patsiendi eest: ridade, vastuste ja ülestunnistuste kõneleja. */
  companion?: string;
  /** Mida patsient soovib (lühidalt, kuvatakse päises). */
  wants: string;
  /** Patsient kirjutab, mitte ei tule (vt `RemoteMessage`). */
  remote?: RemoteMessage;
  documents: Document[];
  digilugu?: DigiluguEntry[];
  /** Digilugu on teise inimese oma (nt volitusega retsept lähedasele): päringu nimi ja isikukood. */
  dlSubject?: { name: string; code: string };
  /** Ravikindlustus puudub alates sellest kuupäevast (YYYY-MM-DD). Digilugu näitab seda päises; fakt `kindlustus`. */
  uninsuredSince?: string;
  exam?: Partial<Record<Tool, { result: string; fact?: string }>>;
  discrepancies?: Discrepancy[];
  /** Kolm lisaküsimust, millest mängija saab valida. */
  followUps?: FollowUp[];
  /** Õiged otsused: suvaline neist on õige. */
  correct: Stamp[];
  /** Keeldumise õiged põhjused, kui juhtumit pole loendis `REFUSALS` (vabale ajale tulijad). */
  refusal?: RefusalReason[];
  /** Kui nõutakse diagnoosi (päev 3+). */
  diagnosis?: Diagnosis;
  /** Läbivaatus, mis otsust auditil toetab (kui automaatne valik ei sobi, nt tulemusel pole fakti). */
  auditTool?: Tool;
  /** Miks vale otsus on vale (trahvikviitungil). */
  wrongReason: string;
  /** Õige otsuse mõju (lisaks tavalisele). */
  onCorrect?: Effects;
  /** Vale otsuse mõju (lisaks trahvile). */
  onWrong?: Effects;
  /** Erijuhud: kindla templi mõju sõltumata õigsusest (nt kaastunne). */
  onStamp?: Partial<Record<Stamp, Effects>>;
  /** Mida patsient vastab pärast otsust. */
  reply?: Partial<Record<Stamp, string>>;
  /** Võõrkeelse vastuse tähendus eesti keeles. */
  replyTranslation?: Partial<Record<Stamp, string>>;
  bribe?: Bribe;
  /** Mõju kohe, kui patsient sisse astub (nt eelmise otsuse tagajärg). */
  onArrive?: Effects;
  /** Maie kommentaar korduva patsiendi saabumisel. */
  maieNote?: string;
  /**
   * Mida Maie ootesaalis märkas: ütleb enne patsienti, kui ta arsti usaldab (vt rules/maie.ts). Tõsi, aga mitte vastus.
   */
  maieHint?: string;
  /** Korduv tegelane (sama nimi eri päevadel). */
  recurring?: boolean;
  /** Varupatsient: tuleb mõnes mängus selle sama päeva juhtumi (id) asemel. */
  alternateOf?: string;
  /** Patsient ilmub ainult siis, kui lipp on (pole) seatud. */
  ifFlag?: string;
  ifNotFlag?: string;
  /**
   * Mida SAATEKIRI tähendab: `uuring` (röntgen, MRT, analüüs) maksab perearsti uuringufondist,
   * `eriarst` maksab Tervisekassa otse, `vaimne` (vaimse tervise õde, psühholoog) samuti. Vaikimisi eriarst, kui patsient tõi saatekirja soovi, muidu uuring.
   */
  referral?: 'uuring' | 'eriarst' | 'vaimne';
  /**
   * Vaimse tervise teema (vt content/mentalHealth.ts): pärast otsust saab mängija lugeda, mis haigus see on ja kust
   * päriselt abi saab. Kaart läheb teatmikku.
   */
  condition?: ConditionId;
  /** Tuli ilma ajata: pole hommikuses järjekorras, vaid jõuab ootesaali päeva jooksul. */
  walkIn?: WalkIn;
  /**
   * Kas patsient peab saama abi samal päeval (Tervisekassa ooteaja nõue). Vaikimisi tuletatakse juhtumist
   * (vt rules/reschedule.ts `isAcute`); siin saab seda üle kirjutada.
   */
  acute?: boolean;
  /**
   * Mida TI-abi (päevast 15) selle patsiendi paberite ja digiloo põhjal soovitab. Õige, kui `stamp` on `correct` hulgas
   * (ja diagnoos sobib). TI ei näe patsienti, ei kuule teda ega mõõda midagi: vale soovitus peab tulema just sellest.
   * Puudub → TI teeb ainult kokkuvõtte (vt rules/ai.ts).
   */
  ai?: AiNote;
  /**
   * Patsient küsib tasuta gripivaktsiini. KINNITA kulutab kapist doosi. Kui kapp on tühi, on õige KEELDU:
   * riskirühma patsient läheb ootenimekirja ja saab vaktsiini järgmise tarnega (vt rules/vaccine.ts).
   */
  vaccine?: true;
  /** Patsient, kellega arst võib rääkida vaktsiinist või eluviisist: veenda, ärritada või mitte midagi muuta. */
  hesitant?: Hesitancy;
}

export interface PhoneOption {
  label: string;
  reply: string;
  effects?: Effects;
  ending?: string; // käivitab lõpu õhtul
  /** Arst lahkub: vastuvõtt suletakse kohe, ootajad (ka laua taga istuja) jäävad vastu võtmata, ülejäänud kõned vastamata. */
  endsDay?: boolean;
  /** Vastus on lubadus: selle täitmist kontrollitakse ja õhtul keegi mainib seda (content/promises.ts). */
  promise?: PromiseId;
}

export interface PhoneCall {
  /** Sellele kõnele vastamine täidab varasema lubaduse. */
  keeps?: PromiseId;
  /** Nädala raske valik (content/dilemmas.ts): ükski vastus pole vale ja aken ütleb seda. */
  dilemma?: true;
  atMinute: number; // päeva minut (0 = 08:00)
  caller: string;
  /** Üks lause õhtusesse logisse: millest kõne oli (vastus lisatakse juurde). */
  topic: string;
  text: string;
  options: PhoneOption[];
  ignore: { effects?: Effects; note: string };
  /** Kõne aeg (mängu minutites) kui vastad. */
  cost?: number;
  /** Kõne tuleb ainult siis, kui lipp on seatud (varasema otsuse tagajärg). */
  ifFlag?: string;
  /** Kõne jääb ära, kui see lipp on seatud. */
  ifNotFlag?: string;
  /** Kõne tuleb ainult siis, kui kuulamiseks pole veel midagi kogutud (vt `hearingIdle` failis rules/forecast.ts). */
  ifIdle?: boolean;
  /** Kõne tuleb ainult siis, kui Maie usaldus on hommikul vähemalt / alla selle (vt rules/maie.ts). */
  minTrust?: number;
  belowTrust?: number;
  /** Kõne tuleb ainult siis, kui side perega on hommikul vähemalt / alla selle (vt rules/family.ts). */
  minBond?: number;
  belowBond?: number;
  /** Õhtune rida, kui Kai jättis nõrga sideme pärast helistamata. */
  silent?: string;
}

export interface Newspaper {
  masthead: string;
  headline: string;
  sub: string;
  side: string[];
}

export interface DayContent {
  day: number;
  date: string; // YYYY-MM-DD
  weekday: string;
  newspaper: Newspaper;
  memoTitle: string;
  memo: string[]; // tänased uued reeglid
  rules: string[]; // kumulatiivne reeglistik (reeglite raamat)
  stamps: Stamp[];
  tools: Tool[];
  digilugu: boolean;
  diagnosis: boolean;
  /** Päeval valitavad diagnoosid. */
  diagnoses?: Diagnosis[];
  budget: boolean;
  patients: PatientCase[];
  calls: PhoneCall[];
  /** Õhtused perekonnasündmused jms. */
  eveningNote?: string;
  /** Sama märkus, kui side perega on nõrk. */
  eveningNoteDistant?: string;
  /** MegaKliiniku filiaal meelitab sel õhtul üle nii mitu nimistupatsienti (enne kaitseid). */
  poaching?: number;
  /** Tervisekassa päeva lisatasu (nt epideemia ajal, kui ootesaal on täis). */
  epidemicPay?: number;
  /** Tööpäeva pikkus mängu-minutites, kui see erineb tavalisest (08:00–16:00). */
  dayLength?: number;
  /** Mis minutil vastuvõtt lõpeb ja algab arvutitöö (vaikimisi päevast 6 kell 14:00, enne seda kogu päev). */
  visitsEnd?: number;
  /** Õhtul vastupanulaual saadaolevad tegevused. */
  resistance?: ResistanceAction[];
  /** Hommikul saabub nii mitu tasuta gripivaktsiini doosi (ootenimekiri saab need esimesena). */
  vaccineDelivery?: number;
  /**
   * Varupatsiendid: igaüks asendab sama päeva kõrvaltegelast (`alternateOf`) sama õige otsusega. Mängu seeme
   * otsustab, kumb tuleb (vt `src/rules/alternates.ts`).
   */
  alternates?: PatientCase[];
  /** Valmis patsiendid, kes praegu mängu ei tule (nt asendatud uuega). Tagasi võtmiseks tõsta juhtum `patients` alla. */
  reserve?: PatientCase[];
  /** Eriline päev: elektrikatkestus, õde haige või Tervisekassa kontrollija toas (reeglid: `src/rules/twist.ts`). */
  twist?: Twist;
}

/** Erilise päeva liik: `elekter` = elekter kuni keskpäevani ära, `ode_haige` = Maie haige, `kontroll` = kontrollija toas, `resident` = õpetad residenti. */
export type Twist = 'elekter' | 'ode_haige' | 'kontroll' | 'resident' | 'resident_tagasi';

export interface ResistanceAction {
  id: string;
  label: string;
  desc: string;
  cost?: number; // eurodes
  /** Mitu tundi õhtusest vabast ajast see võtab (0 = ainult raha, nt ümbrik või tellimus). */
  hours: number;
  effects: Effects;
  /** Tegevus on pakkumisel ainult siis, kui lipp on seatud. */
  ifFlag?: string;
  /** …ja kui tõendeid on vähemalt nii palju. */
  minEvidence?: number;
  /** Tegevus täidab varasema lubaduse. */
  keeps?: PromiseId;
  /** Öine rida, kui see tehti ilma lubaduseta (peetud lubadus räägib sama ise). */
  note?: string;
  /** Mis juhtub, kui see jäi tegemata ja seda polnud ka lubatud (murtud lubadus räägib enda eest ise). */
  missed?: { note: string; effects: Effects };
  /** Töö jääb laupäevale (täna õhtul kulub aeg ettevalmistusele): öine teade ei ütle siis, et nädalavahetus oli vaba. */
  saturday?: boolean;
}

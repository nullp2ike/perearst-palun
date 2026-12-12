import { HAIR, SKIN } from '../../art/patient';
import { idCard, megaNote, referralRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { HILDA } from './day02';
import { RULES_D3 } from './day03';

export const RULES_D4 = [
  ...RULES_D3,
  'SAATEKIRI eriarstile maksab Tervisekassa eelarvest 60 €. Eelarve on kogu kuu peale.',
  'Saatekiri antakse ainult tabeli järgi (kopsupõletik, selgusetu pikaajaline kaebus). Patsiendi soovi või erakliiniku „soovituse" peale saatekirja ei anta.',
  'Eelarve ületamine → Tervisekassa audit.',
];

const JAANUS: Look = { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e8a33d', hat: '#d9632b' };
const JAANUS_PHOTO: Look = { ...JAANUS, hat: undefined };
const REIN: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#7d8c99', pale: true };
const KRISTEL: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#e0218a', glasses: true };
const GERT: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.must, hairStyle: 'salk', shirt: '#2e2e2e', beard: true };
const PIRET: Look = { sex: 'N', age: 'noor', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'nutt', shirt: '#6aa36f' };

export const day04: DayContent = {
  day: 4,
  date: '2026-12-17',
  weekday: 'Neljapäev',
  newspaper: {
    masthead: 'PÄEVALEHT PLUSS',
    headline: 'Tervisekassa eelarve on otsas! Kas väikepraksised raiskavad?',
    sub: 'MegaKliinik pakub lahendust: „Andke raha meile, me raiskame tõhusamalt."',
    side: [
      'Eriarstijärjekord kardioloogi juurde: 4 kuud. MegaKliinik Premiumis: homme, 240 €.',
      'Oligarh avas uue MegaApteegi. Lindi lõikas läbi minister, kes on juhuslikult tema endine nõunik.',
      'Uuring: perearstid, kes tunnevad oma patsiente, suunavad vähem tarbetutele uuringutele. Uuringu tellis keegi, kes ei ole MegaKliinik, seega pole see siin lehes.',
      'Lühidalt: Riigikogu eelnõu „Omandipiirangu kaasajastamiseks" läks esimesele lugemisele.',
    ],
  },
  memoTitle: 'Tervisekassa · Saatekirjad ja kuueelarve',
  memo: [
    'Avatud on SAATEKIRI-tempel ja vererõhumõõtja.',
    'Iga saatekiri maksab 60 € teie praksise detsembri eelarvest. Alles on 180 €.',
    'Diagnoosid lisandusid: Kopsupõletik (→ SAATEKIRI) ja Põhjus selgusetu (→ SAATEKIRI).',
    'Erakliinikute „soovitused" ei ole saatekirja alus.',
  ],
  rules: RULES_D4,
  stamps: ['kinnita', 'keeldu', 'saatekiri'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'kulmetus', 'gripp', 'kopsupoletik', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd4-hilda',
      name: 'Hilda Tamm',
      look: HILDA,
      wants: 'saatekiri kardioloogile',
      recurring: true,
      lines: [
        { text: 'Tere jälle, kullake. Tõin moosi. Mustsõstar.' },
        { text: 'See pigistamine rinnus trepist minnes… on juba kolm kuud. Puhkan, siis läheb üle.' },
        { text: 'Naabrinaine ütles, et kardioloogi juurde saab ainult MegaKliiniku kaudu, 240 eurot. Mul on pension 680.' },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: { ...HILDA, hat: undefined } }),
        referralRequest('Hilda Tamm', 'Kardioloog', 'Pigistus rinnus koormusel, 3 kuud'),
      ],
      digilugu: [
        { date: '2026-12-15', text: 'E-retsept: Enalapriil 10 mg (pikendatud)' },
        { date: '2026-03-11', text: 'Visiit: kõrgenenud vererõhk, jälgida' },
      ],
      exam: {
        kraadiklaas: { result: '36,5 °C' },
        stetoskoop: { result: 'kerge südamekahin' },
        vererohk: { result: '172/98 mmHg — kõrge' },
        spaatel: { result: 'normaalne' },
      },
      correct: ['saatekiri'],
      diagnosis: 'pohjus_tundmatu',
      wrongReason: 'Pikaajaline koormusvalu rinnus + kõrge vererõhk vajab kardioloogi.',
      onWrong: { listSize: -20, flag: 'hilda_suunamata' },
      onStamp: { saatekiri: { flag: 'hilda_suunatud' } },
      bribe: { item: 'Purk mustsõstramoosi', text: 'Hilda tõi omatehtud moosi. „Ilma moosita ma ei lahku."', accept: { burnout: -3 } },
      reply: {
        saatekiri: 'Neli kuud? Noh. Ma ootan. Ma olen terve elu oodanud.',
        keeldu: 'Siis ma vist pean MegaKliinikusse… Kuidagi.',
      },
    },
    {
      id: 'd4-rein',
      name: 'Rein Allik',
      look: REIN,
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Köha on nädal aega, nüüd on palavik ka. Hingata on raske.' },
        { text: 'Kirjutage leht ja ma lähen koju. Mingeid uuringuid pole vaja.' },
      ],
      documents: [
        idCard({ name: 'Rein Allik', sex: 'M', born: '1969-10-02', expires: '18.03.2029', photo: { ...REIN, pale: false } }),
        sickNote('Rein Allik', 'Köha, palavik', 5),
      ],
      digilugu: [{ date: '2023-01-12', text: 'Visiit: suitsetamisest loobumise nõustamine (ebaõnnestunud)' }],
      exam: {
        kraadiklaas: { result: '38,6 °C' },
        stetoskoop: { result: 'räginad paremal kopsus', fact: 'exam.kops' },
        vererohk: { result: '130/85 mmHg' },
        spaatel: { result: 'kurk punane' },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      wrongReason: 'Palavik + räginad kopsus = kopsupõletiku kahtlus → saatekiri röntgenisse.',
      onWrong: { listSize: -15, burnout: 5 },
      reply: { saatekiri: 'Röntgen? No hea küll. Kas seal suitsetada tohib?', kinnita: 'Super, lähen koju ja köhin rahus.' },
    },
    {
      id: 'd4-kristel',
      name: 'Kristel Mõttus',
      look: KRISTEL,
      wants: 'saatekiri (MegaKliiniku soovitus)',
      lines: [
        { text: 'Tere. MegaKliinikus öeldi, et ma vajan geenitesti, MRT-d ja vitamiinipaneeli.' },
        { text: 'Nad ütlesid, et perearst peab saatekirja andma, siis maksab Tervisekassa, ja tulemused vaatame nende juures üle. Tasu eest muidugi.' },
        { text: 'Ma tunnen end tegelikult hästi. Aga nad ütlesid, et see on „ennetav".' },
      ],
      documents: [
        idCard({ name: 'Kristel Mõttus', sex: 'N', born: '1980-06-06', expires: '11.11.2030', photo: KRISTEL }),
        referralRequest('Kristel Mõttus', 'Radioloog + geneetik', 'Ennetav (MegaKliiniku soovitus)'),
        megaNote('Ennetusplaan', [
          { label: 'Kaebused', value: 'Puuduvad' },
          { label: 'Soovitus', value: 'Saatekiri perearstilt: MRT, geenitest, vitamiinipaneel' },
          { label: 'Märkus', value: 'Tulemuste tõlgendus ainult MegaKliinikus (149 €)' },
          { label: 'Sisemine kood', value: 'KPI: suunamine riigi arvel ✓' },
        ]),
      ],
      digilugu: [{ date: '2026-11-30', text: 'Visiit: MegaKliinik Premium (89 €) — „ennetusplaan"' }],
      exam: {
        kraadiklaas: { result: '36,6 °C' },
        stetoskoop: { result: 'normaalne' },
        vererohk: { result: '118/76 mmHg' },
        spaatel: { result: 'normaalne' },
      },
      correct: ['keeldu'],
      wrongReason: 'Kaebusteta patsiendile anti saatekiri erakliiniku „soovitusel" — Tervisekassa raha kulus asjata.',
      onWrong: { auditRisk: 10 },
      reply: { keeldu: 'Nii et ma olen… terve? Aga ma maksin juba 89 eurot, et teada saada, et ma pole terve.' },
    },
    {
      id: 'd4-gert',
      name: 'Gert Laan',
      look: GERT,
      wants: 'saatekiri dermatoloogile',
      lines: [
        { text: 'Tere. Mul on vaja dermatoloogi juurde. Tätoveeringu eemaldamine.' },
        { text: 'Seal on kirjas „Kätlin igavesti". Kätlin läks Soome. Igavesti.' },
      ],
      documents: [
        idCard({ name: 'Gert Laan', sex: 'M', born: '1999-09-09', expires: '09.09.2029', photo: GERT }),
        referralRequest('Gert Laan', 'Dermatoloog', 'Tätoveeringu eemaldus (emotsionaalne)'),
      ],
      digilugu: [{ date: '2026-08-14', text: 'Visiit: käe põletik pärast tätoveerimist' }],
      exam: {
        kraadiklaas: { result: '36,8 °C' },
        stetoskoop: { result: 'normaalne, süda murtud (mitte meditsiiniliselt)' },
        vererohk: { result: '125/80 mmHg' },
      },
      correct: ['keeldu'],
      wrongReason: 'Kosmeetiline protseduur ei ole Tervisekassa saatekirja alus.',
      onWrong: { auditRisk: 8 },
      reply: { keeldu: 'Okei. Siis ma lasen lihtsalt „Kätlin" üle tätoveerida. „Kätlin… ei."' },
    },
    {
      id: 'd4-jaanus-a',
      name: 'Jaanus Põder',
      look: JAANUS,
      wants: 'töövõimetusleht',
      recurring: true,
      ifFlag: 'jaanus_aidatud',
      lines: [
        { text: 'Doktor! Tänu teile ma jäin tööle. Ema on paremas seisus.' },
        { text: 'Tõin teile midagi. Ja… kas saaks veel ühe lehe? Lihtsalt nädalaks, ehitusel on külm.' },
        { text: 'Selg valutab natuke. Võib-olla.' },
      ],
      documents: [
        idCard({ name: 'Jaanus Põder', sex: 'M', born: '1986-07-23', expires: '14.03.2028', photo: JAANUS_PHOTO }),
        sickNote('Jaanus Põder', 'Seljavalu (võib-olla)', 7),
      ],
      digilugu: [{ date: '2026-12-14', text: 'Töövõimetusleht 5 p: ema hooldamine (sinu poolt)', fact: 'dl.jaanus' }],
      exam: {
        kraadiklaas: { result: '36,7 °C' },
        stetoskoop: { result: 'normaalne' },
        vererohk: { result: '128/82 mmHg' },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      wrongReason: 'Terve patsient, teine põhjendamatu leht kolme päeva jooksul.',
      onWrong: { auditRisk: 15 },
      bribe: { item: 'Suitsuangerjas', text: '„Peipsi äärest, ise suitsutasin. Ärge öelge kellelegi."', accept: { auditRisk: 10, money: 12, flag: 'altkaemaks_angerjas' } },
      reply: { keeldu: 'Saan aru. Te aitasite mind korra, see on rohkem kui keegi teine.', kinnita: 'Te olete parim doktor Lõuna-Eestis!' },
    },
    {
      id: 'd4-jaanus-b',
      name: 'Jaanus Põder',
      look: { ...JAANUS, hat: undefined, shirt: '#e0218a', pale: true },
      wants: 'töövõimetusleht',
      recurring: true,
      ifFlag: 'jaanus_keelatud',
      lines: [
        { text: 'Doktor. Mäletate mind? Mind vallandati ehituselt.' },
        { text: 'Nüüd töötan MegaApteegi laos. Seal ei anta haiguspäevi, aga palavikuga ei saa ju pakke tõsta.' },
        { text: 'Ja… vaadake seda paberit, mis laos seinal ripub. Ma pildistasin.' },
      ],
      documents: [
        idCard({ name: 'Jaanus Põder', sex: 'M', born: '1986-07-23', expires: '14.03.2028', photo: JAANUS_PHOTO }),
        sickNote('Jaanus Põder', 'Palavik, külmavärinad', 5),
        megaNote('Sisememo (MegaApteek ladu)', [
          { label: 'Teema', value: 'Perearstide retseptide suunamine' },
          { label: 'Sisu', value: 'Partnerarstid suunavad patsiendid MegaApteeki — boonus 2 € retsepti kohta' },
          { label: 'Eesmärk', value: 'Pärast omandipiirangu kaotamist 100% suunamine' },
          { label: 'Konfidentsiaalne', value: 'JAH. Mitte näidata arstidele, kes pole veel partnerid.' },
        ]),
      ],
      digilugu: [{ date: '2026-12-14', text: 'Töövõimetuslehe taotlus: keeldutud' }],
      exam: {
        kraadiklaas: { result: '38,4 °C' },
        stetoskoop: { result: 'kopsud puhtad' },
        vererohk: { result: '122/80 mmHg' },
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      wrongReason: 'Palavik üle 38 °C, kopsud puhtad = gripp.',
      onWrong: { listSize: -10 },
      reply: { kinnita: 'Aitäh. Te olete õiglane. Ka siis, kui see on ebamugav.', keeldu: 'Selge. Kaks korda sama uks.' },
    },
    {
      id: 'd4-piret',
      name: 'Piret Kangur',
      look: PIRET,
      wants: 'töövõimetusleht',
      lines: [{ text: 'Tere. Nohu ja kurk valus. Ma olen müüja, pean terve päeva rääkima.' }],
      documents: [
        idCard({ name: 'Piret Kangur', sex: 'N', born: '1993-01-17', expires: '27.07.2031', photo: PIRET }),
        sickNote('Piret Kangur', 'Nohu, kurguvalu', 3),
      ],
      digilugu: [],
      exam: {
        kraadiklaas: { result: '37,5 °C' },
        stetoskoop: { result: 'kopsud puhtad' },
        vererohk: { result: '115/75 mmHg' },
        spaatel: { result: 'kurk punane' },
      },
      correct: ['kinnita'],
      diagnosis: 'kulmetus',
      wrongReason: 'Tavaline külmetus — leht oli õigustatud.',
      onWrong: { listSize: -10 },
      reply: { kinnita: 'Aitäh! Kolm päeva vaikust. Ma ei mäletagi, millal see viimati oli.' },
    },
  ],
  calls: [
    {
      atMinute: 90,
      caller: 'Tervisekassa',
      text: 'Tere. Meeldetuletus: teie detsembri uuringute ja saatekirjade eelarve on piiratud. Palume suunata ainult tõeliselt vajalikel juhtudel. Muidu peame tulema külla. Kohvi pole vaja.',
      options: [{ label: 'Saan aru.', reply: 'Väga hea. Kõnet salvestati.' }],
      ignore: { note: 'Tervisekassa helistas eelarve asjus. Vastamata.', effects: { auditRisk: 5 } },
      cost: 4,
    },
    {
      atMinute: 300,
      caller: 'Kristjan, MegaKliinik AS',
      text: 'Kuule, doktor. Mul on üks idee. Mitte telefoni teel. Reedel helistab sulle keegi meie juhatusest. Võta vastu, okei? See on võimalus, mida ei tule kaks korda.',
      options: [
        { label: 'Okei, võtan vastu.', reply: 'Suurepärane! Sa ei kahetse! Peaaegu keegi ei kahetse!' },
        { label: 'Ma ei müü midagi.', reply: 'Keegi ei räägi müümisest! Me räägime… sünergiast.' },
      ],
      ignore: { note: 'Kristjan helistas ja jättis sõnumi: „Reedel. Tähtis."' },
      cost: 4,
    },
  ],
  resistance: [
    {
      id: 'd4-kuusk',
      label: 'Helista endisele perearstile dr. Kuusele',
      desc: 'Maie andis numbri. Ta teab, miks ta „ootamatult" pensionile läks.',
      effects: { evidence: 1, burnout: 4, flag: 'kuusk_raakis' },
    },
    {
      id: 'd4-selts',
      label: 'Liitu Perearstide Seltsiga',
      desc: 'Liikmemaks. Saad ligipääsu seltsi infokanalile ja liitlased näevad sind.',
      cost: 15,
      effects: { allies: 1 },
    },
  ],
  eveningNote: 'Õde Maie: „Doktor Kuusk ei läinud pensionile. Talle pakuti raha ja kui ta keeldus, hakkas Tervisekassa järsku tema pabereid kontrollima. Kolm auditit pooles aastas."',
};

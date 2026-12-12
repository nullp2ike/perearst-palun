import { HAIR, SKIN } from '../../art/patient';
import { idCard, referralRequest, rxRenewal, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D4 } from './day04';

export const RULES_D5 = [
  ...RULES_D4,
  'Infarkti kahtlusel (valu rinnus, kiirgub kätte, kahvatu, higine) → KIIRABI kohe. Ka siis, kui patsient ise midagi muud palub.',
  'Kiirabi kutsumine ilma põhjuseta → trahv.',
  'Antibiootikumi viirushaigusele ei määrata.',
];

const MART: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#3c5a99' };
const URMAS: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7a3b2e', beard: true, pale: true };
const HELJU: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#b5495b', glasses: true, pale: true };
const KERTU: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#2f2f2f', glasses: true };
const OSKAR: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#4b6b4b', pale: true };
const SIIRI: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#9a5fb0' };

export const day05: DayContent = {
  day: 5,
  date: '2026-12-18',
  weekday: 'Reede',
  newspaper: {
    masthead: 'PÄEVALEHT PLUSS',
    headline: 'MegaKliinik avab Lõuna-Eestis 12 uut keskust: „Vabastame arstid nimistute koormast"',
    sub: 'Esimene avatakse juba jaanuaris — täpselt sinu praksise vastas, endises kauplusehoones.',
    side: [
      'Oligarh intervjuus: „Ma ei ole kunagi kohtunud ühegi perearstiga, kes ei tahaks rohkem teenida."',
      'Perearstide Selts: omandipiirangu kaotamine viib selleni, et üks omanik juhib patsiendid oma kliinikutesse ja apteekidesse. MegaKliinik: „Ja?"',
      'Kardioloogi ootejärjekord pikenes 5 kuule.',
      'Horoskoop, Kaljukits: täna tuleb sulle pakkumine, millest on raske keelduda.',
    ],
  },
  memoTitle: 'Terviseamet · Erakorraline abi',
  memo: [
    'Avatud on KIIRABI-tempel. Infarkti kahtlusel kutsu kiirabi kohe.',
    'Diagnoos lisandus: Infarkti kahtlus.',
    'Reedeti on ootesaal pikem. Tervisekassa soovib teile jõudu.',
  ],
  rules: RULES_D5,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'kulmetus', 'gripp', 'kopsupoletik', 'infarkt', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd5-mart',
      name: 'Mart Õunap',
      look: MART,
      wants: 'kiire abi (süda!)',
      lines: [
        { text: 'Doktor, mul on süda! Süda! Lasite mind järjekorrast ette, eks?', fact: 'mart.suda', factLabel: 'Patsient: „Mul on süda!"' },
        { text: 'Kus see süda üldse on… siin? Jah, siin valutab.' },
      ],
      documents: [
        idCard({ name: 'Mart Õunap', sex: 'M', born: '1984-04-04', expires: '04.04.2029', photo: MART }),
        sickNote('Mart Õunap', 'Süda', 3),
      ],
      digilugu: [{ date: '2026-12-11', text: 'Kiirabi väljakutse: „valu rinnus" — tervisekontroll normis', fact: 'dl.mart' }],
      exam: {
        kraadiklaas: { result: '36,6 °C' },
        stetoskoop: { result: 'süda rütmiline, kopsud puhtad', fact: 'exam.suda' },
        vererohk: { result: '122/78 mmHg' },
      },
      discrepancies: [
        { facts: ['mart.suda', 'exam.suda'], question: 'Teie süda on täiesti korras.', answer: 'Ausalt? …Ootesaalis oli 40 minutit järjekorda. Ma arvasin, et kui ütlen „süda", saan kiiremini.' },
        { facts: ['mart.suda', 'dl.mart'], question: 'Eelmisel nädalal kutsusite sama jutuga kiirabi.', answer: 'Kiirabi tuli 12 minutiga! Siin on 40 minutit järjekorda!' },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      wrongReason: 'Kõik näidud normis — simulant.',
      onWrong: { auditRisk: 10 },
      reply: { keeldu: 'Okei. Ma lähen tagasi järjekorda. Teise asjaga.', kiirabi: 'Vau, kiirabi! Täpselt nagu eelmine kord!' },
    },
    {
      id: 'd5-urmas',
      name: 'Urmas Kivi',
      look: URMAS,
      wants: 'töövõimetusleht (1 päev)',
      lines: [
        { text: 'Tere… Ma ei taha tüli teha. Kõrvetised, vist. Pigistab rinnus.' },
        { text: 'Vasak käsi on kuidagi tuim. Magasin vist valesti.' },
        { text: 'Kirjutage üks päev lehte, ma puhkan ja kõik on korras. Pole vaja mingit kiirabi.' },
      ],
      documents: [
        idCard({ name: 'Urmas Kivi', sex: 'M', born: '1968-01-11', expires: '22.06.2028', photo: { ...URMAS, pale: false } }),
        sickNote('Urmas Kivi', 'Kõrvetised', 1),
      ],
      digilugu: [
        { date: '2025-10-03', text: 'Visiit: kõrge kolesterool, soovitatud ravim — ei alustanud' },
        { date: '2024-05-19', text: 'Visiit: kõrge vererõhk' },
      ],
      exam: {
        kraadiklaas: { result: '36,4 °C' },
        stetoskoop: { result: 'süda kiire ja ebaregulaarne' },
        vererohk: { result: '95/60 mmHg — madal', fact: 'exam.rr' },
        spaatel: { result: 'normaalne' },
      },
      correct: ['kiirabi'],
      diagnosis: 'infarkt',
      wrongReason: 'VALU RINNUS + TUIM VASAK KÄSI + KAHVATU JA HIGINE = INFARKT. Patsient vajas kiirabi.',
      onWrong: { listSize: -30, burnout: 20, flag: 'urmas_suri' },
      onCorrect: { listSize: 10, burnout: -5, flag: 'urmas_paastetud' },
      reply: {
        kiirabi: 'Kiirabi? Ma ei taha tüli teha… *istub maha* Okei. Okei.',
        kinnita: 'Aitäh, doktor. Ma lähen koju pikali.',
      },
    },
    {
      id: 'd5-helju',
      name: 'Helju Rebane',
      look: HELJU,
      wants: 'töövõimetusleht',
      recurring: true,
      lines: [
        { text: 'Doktor, jälle mina. Gripp tuli tagasi, või uus gripp, ma ei tea.' },
        { text: 'Kas te kuulsite? MegaKliinik avab teie vastas keskuse! Raamatukogu juhataja ütles. Ja tema mees on vallavalitsuses.' },
        { text: 'Mina räägin kõigile, et ärge minge. Noh, peaaegu kõigile.' },
      ],
      documents: [
        idCard({ name: 'Helju Rebane', sex: 'N', born: '1961-10-09', expires: '23.01.2028', photo: { ...HELJU, pale: false } }),
        sickNote('Helju Rebane', 'Palavik, köha', 5),
      ],
      digilugu: [{ date: '2026-12-14', text: 'Töövõimetusleht 5 p: palavik, köha' }],
      exam: {
        kraadiklaas: { result: '38,3 °C' },
        stetoskoop: { result: 'kopsud puhtad' },
        vererohk: { result: '135/85 mmHg' },
        spaatel: { result: 'kurk punane' },
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      wrongReason: 'Palavik üle 38, kopsud puhtad = gripp. (Uus haigusjuhtum, mitte kolmas leht samal kuul.)',
      onCorrect: { listSize: 10 },
      onWrong: { listSize: -25 },
      reply: { kinnita: 'Te olete kuldne! Ma panen raamatukogu stendile teie kohta artikli.' },
    },
    {
      id: 'd5-kertu',
      name: 'Kertu Ploom',
      look: KERTU,
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Tere. Ma olen ajakirjanik väljaandest Lõuna Kaja. Nohu, aga see pole peamine.' },
        { text: 'Ma uurin MegaKliinikut. Mitu inimest on rääkinud tarbetutest uuringutest ja apteegi suunamisest.' },
        { text: 'Kui teil on tõendeid, siis ma tahaksin neid näha. Mitte täna. Kui olete valmis.' },
      ],
      documents: [
        idCard({ name: 'Kertu Ploom', sex: 'N', born: '1994-11-23', expires: '03.03.2032', photo: KERTU }),
        sickNote('Kertu Ploom', 'Nohu, kurguvalu', 2),
      ],
      digilugu: [{ date: '2026-04-02', text: 'Visiit: allergia' }],
      exam: {
        kraadiklaas: { result: '37,3 °C' },
        stetoskoop: { result: 'kopsud puhtad' },
        spaatel: { result: 'kurk punane' },
      },
      correct: ['kinnita'],
      diagnosis: 'kulmetus',
      wrongReason: 'Tavaline külmetus — leht oli õigustatud.',
      onCorrect: { flag: 'ajakirjanik_tuttav' },
      onWrong: { listSize: -5 },
      reply: { kinnita: 'Aitäh. Siin on mu number. Helistage, kui olete valmis.' },
    },
    {
      id: 'd5-oskar',
      name: 'Oskar Parts',
      look: OSKAR,
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Tere. Köha kaks nädalat, palavik tuli tagasi. Hingeldan, kui puid toon.' },
        { text: 'Ma töötan veel, kuigi olen 67. Pension ei ulatu.' },
      ],
      documents: [
        idCard({ name: 'Oskar Parts', sex: 'M', born: '1959-02-26', expires: '05.10.2027', photo: { ...OSKAR, pale: false } }),
        sickNote('Oskar Parts', 'Köha, palavik', 7),
      ],
      digilugu: [{ date: '2026-12-02', text: 'MegaKliinik e-visiit: viirus, puhata (29 €)' }],
      exam: {
        kraadiklaas: { result: '38,8 °C' },
        stetoskoop: { result: 'räginad vasakul kopsus' },
        vererohk: { result: '140/88 mmHg' },
        spaatel: { result: 'kurk punane' },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      wrongReason: 'Palavik + räginad kopsus = kopsupõletiku kahtlus → saatekiri. Ka siis, kui eelarve on tühi.',
      onWrong: { listSize: -15, burnout: 6 },
      reply: { saatekiri: 'Röntgen? Ega see palju ei maksa? …Tasuta? Doktor, te olete hea inimene.' },
    },
    {
      id: 'd5-siiri',
      name: 'Siiri Kuldkepp',
      look: SIIRI,
      wants: 'antibiootikum lapsele',
      lines: [
        { text: 'Tere. Mu pojal on nohu ja kerge palavik. Ta on autos, ei tahtnud tulla.' },
        { text: 'Kirjutage antibiootikum, palun. Amoksitsilliin. Me võtame alati nii, siis läheb kiiremini üle.' },
      ],
      documents: [
        idCard({ name: 'Siiri Kuldkepp', sex: 'N', born: '1987-08-30', expires: '12.12.2030', photo: SIIRI }),
        rxRenewal('Siiri Kuldkepp (poja eest)', 'Amoksitsilliin 500 mg'),
      ],
      digilugu: [{ date: '2026-02-14', text: 'Poja visiit: viirus, antibiootikum MegaKliinikust (e-visiit)' }],
      correct: ['keeldu'],
      wrongReason: 'Antibiootikum viirushaigusele, ilma patsienti nägemata.',
      onWrong: { auditRisk: 12 },
      reply: { keeldu: 'Eelmine kord MegaKliiniku äpp andis kohe. Ok, ma proovin teed ja mett.' },
    },
    {
      id: 'd5-kristjan',
      name: 'Kristjan (MegaKliinik)',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#e0218a', glasses: true },
      wants: 'saatekiri (spordimassaaž)',
      lines: [
        { text: 'Tseau, doktor! Lõpuks näost näkku! Olen ka su nimistus, registreerisin end eile. Strateegiliselt.' },
        { text: 'Mul on vaja saatekirja füsioterapeudile. Spordimassaaž. Padel-tennis on raske.' },
        { text: 'Muide — kas sa juhataja kõnet ootad? See tuleb täna. Võta vastu. Usalda mind.' },
      ],
      documents: [
        idCard({ name: 'Kristjan Kask-Kuld', sex: 'M', born: '1996-03-03', expires: '03.03.2031', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#e0218a', glasses: true } }),
        referralRequest('Kristjan Kask-Kuld', 'Füsioterapeut', 'Spordimassaaž (padel)'),
      ],
      digilugu: [{ date: '2026-12-17', text: 'Nimistusse registreerimine (eile)' }],
      exam: {
        vererohk: { result: '118/72 mmHg' },
        stetoskoop: { result: 'normaalne, kuigi ta räägib kogu aeg' },
      },
      correct: ['keeldu'],
      wrongReason: 'Spordimassaaž ei ole Tervisekassa saatekirja alus.',
      onWrong: { auditRisk: 8 },
      reply: { keeldu: 'Haha, põhimõttekindel! Respect. Juhatajale see meeldib. Või mitte. Vaatame!' },
    },
  ],
  calls: [
    {
      atMinute: 260,
      caller: 'MegaKliinik AS · juhatuse esimees',
      text: 'Tere, doktor. Ma ei raiska teie aega. MegaKliinik pakub teie nimistu eest 85 000 eurot. Laen kaob. Pere saab puhkusele. Teie jääte meie juurde arstiks: 8 tundi, mitte 12, ja boonused KPI järgi. Patsiendid ei märkagi vahet. Kirjutage alla ja täna õhtul olete vaba inimene.',
      options: [
        { label: 'Nõustun. Saatke leping.', reply: 'Suurepärane otsus. Leping on teie meilis. Tere tulemast MegaKliiniku perre.', ending: 'myysid' },
        { label: 'Pean mõtlema.', reply: 'Muidugi. Aga pakkumine ei kesta igavesti. Ja teate, Tervisekassa auditid… need võivad tulla väga ootamatult.', effects: { flag: 'myyk_kaalumisel', auditRisk: 5 } },
        { label: 'Ei. Minu nimistu ei ole müügiks.', reply: 'Kahju. Väga kahju. Doktor Kuusk ütles kunagi sama. Head päeva.', effects: { flag: 'keeldus_myymast', burnout: -5 } },
      ],
      ignore: { note: 'MegaKliiniku juhatuse esimees helistas. Sa ei vastanud. Õhtul tuli e-kiri: „Pakkumine kehtib esmaspäevani."', effects: { flag: 'myyk_kaalumisel' } },
      cost: 10,
    },
    {
      atMinute: 380,
      caller: 'Dr. Leida Tamm (naabervalla perearst)',
      text: 'Tere, kolleeg. Ma kuulsin, et sulle helistati. Mulle ka. Ja veel neljale arstile meie maakonnas. Me peame kokku hoidma. Laupäeval on kokkusaamine Võrus. Tuled?',
      options: [
        { label: 'Tulen. Võtan tõendid kaasa.', reply: 'Väga hea. Ära räägi telefonis liiga palju. Kunagi ei tea.', effects: { allies: 1, flag: 'leida_liitlane' } },
        { label: 'Mul pole praegu aega.', reply: 'Saan aru. Kellelgi pole aega. Nad loodavadki sellele.' },
      ],
      ignore: { note: 'Dr. Leida Tamm helistas. Vastamata.' },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd5-ajakirjanik',
      label: 'Saada tõendid ajakirjanik Kertu Ploomile',
      desc: 'Lõuna Kaja võib loo avaldada. Oligarhi ajaleht vastab kindlasti.',
      effects: { allies: 1, auditRisk: 5, flag: 'toendid_ajakirjanikule' },
    },
    {
      id: 'd5-leida',
      label: 'Asenda laupäeval dr. Leida Tamme',
      desc: 'Ta toetab sind, aga pead tema vastuvõtu ära tegema. Pere ootab jälle.',
      effects: { allies: 1, burnout: 12 },
    },
  ],
  eveningNote: 'Esimene nädal on läbi. Õde Maie paneb ukse lukku: „Doktor Kuusk pidas vastu üheksa aastat. Vaatame, kui kaua teie."',
};

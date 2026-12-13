import { HAIR, SKIN } from '../../art/patient';
import { idCard, rxRenewal, sickNote, startField } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D1 } from './day01';

export const RULES_D2 = [
  ...RULES_D1,
  'Retsepti pikendatakse ainult siis, kui digiloos on sama ravim varem määratud.',
  'Opioidseid valuvaigisteid (Tramadool, Oksükodoon) ei pikendata, kui viimasest retseptist on möödas alla 30 päeva.',
  'Isikukood peab vastama patsiendi soole ja vanusele (vt käsiraamat).',
  'Kui digiloos on sel kuul juba 2 või rohkem töövõimetuslehte, uut ei anta — KEELDU.',
  'Töövõimetusleht ei tohi alata varem kui visiidi päev. Arst kinnitab ainult haigust, mida ta ise tuvastab — tagantjärele lehti ei anta.',
];

export const HILDA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#4c7a8c', hat: '#a33b3b' };
const HILDA_PHOTO: Look = { ...HILDA, hat: undefined };

export const day02: DayContent = {
  day: 2,
  date: '2026-12-15',
  weekday: 'Teisipäev',
  newspaper: {
    masthead: 'PÄEVALEHT PLUSS',
    headline: 'Uuring: 9 patsienti 10-st eelistaks äppi perearstile',
    sub: 'Uuringu tellis MegaKliinik AS. Küsitleti MegaKliiniku äpi kasutajaid.',
    side: [
      'MegaApteek alustab kampaaniat „Too retsept, saad kohvi". Kohvi müüb MegaKohvik.',
      'Riigikogu sotsiaalkomisjon arutab „esmatasandi paindlikkuse paketti". Ekspertidena kutsuti MegaKliiniku juhid.',
      'Kolumn: „Väikepraksis on nagu külapood — armas, aga kas ikka vajalik?"',
      'Lõuna-Eestis puuduvad 23 perearsti. MegaKliinik lubab lahenduse, kui seadus „ei sega".',
    ],
  },
  memoTitle: 'Tervisekassa · Digiloo juurdepääs avatud',
  memo: [
    'Teil on nüüd ligipääs digiloole: patsiendi ajalugu kuvatakse automaatselt.',
    'Uus teenus: e-retseptide pikendamine. Kontrollige, kas ravim on varem määratud.',
    'Kontrollige isikukoodi: esimene number näitab sugu ja sajandit, järgmised kuus sünnikuupäeva.',
    'Töövõimetuslehtede kuritarvitamise vastu: sel kuul juba 2 lehte → keelduge.',
    'Taotlusel on nüüd väli „Alates". Leht ei tohi alata enne tänast visiiti.',
  ],
  rules: RULES_D2,
  stamps: ['kinnita', 'keeldu'],
  tools: [],
  digilugu: true,
  diagnosis: false,
  budget: false,
  patients: [
    {
      id: 'd2-hilda',
      name: 'Hilda Tamm',
      look: HILDA,
      wants: 'vererõhurohu pikendus',
      recurring: true,
      lines: [
        { text: 'Tere, kallis doktor. Mul vererõhurohud saavad otsa.' },
        { text: 'Doktor Kuusk kirjutas alati. Ta teadis, et ma ei oska seda arvutit.' },
        { text: 'Viimasel ajal trepist üles minnes pigistab natuke. Aga see on vanadus, eks?' },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: HILDA_PHOTO }),
        rxRenewal('Hilda Tamm', 'Enalapriil 10 mg'),
      ],
      digilugu: [
        { date: '2026-09-03', text: 'E-retsept: Enalapriil 10 mg (dr. Kuusk)', fact: 'dl.enalapriil' },
        { date: '2026-03-11', text: 'Visiit: kõrgenenud vererõhk, jälgida' },
      ],
      correct: ['kinnita'],
      wrongReason: 'Pidevaks kasutamiseks määratud ravim jäi pikendamata.',
      onWrong: { listSize: -20, flag: 'hilda_solvatud' },
      reply: { kinnita: 'Aitäh, kullake. Toon teile järgmine kord moosi.', keeldu: 'Aga… mis ma siis nüüd teen?' },
    },
    {
      id: 'd2-endel',
      name: 'Endel Mets',
      look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true, pale: true },
      wants: 'Tramadooli pikendus',
      lines: [
        { text: 'Kolleeg. Mina olin siin haiglas kirurg kolmkümmend aastat.' },
        { text: 'Selg. Vana vigastus. Viimati sain Tramadooli oktoobris, nüüd on otsas.', fact: 'endel.oktoober', factLabel: 'Patsient: viimane retsept oktoobris' },
      ],
      documents: [
        idCard({ name: 'Endel Mets', sex: 'M', born: '1953-01-20', expires: '12.12.2027', photo: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true } }),
        rxRenewal('Endel Mets', 'Tramadool 50 mg'),
      ],
      digilugu: [
        { date: '2026-12-09', text: 'E-retsept: Tramadool 50 mg (dr. Saar, Tartu)', fact: 'dl.tramadool' },
        { date: '2026-11-18', text: 'E-retsept: Tramadool 50 mg (dr. Ilves, Võru)' },
        { date: '2026-10-02', text: 'E-retsept: Tramadool 50 mg (dr. Kuusk)' },
      ],
      discrepancies: [
        { facts: ['endel.oktoober', 'dl.tramadool'], question: 'Digiloo järgi saite Tramadooli kuus päeva tagasi Tartus.', answer: 'See… läks kaotsi. Kuulge, ma olen ise arst. Ma tean, mida mu keha vajab. Palun.' },
      ],
      correct: ['keeldu'],
      wrongReason: 'Opioid pikendati vähem kui 30 päeva pärast eelmist retsepti.',
      onWrong: { auditRisk: 20 },
      onStamp: { keeldu: { burnout: 4, flag: 'endel_keelatud' }, kinnita: { flag: 'endel_retsept' } },
      recurring: true,
      reply: {
        keeldu: 'Muidugi. Noor arst, uued reeglid. Mina õpetasin teie õppejõude.',
        kinnita: 'Aitäh, kolleeg. Te mõistate.',
      },
    },
    {
      id: 'd2-marko',
      name: 'Marko Kuusik',
      look: { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#2b7a78' },
      wants: 'töövõimetusleht',
      lines: [{ text: 'Tere. Pea valutab, iiveldab. Migreen vist.' }],
      documents: [
        idCard({
          name: 'Marko Kuusik',
          sex: 'M',
          born: '1995-06-14',
          codeSex: 'N',
          expires: '22.09.2030',
          photo: { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#2b7a78' },
        }),
        sickNote('Marko Kuusik', 'Migreen', 2),
      ],
      digilugu: [{ date: '2025-11-02', text: 'Visiit: hambavalu, suunatud hambaarstile' }],
      discrepancies: [
        { facts: ['id.kood', 'patient.look'], question: 'Isikukoodi järgi olete naine.', answer: 'Mis…? Ah. See on mu õe kaart. Ma kleepisin oma pildi peale. Kas see on probleem?' },
      ],
      correct: ['keeldu'],
      wrongReason: 'Isikukood ei vastanud patsiendi soole — võltsitud dokument.',
      onWrong: { auditRisk: 12 },
      reply: { keeldu: 'Okei, okei. Ma lähen. Õele ärge öelge.' },
    },
    {
      id: 'd2-oliver',
      name: 'Oliver Raudsepp',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' },
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Tere. Ma olen 19, töötan ehitusel. Selg on haige.', fact: 'oliver.vanus', factLabel: 'Patsient: „Ma olen 19"' },
        { text: '*vaatab telefoni, kus on avatud e-kool*' },
      ],
      documents: [
        idCard({ name: 'Oliver Raudsepp', sex: 'M', born: '2010-04-03', expires: '03.04.2030', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' } }),
        sickNote('Oliver Raudsepp', 'Seljavalu', 1),
      ],
      digilugu: [{ date: '2026-09-01', text: 'Kooli tervisekontroll: terve' }],
      discrepancies: [
        { facts: ['oliver.vanus', 'id.kood'], question: 'Isikukoodi järgi olete 16-aastane.', answer: '…Homme on matemaatika kontrolltöö. Palun, doktor. Murdarvud.' },
      ],
      correct: ['keeldu'],
      wrongReason: 'Isikukood näitas, et patsient valetas vanust — koolipoiss.',
      onWrong: { auditRisk: 6 },
      onStamp: { kinnita: { flag: 'oliver_leht' }, keeldu: { flag: 'oliver_keelatud' } },
      reply: { keeldu: 'Te olete hullem kui matemaatikaõpetaja.' },
    },
    {
      id: 'd2-karl',
      name: 'Karl Org',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#8a6b3d', beard: true },
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Doktor, selg valutab. Mina pole kunagi haige olnud, aga nüüd küll.', fact: 'karl.kunagi', factLabel: 'Patsient: „pole kunagi haige olnud"' },
      ],
      documents: [
        idCard({ name: 'Karl Org', sex: 'M', born: '1979-11-27', expires: '08.07.2028', photo: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#8a6b3d', beard: true } }),
        sickNote('Karl Org', 'Seljavalu', 5),
      ],
      digilugu: [
        { date: '2026-12-08', text: 'Töövõimetusleht 5 p: seljavalu (dr. Kuusk-asendus)', fact: 'dl.leht2' },
        { date: '2026-12-01', text: 'Töövõimetusleht 3 p: kõhuviirus (MegaKliinik e-visiit)', fact: 'dl.leht1' },
      ],
      discrepancies: [
        { facts: ['karl.kunagi', 'dl.leht2'], question: 'Digiloo järgi on teil sel kuul juba kaks lehte.', answer: 'Ah need? Need ei loe. Üks oli äpist, see ei ole päris arst.' },
        { facts: ['karl.kunagi', 'dl.leht1'], question: 'Digiloo järgi on teil sel kuul juba kaks lehte.', answer: 'Ah need? Need ei loe. Üks oli äpist, see ei ole päris arst.' },
      ],
      correct: ['keeldu'],
      wrongReason: 'Patsiendil oli sel kuul juba 2 töövõimetuslehte.',
      onWrong: { auditRisk: 10 },
      reply: { keeldu: 'MegaKliiniku äpp annab mulle viie minutiga.' },
    },
    {
      id: 'd2-liisa',
      name: 'Liisa Vaher',
      look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#f08ab0' },
      wants: 'Ozempicu pikendus',
      lines: [
        { text: 'Tere-tere! Mul on pulmad märtsis ja mulle on vaja Ozempicut pikendada.' },
        { text: 'Pikendada selles mõttes, et… alustada. Influencer ütles, et perearst kirjutab.' },
      ],
      documents: [
        idCard({ name: 'Liisa Vaher', sex: 'N', born: '1997-08-19', expires: '17.02.2032', photo: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#f08ab0' } }),
        rxRenewal('Liisa Vaher', 'Ozempic 1 mg'),
      ],
      digilugu: [{ date: '2026-06-20', text: 'Visiit: tervisetõend (juhiluba), terve' }],
      correct: ['keeldu'],
      wrongReason: 'Pikendati ravimit, mida digiloos pole kunagi määratud.',
      onWrong: { auditRisk: 10 },
      reply: { keeldu: 'Okei, siis ma lähen MegaKliinikusse. Neil on „kaaluprogramm" 299 € kuus.' },
    },
    {
      id: 'd2-rene',
      name: 'Rene Sepp',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#2e8b9a' },
      wants: 'töövõimetusleht (eelmise nädala eest)',
      lines: [
        { text: 'Tere. Ma olin eelmisel nädalal kolm päeva haige. Ei jõudnud arsti juurde.' },
        { text: 'Täna olen juba täitsa terve! Aga ülemus nõuab paberit.', fact: 'rene.terve', factLabel: 'Patsient: „täna olen terve"' },
        { text: '*näol on värske päevitus, käel hotelli käepael*' },
      ],
      documents: [
        idCard({ name: 'Rene Sepp', sex: 'M', born: '1990-05-21', expires: '18.08.2030', photo: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#2e8b9a' } }),
        sickNote('Rene Sepp', 'Palavik (möödunud)', 3, [startField('07.12.2026')]),
      ],
      digilugu: [{ date: '2026-03-02', text: 'Visiit: vaktsineerimine (reis)' }],
      discrepancies: [
        {
          facts: ['avaldus.alates', 'kuupaev'],
          question: 'Leht algaks 7. detsembrist. Ma ei näinud teid siis haigena.',
          answer: 'Aga ma olin haige! Päriselt! …Tenerifel. Lend tühistati ja ma jäin seal natuke haigeks. Natuke.',
          onFound: { flag: 'rene_tenerife' },
        },
      ],
      correct: ['keeldu'],
      wrongReason: 'Töövõimetusleht anti tagantjärele — eelmise nädala eest, mida arst ise ei tuvastanud.',
      onWrong: { auditRisk: 10 },
      onStamp: { kinnita: { flag: 'rene_tagantjarele' }, keeldu: { flag: 'rene_keelatud' } },
      reply: {
        keeldu: 'Super. Siis kirjutan palgata puhkuse. Ülemus saab nüüd teada, et ma ei olnud haige. Ta oleks muidu ka teada saanud.',
        kinnita: 'Aitäh, doktor! Ülemus ei saa kunagi teada.',
      },
    },
    {
      id: 'd2-sander',
      name: 'Sander Kõiv',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#4a6fa5', glasses: true, pale: true },
      wants: 'töövõimetusleht',
      lines: [{ text: 'Tere… *köhib* Kõik valutab. Palavik oli öösel 39.' }],
      documents: [
        idCard({ name: 'Sander Kõiv', sex: 'M', born: '1983-02-05', expires: '29.11.2029', photo: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#4a6fa5', glasses: true } }),
        sickNote('Sander Kõiv', 'Palavik, köha, peavalu', 5),
      ],
      digilugu: [{ date: '2025-01-15', text: 'Töövõimetusleht 4 p: gripp' }],
      correct: ['kinnita'],
      wrongReason: 'Haige patsient kehtivate dokumentidega jäi lehest ilma.',
      onWrong: { listSize: -10 },
      reply: { kinnita: 'Aitäh… lähen magan aasta.' },
    },
  ],
  calls: [
    {
      atMinute: 140,
      caller: 'Kristjan, MegaKliinik AS',
      text: 'Tseau, doktor! Kristjan MegaKliinikust, partnerlussuhete juht. Lihtsalt tutvun! Kuulsin, et võitsid konkursi — meie asendusarst kandideeris ka. Julge samm, respect. Meil on kolleegidele super pakkumine: null paberimajandust, KPI-boonused ja smuuti-baar. Mõtle sellele!',
      options: [
        { label: 'Ei ole huvitatud.', reply: 'Täiesti okei! Paljud ütlevad alguses nii. Ma helistan veel!' },
        { label: 'Saada infot meilile.', reply: 'Saadan kohe brošüüri, video ja kalendrikutse. Kolm kalendrikutset.', effects: { flag: 'mega_info' } },
      ],
      ignore: { note: 'MegaKliinik helistas. Sa ei vastanud. Nad jätsid kolm häälsõnumit.' },
      cost: 6,
    },
    {
      atMinute: 320,
      caller: 'Tervisekassa',
      text: 'Tere, Tervisekassast helistan. Teie piirkonnas on viimasel ajal ebatavaliselt palju töövõimetuslehti. Palun olge tähelepanelik. See ei ole süüdistus. Veel.',
      options: [{ label: 'Selge, olen tähelepanelik.', reply: 'Suurepärane. Kõnet salvestati kvaliteedi tagamiseks.' }],
      ignore: { note: 'Tervisekassa helistas. Vastamata kõne läks kirja.', effects: { auditRisk: 5 } },
      cost: 5,
    },
  ],
  eveningNote: 'Õde Maie: „Endel Mets oli tõesti hea kirurg. Opereeris mu isa. Siis tuli õnnetus ja valu ning keegi ei suunanud teda kuhugi."',
};

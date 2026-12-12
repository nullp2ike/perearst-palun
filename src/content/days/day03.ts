import { HAIR, SKIN } from '../../art/patient';
import { idCard, megaNote, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D2 } from './day02';

export const RULES_D3 = [
  ...RULES_D2,
  'Enne töövõimetuslehe KINNITAMIST vali diagnoos (vt diagnostikatabel).',
  'Ära usalda patsiendi väidet palaviku kohta — mõõda ise.',
  'Simulandi puhul (kõik näidud normis) → KEELDU.',
];

const p = (l: Look): Look => ({ ...l, pale: false });

const TIIT: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'kiilas', shirt: '#516b8a', pale: true };
const KEVIN: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#c43b3b' };
const ANU: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#4d8b6a' };
const MARTA: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#d9a441', glasses: true };
const VILLEM: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#1d1d2b' };
const ANTS: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#5b6e3a', beard: true, hat: '#3b4a2a', pale: true };

export const day03: DayContent = {
  day: 3,
  date: '2026-12-16',
  weekday: 'Kolmapäev',
  newspaper: {
    masthead: 'PÄEVALEHT PLUSS',
    headline: 'MegaKliinik: „Me ei taha nimistuid. Me tahame ainult patsiente, raha ja nimistuid."',
    sub: 'Ettevõte kinnitab, et tsitaat on kontekstist välja rebitud. Kontekst on samuti nende oma.',
    side: [
      'Gripihooaeg algas varem: „Apteekides on kõike piisavalt," kinnitab MegaApteek.',
      'MegaKliinik Premium tutvustab „Kiirdiagnoosi": 7 minutit, 3 uuringut, 1 arve.',
      'Ministeerium avaldas „lihtsustatud diagnostikatabeli" perearstidele. Tabel mahub ühele lehele, sest muu ei mahtunud eelarvesse.',
      'Lugejakiri: „Minu perearst teab mu nime. Kas see on üldse turvaline?"',
    ],
  },
  memoTitle: 'Sotsiaalministeerium · Lihtsustatud diagnostika',
  memo: [
    'Teie kasutuses on nüüd uurimisvahendid: kraadiklaas, stetoskoop ja spaatel.',
    'Lohistage vahend patsiendile (või klõpsake sellel). Iga uuring võtab aega.',
    'Töövõimetuslehe kinnitamisel valige diagnoos: Külmetus, Gripp või Terve (simulant).',
    'Diagnostikatabel on käsiraamatus.',
  ],
  rules: RULES_D3,
  stamps: ['kinnita', 'keeldu'],
  tools: ['kraadiklaas', 'stetoskoop', 'spaatel'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'kulmetus', 'gripp'],
  budget: false,
  patients: [
    {
      id: 'd3-tiit',
      name: 'Tiit Lill',
      look: TIIT,
      wants: 'töövõimetusleht',
      lines: [{ text: 'Tere… Tunne on nagu rong oleks üle sõitnud. Kaks korda.' }],
      documents: [
        idCard({ name: 'Tiit Lill', sex: 'M', born: '1976-08-08', expires: '14.04.2030', photo: p(TIIT) }),
        sickNote('Tiit Lill', 'Palavik, lihasvalu', 5),
      ],
      digilugu: [{ date: '2024-02-10', text: 'Visiit: põlvevalu' }],
      exam: {
        kraadiklaas: { result: '38,9 °C', fact: 'exam.temp' },
        stetoskoop: { result: 'kopsud puhtad' },
        spaatel: { result: 'kurk kergelt punane' },
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      wrongReason: 'Palavik üle 38 °C ja puhtad kopsud = gripp.',
      onWrong: { listSize: -10 },
      reply: { kinnita: 'Aitäh. Ma lähen ja olen rong.' },
    },
    {
      id: 'd3-kevin',
      name: 'Kevin Raud',
      look: KEVIN,
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Doktor, mul on 39 kraadi palavikku! Ausalt!', fact: 'kevin.palavik', factLabel: 'Patsient: „39 kraadi palavikku"' },
        { text: 'Ja reedel on mul… ee… mitte midagi. Täiesti juhuslikult.' },
      ],
      documents: [
        idCard({ name: 'Kevin Raud', sex: 'M', born: '2002-12-20', expires: '20.12.2031', photo: KEVIN }),
        sickNote('Kevin Raud', 'Kõrge palavik', 3),
      ],
      digilugu: [{ date: '2026-07-04', text: 'Visiit: päikesepõletus (Positivus)' }],
      exam: {
        kraadiklaas: { result: '36,6 °C', fact: 'exam.temp' },
        stetoskoop: { result: 'kopsud puhtad' },
        spaatel: { result: 'kurk normaalne' },
      },
      discrepancies: [
        { facts: ['kevin.palavik', 'exam.temp'], question: 'Kraadiklaas näitab 36,6.', answer: 'Ma… võtsin enne tulekut palavikualandajat? Jah. Just seda. Väga palju.' },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      wrongReason: 'Kõik näidud normis — simulant.',
      onWrong: { auditRisk: 8 },
      onStamp: { keeldu: { flag: 'kevin_keelatud' }, kinnita: { flag: 'kevin_leht' } },
      recurring: true,
      reply: { keeldu: 'Ma pidin minema Riiga kontserdile. Ok.', kinnita: 'Jess! Riia, ma tulen!' },
    },
    {
      id: 'd3-anu',
      name: 'Anu Pärn',
      look: ANU,
      wants: 'töövõimetusleht',
      lines: [{ text: 'Tere. Nohu, kurk kipitab. Ma töötan lasteaias, lapsed köhivad mulle otse näkku.' }],
      documents: [
        idCard({ name: 'Anu Pärn', sex: 'N', born: '1988-03-14', expires: '09.09.2028', photo: ANU }),
        sickNote('Anu Pärn', 'Nohu, kurguvalu', 3),
      ],
      digilugu: [{ date: '2026-10-21', text: 'Töövõimetusleht 3 p: külmetus' }],
      exam: {
        kraadiklaas: { result: '37,4 °C', fact: 'exam.temp' },
        stetoskoop: { result: 'kopsud puhtad' },
        spaatel: { result: 'kurk punane, mandlid paistes' },
      },
      correct: ['kinnita'],
      diagnosis: 'kulmetus',
      wrongReason: 'Palavik alla 38 °C, punane kurk, puhtad kopsud = külmetus.',
      onWrong: { listSize: -10 },
      reply: { kinnita: 'Aitäh! Lapsed saavad nüüd kellelegi teisele näkku köhida.' },
    },
    {
      id: 'd3-marta',
      name: 'Marta Sild',
      look: MARTA,
      wants: 'töövõimetusleht + teine arvamus',
      lines: [
        { text: 'Tere. Ma käisin eile MegaKliiniku Premiumis, sest siia ei saanud aega.' },
        { text: 'Nemad ütlesid, et külmetuse jaoks on vaja MRT-d. Kas see on normaalne? Maksin juba 59 eurot.' },
        { text: 'Leht oleks ka vaja, kolm päeva.' },
      ],
      documents: [
        idCard({ name: 'Marta Sild', sex: 'N', born: '1971-01-29', expires: '30.05.2027', photo: MARTA }),
        sickNote('Marta Sild', 'Külmetus', 3),
        megaNote('Kiirdiagnoos', [
          { label: 'Diagnoos', value: 'Ülemiste hingamisteede viirus' },
          { label: 'Soovitus 1', value: 'MRT pea ja kael (189 €)' },
          { label: 'Soovitus 2', value: 'Vitamiinitilgad MegaApteegist (49 €)' },
          { label: 'Soovitus 3', value: 'Kordusvisiit 3 p pärast (59 €)' },
          { label: 'Arst', value: 'Avatar „Dr. Mega"' },
        ]),
      ],
      digilugu: [{ date: '2026-12-15', text: 'Visiit: MegaKliinik Premium (59 €), saatekiri MRT' }],
      exam: {
        kraadiklaas: { result: '37,2 °C', fact: 'exam.temp' },
        stetoskoop: { result: 'kopsud puhtad' },
        spaatel: { result: 'kurk punane' },
      },
      correct: ['kinnita'],
      diagnosis: 'kulmetus',
      wrongReason: 'Tavaline külmetus — leht oli õigustatud.',
      onWrong: { listSize: -10 },
      onCorrect: { listSize: 5 },
      reply: { kinnita: 'Nii et MRT-d pole vaja? Ma lähen ja räägin oma õele. Ta maksis eelmisel kuul 400.' },
    },
    {
      id: 'd3-villem',
      name: 'Villem Kask',
      look: VILLEM,
      wants: 'töövõimetusleht',
      lines: [
        { text: 'Tere-tere. Olen siinsamas külast. Stress, teate. Läbipõlemine.', fact: 'villem.kulast', factLabel: 'Patsient: „siinsamas külast"' },
        { text: 'Huvitav kabinet. Mitu patsienti teil nimistus on? Ja kui palju te kuus… keskmiselt…?' },
        { text: 'Lihtsalt uudishimu. Mul on külas palju sõpru, kes küsivad.' },
      ],
      documents: [
        idCard({
          name: 'Villem Kask',
          sex: 'M',
          born: '1985-05-05',
          expires: '01.01.2031',
          photo: VILLEM,
          extra: [{ label: 'Elukoht', value: 'Tallinn, Rotermanni kvartal', fact: 'id.elukoht' }],
        }),
        sickNote('Villem Kask', 'Stress', 10),
      ],
      exam: {
        kraadiklaas: { result: '36,7 °C', fact: 'exam.temp' },
        stetoskoop: { result: 'kopsud puhtad, süda rahulik' },
        spaatel: { result: 'kurk normaalne' },
      },
      discrepancies: [
        { facts: ['villem.kulast', 'id.elukoht'], question: 'Teie elukoht on Tallinnas Rotermannis, mitte siin külas.', answer: 'Ah… noh. Ma olen… konsultant. Konsulteerin. Selle ja teise vahel. Ma pean minema.' },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      wrongReason: 'Kõik näidud normis, „stress" ei ole tabelis.',
      onWrong: { auditRisk: 6 },
      onStamp: { keeldu: { flag: 'spioon_nahtud' } },
      reply: { keeldu: '*teeb telefoni märkmeid* Selge. Väga… põhimõtteline. Hea teada.' },
    },
    {
      id: 'd3-ants',
      name: 'Ants Kägu',
      look: ANTS,
      wants: 'töövõimetusleht (1 päev)',
      lines: [
        { text: 'Tere. Väike nohu. Kirjutage üks päev, rohkem pole vaja.' },
        { text: 'Lehmad ootavad. Lehmad ei tea, mis on gripp.' },
      ],
      documents: [
        idCard({ name: 'Ants Kägu', sex: 'M', born: '1952-07-30', expires: '15.06.2027', photo: p(ANTS) }),
        sickNote('Ants Kägu', 'Väike nohu', 1),
      ],
      digilugu: [{ date: '2009-04-01', text: 'Visiit: vikatiga lõikehaav' }],
      exam: {
        kraadiklaas: { result: '39,2 °C', fact: 'exam.temp' },
        stetoskoop: { result: 'kopsud puhtad' },
        spaatel: { result: 'kurk punane' },
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      wrongReason: 'Palavik 39,2 °C — gripp, vajab lehte.',
      onWrong: { listSize: -10, flag: 'ants_haige' },
      onCorrect: { flag: 'ants_ravitud' },
      recurring: true,
      reply: { kinnita: 'Seitse päeva? Noh… naaber lüpsab. Naaber võlgneb mulle niikuinii.' },
    },
  ],
  calls: [
    {
      atMinute: 220,
      caller: 'Kai (kodu)',
      text: 'Lasteaiast helistati — Mia köhib ja tal on palavik. Ma olen Tartus koosolekul, ei saa ära. Kas sa saad ta ära tuua? Ootesaal on täis, ma tean…',
      options: [
        { label: 'Lähen kohe. Maie, pane uks lukku!', reply: 'Aitäh! Ma tean, et see oli raske valik. Mia ootab väravas.', effects: { burnout: -5, listSize: -15, flag: 'mia_toodud' } },
        { label: 'Ma ei saa. Palu oma ema.', reply: '…Hästi. Ema tuleb. Ta ütleb jälle, et perearst ei tunne oma last.', effects: { burnout: 10, flag: 'mia_ema' } },
      ],
      ignore: { note: 'Kai helistas lasteaiast. Sa ei vastanud. Mia ootas väravas kaua.', effects: { burnout: 12, flag: 'mia_unustatud' } },
      cost: 60,
    },
    {
      atMinute: 400,
      caller: 'Kristjan, MegaKliinik AS',
      text: 'Kuulsin, et sul oli täna kiire päev! Meil on ka kiired päevad, aga meil on robotid ja smuuti. Ühtlasi — mu sõber Villem käis sul? Tore tüüp, eks?',
      options: [
        { label: 'Su „sõber" luuras mu kabinetis.', reply: 'Luuras? Haha, ei-ei. Turu-uuring. See on täiesti erinev asi. Täiesti.' },
        { label: 'Mul pole aega.', reply: 'Aeg on raha, doktor! Meil on mõlemat. Head õhtut!' },
      ],
      ignore: { note: 'MegaKliinik helistas jälle. Kahtlane järjepidevus.' },
      cost: 4,
    },
  ],
  resistance: [
    {
      id: 'd3-blogi',
      label: 'Kirjuta anonüümne postitus perearstide foorumisse',
      desc: '„MegaKliinik soovitas külmetusele MRT-d." Teised arstid hakkavad märkama.',
      effects: { allies: 1, burnout: 3 },
    },
  ],
};

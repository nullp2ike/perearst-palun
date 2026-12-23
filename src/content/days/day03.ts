import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, megaNote, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D2 } from './day02';

export const RULES_D3 = [
  ...RULES_D2,
  t('d3.rules.1'),
  t('d3.rules.2'),
  t('d3.rules.3'),
];

const p = (l: Look): Look => ({ ...l, pale: false });

const TIIT: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'kiilas', shirt: '#516b8a', pale: true };
const ANU: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#4d8b6a' };
const MARTA: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#d9a441', glasses: true };
const VILLEM: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#1d1d2b' };

export const day03: DayContent = {
  day: 3,
  date: '2026-12-16',
  weekday: t('d3.weekday'),
  newspaper: {
    masthead: t('d3.newspaper.masthead'),
    headline: t('d3.newspaper.headline'),
    sub: t('d3.newspaper.sub'),
    side: [
      t('d3.newspaper.side.0'),
      t('d3.newspaper.side.1'),
      t('d3.newspaper.side.2'),
      t('d3.newspaper.side.3'),
    ],
  },
  memoTitle: t('d3.memoTitle'),
  memo: [
    t('d3.memo.0'),
    t('d3.memo.1'),
    t('d3.memo.2'),
    t('d3.memo.3'),
  ],
  rules: RULES_D3,
  stamps: ['kinnita', 'keeldu'],
  tools: ['kraadiklaas', 'stetoskoop', 'spaatel'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus'],
  budget: false,
  patients: [
    {
      id: 'd3-tiit',
      name: 'Tiit Lill',
      look: TIIT,
      wants: t('d3.tiit.wants'),
      lines: [{ text: t('d3.tiit.lines.0.text') }],
      documents: [
        idCard({ name: 'Tiit Lill', sex: 'M', born: '1976-08-08', expires: '14.04.2030', photo: p(TIIT) }),
        sickNote('Tiit Lill', t('d3.tiit.documents.1.reason'), 5),
      ],
      digilugu: [{ date: '2024-02-10', text: t('d3.tiit.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d3.tiit.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d3.tiit.exam.stetoskoop.result') },
        spaatel: { result: t('d3.tiit.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d3.tiit.followUps.0.question'), answer: t('d3.tiit.followUps.0.answer'), value: 'abi' },
        { question: t('d3.tiit.followUps.1.question'), answer: t('d3.tiit.followUps.1.answer'), value: 'tühi' },
        { question: t('d3.tiit.followUps.2.question'), answer: t('d3.tiit.followUps.2.answer'), value: 'halb', effects: { burnout: 5 } },
      ],
      wrongReason: t('d3.tiit.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('d3.tiit.reply.kinnita') },
    },
    // Villem enne Kristjani 14:40 kõnet, mis küsib tema visiidi kohta.
    {
      id: 'd3-villem',
      name: 'Villem Kask',
      look: VILLEM,
      wants: t('d3.villem.wants'),
      lines: [
        { text: t('d3.villem.lines.0.text'), fact: 'villem.kulast', factLabel: t('d3.villem.lines.0.factLabel') },
        { text: t('d3.villem.lines.1.text') },
        { text: t('d3.villem.lines.2.text') },
      ],
      documents: [
        idCard({
          name: 'Villem Kask',
          sex: 'M',
          born: '1985-05-05',
          expires: '01.01.2031',
          photo: VILLEM,
          extra: [{ label: t('d3.villem.documents.0.extra.0.label'), value: t('d3.villem.documents.0.extra.0.value'), fact: 'id.elukoht' }],
        }),
        sickNote('Villem Kask', t('d3.villem.documents.1.reason'), 10),
      ],
      exam: {
        kraadiklaas: { result: t('d3.villem.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d3.villem.exam.stetoskoop.result') },
        spaatel: { result: t('d3.villem.exam.spaatel.result') },
      },
      discrepancies: [
        { facts: ['villem.kulast', 'id.elukoht'], question: t('d3.villem.discrepancies.0.question'), answer: t('d3.villem.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d3.villem.followUps.0.question'), answer: t('d3.villem.followUps.0.answer'), value: 'abi' },
        { question: t('d3.villem.followUps.1.question'), answer: t('d3.villem.followUps.1.answer'), value: 'abi' },
        { question: t('d3.villem.followUps.2.question'), answer: t('d3.villem.followUps.2.answer'), value: 'halb', effects: { auditRisk: 5 } },
      ],
      wrongReason: t('d3.villem.wrongReason'),
      onWrong: { auditRisk: 6 },
      onStamp: { keeldu: { flag: 'spioon_nahtud' } },
      reply: { keeldu: t('d3.villem.reply.keeldu') },
    },
    {
      id: 'd3-anu',
      name: 'Anu Pärn',
      look: ANU,
      wants: t('d3.anu.wants'),
      lines: [{ text: t('d3.anu.lines.0.text') }],
      documents: [
        idCard({ name: 'Anu Pärn', sex: 'N', born: '1988-03-14', expires: '09.09.2028', photo: ANU }),
        sickNote('Anu Pärn', t('d3.anu.documents.1.reason'), 3),
      ],
      digilugu: [{ date: '2026-10-21', text: t('d3.anu.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d3.anu.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d3.anu.exam.stetoskoop.result') },
        spaatel: { result: t('d3.anu.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d3.anu.followUps.0.question'), answer: t('d3.anu.followUps.0.answer'), value: 'tühi' },
        { question: t('d3.anu.followUps.1.question'), answer: t('d3.anu.followUps.1.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('d3.anu.followUps.2.question'), answer: t('d3.anu.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d3.anu.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('d3.anu.reply.kinnita') },
    },
    {
      id: 'd3-marta',
      name: 'Marta Sild',
      look: MARTA,
      wants: t('d3.marta.wants'),
      lines: [
        { text: t('d3.marta.lines.0.text') },
        { text: t('d3.marta.lines.1.text') },
        { text: t('d3.marta.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Marta Sild', sex: 'N', born: '1971-01-29', expires: '30.05.2027', photo: MARTA }),
        sickNote('Marta Sild', t('d3.marta.documents.1.reason'), 3),
        megaNote(t('d3.marta.documents.2.title'), [
          { label: t('d3.marta.documents.2.extra.0.label'), value: t('d3.marta.documents.2.extra.0.value') },
          { label: t('d3.marta.documents.2.extra.1.label'), value: t('d3.marta.documents.2.extra.1.value') },
          { label: t('d3.marta.documents.2.extra.2.label'), value: t('d3.marta.documents.2.extra.2.value') },
          { label: t('d3.marta.documents.2.extra.3.label'), value: t('d3.marta.documents.2.extra.3.value') },
          { label: t('d3.marta.documents.2.extra.4.label'), value: t('d3.marta.documents.2.extra.4.value') },
        ], 'mrt'),
      ],
      digilugu: [{ date: '2026-12-15', text: t('d3.marta.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d3.marta.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d3.marta.exam.stetoskoop.result') },
        spaatel: { result: t('d3.marta.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d3.marta.followUps.0.question'), answer: t('d3.marta.followUps.0.answer'), value: 'halb', effects: { burnout: 3 } },
        { question: t('d3.marta.followUps.1.question'), answer: t('d3.marta.followUps.1.answer'), value: 'abi' },
        { question: t('d3.marta.followUps.2.question'), answer: t('d3.marta.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d3.marta.wrongReason'),
      onWrong: { listSize: -10 },
      onCorrect: { listSize: 5 },
      // Õhtune blogipostitus räägib Marta MRT-soovitusest: see on pakkumisel ainult siis, kui Marta käis vastuvõtul.
      onStamp: { kinnita: { flag: 'marta_nahtud' }, keeldu: { flag: 'marta_nahtud' }, saatekiri: { flag: 'marta_nahtud' }, kiirabi: { flag: 'marta_nahtud' } },
      reply: { kinnita: t('d3.marta.reply.kinnita') },
    },
    ],
  calls: [
    {
      atMinute: 220,
      caller: t('d3.calls.0.caller'),
      topic: t('d3.calls.0.topic'),
      text: t('d3.calls.0.text'),
      options: [
        // Lahkud kohe: ägedad ootajad jäävad abita (rikkumine), ülejäänud saavad uue aja.
        { label: t('d3.calls.0.options.0.label'), reply: t('d3.calls.0.options.0.reply'), effects: { burnout: -5, childSick: true, bond: 8, flag: 'mia_toodud' }, endsDay: true },
        { label: t('d3.calls.0.options.1.label'), reply: t('d3.calls.0.options.1.reply'), effects: { burnout: 10, childSick: true, bond: -2, flag: 'mia_ema' } },
      ],
      ignore: { note: t('d3.calls.0.ignore.note'), effects: { burnout: 12, childSick: true, bond: -12, flag: 'mia_unustatud' } },
      cost: 6, // „Lähen kohe" lõpetab niikuinii päeva; „Ma ei saa" on lühike kõne
    },
    {
      atMinute: 400,
      caller: t('d3.calls.1.caller'),
      topic: t('d3.calls.1.topic'),
      text: t('d3.calls.1.text'),
      options: [
        { label: t('d3.calls.1.options.0.label'), reply: t('d3.calls.1.options.0.reply') },
        { label: t('d3.calls.1.options.1.label'), reply: t('d3.calls.1.options.1.reply') },
      ],
      ignore: { note: t('d3.calls.1.ignore.note') },
      cost: 4,
    },
  ],
  resistance: [
    {
      id: 'd3-blogi',
      hours: 1,
      label: t('d3.resistance.blogi.label'),
      desc: t('d3.resistance.blogi.desc'),
      effects: { allies: 1, burnout: 3, flag: 'blogi' },
      ifFlag: 'marta_nahtud',
    },
  ],
  eveningNote: t('d3.eveningNote'),
};

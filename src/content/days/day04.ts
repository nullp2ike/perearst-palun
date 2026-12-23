import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, megaNote, referralRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D3 } from './day03';

export const RULES_D4 = [
  ...RULES_D3,
  t('d4.rules.1'),
  t('d4.rules.2'),
  t('d4.rules.3'),
  t('d4.rules.4'),
  t('d4.rules.5'),
];

const REIN: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#7d8c99', pale: true };
const KRISTEL: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#e0218a', glasses: true };
const GERT: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.must, hairStyle: 'salk', shirt: '#2e2e2e', beard: true };
const VELLO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#5a4a3a', beard: true };
const PIRET: Look = { sex: 'N', age: 'noor', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'nutt', shirt: '#6aa36f' };

export const day04: DayContent = {
  day: 4,
  date: '2026-12-17',
  weekday: t('d4.weekday'),
  newspaper: {
    masthead: t('d4.newspaper.masthead'),
    headline: t('d4.newspaper.headline'),
    sub: t('d4.newspaper.sub'),
    side: [
      t('d4.newspaper.side.0'),
      t('d4.newspaper.side.1'),
      t('d4.newspaper.side.2'),
      t('d4.newspaper.side.3'),
    ],
  },
  memoTitle: t('d4.memoTitle'),
  memo: [
    t('d4.memo.0'),
    t('d4.memo.1'),
    t('d4.memo.2'),
    t('d4.memo.3'),
    t('d4.memo.4'),
    t('d4.memo.5'),
  ],
  rules: RULES_D4,
  stamps: ['kinnita', 'keeldu', 'saatekiri'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd4-rein',
      name: 'Rein Allik',
      look: REIN,
      wants: t('d4.rein.wants'),
      lines: [
        { text: t('d4.rein.lines.0.text') },
        { text: t('d4.rein.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rein Allik', sex: 'M', born: '1969-10-02', expires: '18.03.2029', photo: { ...REIN, pale: false } }),
        sickNote('Rein Allik', t('d4.rein.documents.1.reason'), 5),
      ],
      digilugu: [{ date: '2023-01-12', text: t('d4.rein.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d4.rein.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d4.rein.exam.stetoskoop.result'), fact: 'exam.kops' },
        vererohk: { result: t('d4.rein.exam.vererohk.result') },
        spaatel: { result: t('d4.rein.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d4.rein.followUps.0.question'), answer: t('d4.rein.followUps.0.answer'), value: 'tühi' },
        { question: t('d4.rein.followUps.1.question'), answer: t('d4.rein.followUps.1.answer'), value: 'abi' },
        { question: t('d4.rein.followUps.2.question'), answer: t('d4.rein.followUps.2.answer'), value: 'halb', effects: { burnout: 4 } },
      ],
      wrongReason: t('d4.rein.wrongReason'),
      onWrong: { listSize: -15, burnout: 5 },
      reply: { saatekiri: t('d4.rein.reply.saatekiri'), kinnita: t('d4.rein.reply.kinnita') },
    },
    {
      id: 'd4-kristel',
      name: 'Kristel Mõttus',
      referral: 'uuring', // MRT on uuring, mitte eriarsti visiit
      look: KRISTEL,
      wants: t('d4.kristel.wants'),
      lines: [
        { text: t('d4.kristel.lines.0.text') },
        { text: t('d4.kristel.lines.1.text') },
        { text: t('d4.kristel.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Kristel Mõttus', sex: 'N', born: '1980-06-06', expires: '11.11.2030', photo: KRISTEL }),
        referralRequest('Kristel Mõttus', t('d4.kristel.documents.1.to'), t('d4.kristel.documents.1.reason')),
        megaNote(t('d4.kristel.documents.2.title'), [
          { label: t('d4.kristel.documents.2.extra.0.label'), value: t('d4.kristel.documents.2.extra.0.value') },
          { label: t('d4.kristel.documents.2.extra.1.label'), value: t('d4.kristel.documents.2.extra.1.value') },
          { label: t('d4.kristel.documents.2.extra.2.label'), value: t('d4.kristel.documents.2.extra.2.value') },
          { label: t('d4.kristel.documents.2.extra.3.label'), value: t('d4.kristel.documents.2.extra.3.value') },
        ], 'ennetus'),
      ],
      digilugu: [{ date: '2026-11-30', text: t('d4.kristel.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d4.kristel.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d4.kristel.exam.stetoskoop.result') },
        vererohk: { result: t('d4.kristel.exam.vererohk.result') },
        spaatel: { result: t('d4.kristel.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d4.kristel.followUps.0.question'), answer: t('d4.kristel.followUps.0.answer'), value: 'abi' },
        { question: t('d4.kristel.followUps.1.question'), answer: t('d4.kristel.followUps.1.answer'), value: 'abi' },
        { question: t('d4.kristel.followUps.2.question'), answer: t('d4.kristel.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d4.kristel.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d4.kristel.reply.keeldu') },
    },
    {
      // Kindlustuseta: saatekiri oleks meditsiiniliselt põhjendatud, aga Tervisekassa seda ei maksa.
      id: 'd4-vello',
      name: 'Vello Kurg',
      look: VELLO,
      wants: t('d4.vello.wants'),
      lines: [
        { text: t('d4.vello.lines.0.text') },
        { text: t('d4.vello.lines.1.text'), fact: 'vello.kindlustus', factLabel: t('d4.vello.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Vello Kurg', sex: 'M', born: '1968-05-21', expires: '09.08.2031', photo: VELLO }),
        referralRequest('Vello Kurg', t('d4.vello.documents.1.to'), t('d4.vello.documents.1.reason')),
      ],
      uninsuredSince: '2026-10-01',
      digilugu: [{ date: '2026-03-04', text: t('d4.vello.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d4.vello.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d4.vello.exam.stetoskoop.result') },
        vererohk: { result: t('d4.vello.exam.vererohk.result') },
        spaatel: { result: t('d4.vello.exam.spaatel.result') },
      },
      discrepancies: [
        { facts: ['vello.kindlustus', 'kindlustus'], question: t('d4.vello.discrepancies.0.question'), answer: t('d4.vello.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d4.vello.followUps.0.question'), answer: t('d4.vello.followUps.0.answer'), value: 'abi' },
        { question: t('d4.vello.followUps.1.question'), answer: t('d4.vello.followUps.1.answer'), value: 'tühi' },
        { question: t('d4.vello.followUps.2.question'), answer: t('d4.vello.followUps.2.answer'), value: 'halb', effects: { burnout: 3 } },
      ],
      wrongReason: t('d4.vello.wrongReason'),
      onWrong: { auditRisk: 5 },
      reply: { keeldu: t('d4.vello.reply.keeldu'), saatekiri: t('d4.vello.reply.saatekiri') },
    },
    {
      id: 'd4-gert',
      name: 'Gert Laan',
      look: GERT,
      wants: t('d4.gert.wants'),
      lines: [
        { text: t('d4.gert.lines.0.text') },
        { text: t('d4.gert.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Gert Laan', sex: 'M', born: '1999-09-09', expires: '09.09.2029', photo: GERT }),
        referralRequest('Gert Laan', t('d4.gert.documents.1.to'), t('d4.gert.documents.1.reason')),
      ],
      digilugu: [{ date: '2026-08-14', text: t('d4.gert.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d4.gert.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d4.gert.exam.stetoskoop.result') },
        vererohk: { result: t('d4.gert.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d4.gert.followUps.0.question'), answer: t('d4.gert.followUps.0.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('d4.gert.followUps.1.question'), answer: t('d4.gert.followUps.1.answer'), value: 'tühi' },
        { question: t('d4.gert.followUps.2.question'), answer: t('d4.gert.followUps.2.answer'), value: 'halb', effects: { burnout: 3 } },
      ],
      wrongReason: t('d4.gert.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d4.gert.reply.keeldu') },
    },
    {
      id: 'd4-piret',
      name: 'Piret Kangur',
      look: PIRET,
      wants: t('d4.piret.wants'),
      lines: [{ text: t('d4.piret.lines.0.text') }],
      documents: [
        idCard({ name: 'Piret Kangur', sex: 'N', born: '1993-01-17', expires: '27.07.2031', photo: PIRET }),
        sickNote('Piret Kangur', t('d4.piret.documents.1.reason'), 3),
      ],
      digilugu: [],
      exam: {
        kraadiklaas: { result: t('d4.piret.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d4.piret.exam.stetoskoop.result') },
        vererohk: { result: t('d4.piret.exam.vererohk.result') },
        spaatel: { result: t('d4.piret.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d4.piret.followUps.0.question'), answer: t('d4.piret.followUps.0.answer'), value: 'tühi' },
        { question: t('d4.piret.followUps.1.question'), answer: t('d4.piret.followUps.1.answer'), value: 'abi' },
        { question: t('d4.piret.followUps.2.question'), answer: t('d4.piret.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('d4.piret.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('d4.piret.reply.kinnita') },
    },
  ],
  calls: [
    {
      atMinute: 90,
      caller: t('d4.calls.1.caller'),
      topic: t('d4.calls.1.topic'),
      text: t('d4.calls.1.text'),
      options: [
        { label: t('d4.calls.1.options.0.label'), reply: t('d4.calls.1.options.0.reply') },
        // Päris süsteemis lisaraha küsida ei saa: fondi ületamisel maksab praksis osa ise.
        { label: t('d4.calls.1.options.1.label'), reply: t('d4.calls.1.options.1.reply') },
      ],
      ignore: { note: t('d4.calls.1.ignore.note'), effects: { auditRisk: 5 } },
      cost: 4,
    },
    {
      // Esimene päev, mil Maie külmetused ise vastu võtab: mida pereõde oskab.
      atMinute: 200,
      caller: t('d4.calls.0.caller'),
      topic: t('d4.calls.0.topic'),
      text: t('d4.calls.0.text'),
      options: [
        { label: t('d4.calls.0.options.0.label'), reply: t('d4.calls.0.options.0.reply'), effects: { trust: 3 } },
        { label: t('d4.calls.0.options.1.label'), reply: t('d4.calls.0.options.1.reply'), effects: { burnout: 3, trust: -2 } },
        { label: t('d4.calls.0.options.2.label'), reply: t('d4.calls.0.options.2.reply'), effects: { listSize: -3 } },
      ],
      ignore: { note: t('d4.calls.0.ignore.note') },
      cost: 4,
    },
    {
      atMinute: 300,
      caller: t('d4.calls.2.caller'),
      topic: t('d4.calls.2.topic'),
      text: t('d4.calls.2.text'),
      options: [
        { label: t('d4.calls.2.options.0.label'), reply: t('d4.calls.2.options.0.reply'), promise: 'juhatus' },
        { label: t('d4.calls.2.options.1.label'), reply: t('d4.calls.2.options.1.reply') },
      ],
      ignore: { note: t('d4.calls.2.ignore.note') },
      cost: 4,
    },
  ],
  resistance: [
    {
      id: 'd4-kuusk',
      hours: 1,
      label: t('d4.resistance.kuusk.label'),
      desc: t('d4.resistance.kuusk.desc'),
      effects: { evidence: 1, burnout: 4, flag: 'kuusk_raakis' },
    },
    {
      id: 'd4-selts',
      hours: 1,
      label: t('d4.resistance.selts.label'),
      desc: t('d4.resistance.selts.desc'),
      cost: 15,
      effects: { allies: 1, flag: 'selts_liige' },
    },
  ],
  eveningNote: t('d4.eveningNote'),
};

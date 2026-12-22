import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, rxRenewal, sickNote } from '../helpers';
import type { DayContent } from '../types';
import { RULES_D1 } from './day01';

export const RULES_D2 = [
  ...RULES_D1,
  t('d2.rules.1'),
  t('d2.rules.2'),
  t('d2.rules.3'),
  t('d2.rules.4'),
  t('d2.rules.5'),
];

export const day02: DayContent = {
  day: 2,
  date: '2026-12-15',
  weekday: t('d2.weekday'),
  newspaper: {
    masthead: t('d2.newspaper.masthead'),
    headline: t('d2.newspaper.headline'),
    sub: t('d2.newspaper.sub'),
    side: [
      t('d2.newspaper.side.0'),
      t('d2.newspaper.side.1'),
      t('d2.newspaper.side.2'),
      t('d2.newspaper.side.3'),
    ],
  },
  memoTitle: t('d2.memoTitle'),
  memo: [
    t('d2.memo.0'),
    t('d2.memo.1'),
    t('d2.memo.2'),
    t('d2.memo.3'),
    t('d2.memo.4'),
    t('d2.memo.5'),
  ],
  rules: RULES_D2,
  stamps: ['kinnita', 'keeldu'],
  tools: [],
  digilugu: true,
  diagnosis: false,
  budget: false,
  patients: [
    {
      id: 'd2-marko',
      name: 'Marko Kuusik',
      look: { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#2b7a78', pale: true },
      wants: t('d2.marko.wants'),
      lines: [
        { text: t('d2.marko.lines.0.text'), fact: 'marko.heli', factLabel: t('d2.marko.lines.0.factLabel') },
        { text: t('d2.marko.lines.1.text'), fact: 'marko.klapid' },
      ],
      documents: [
        idCard({
          name: 'Marko Kuusik',
          sex: 'M',
          born: '1995-06-14',
          expires: '22.09.2030',
          photo: { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#2b7a78' },
        }),
        sickNote('Marko Kuusik', t('d2.marko.documents.1.reason'), 2),
      ],
      digilugu: [{ date: '2025-11-02', text: t('d2.marko.digilugu.0.text') }],
      discrepancies: [
        { facts: ['marko.heli', 'marko.klapid'], question: t('d2.marko.discrepancies.0.question'), answer: t('d2.marko.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d2.marko.followUps.0.question'), answer: t('d2.marko.followUps.0.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('d2.marko.followUps.1.question'), answer: t('d2.marko.followUps.1.answer'), value: 'abi' },
        { question: t('d2.marko.followUps.2.question'), answer: t('d2.marko.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d2.marko.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('d2.marko.reply.keeldu') },
    },
    {
      id: 'd2-karl',
      name: 'Karl Org',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#8a6b3d', beard: true },
      wants: t('d2.karl.wants'),
      lines: [
        { text: t('d2.karl.lines.0.text'), fact: 'karl.kunagi', factLabel: t('d2.karl.lines.0.factLabel') },
        { text: t('d2.karl.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Karl Org', sex: 'M', born: '1979-11-27', expires: '08.07.2028', photo: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#8a6b3d', beard: true } }),
        sickNote('Karl Org', t('d2.karl.documents.1.reason'), 5),
      ],
      digilugu: [
        { date: '2026-12-08', text: t('d2.karl.digilugu.0.text'), fact: 'dl.leht2' },
        { date: '2026-12-01', text: t('d2.karl.digilugu.1.text'), fact: 'dl.leht1' },
      ],
      discrepancies: [
        { facts: ['karl.kunagi', 'dl.leht2'], question: t('d2.karl.discrepancies.0.question'), answer: t('d2.karl.discrepancies.0.answer') },
        { facts: ['karl.kunagi', 'dl.leht1'], question: t('d2.karl.discrepancies.1.question'), answer: t('d2.karl.discrepancies.1.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d2.karl.followUps.0.question'), answer: t('d2.karl.followUps.0.answer'), value: 'tühi' },
        { question: t('d2.karl.followUps.1.question'), answer: t('d2.karl.followUps.1.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('d2.karl.followUps.2.question'), answer: t('d2.karl.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d2.karl.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d2.karl.reply.keeldu') },
    },
    {
      id: 'd2-liisa',
      name: 'Liisa Vaher',
      look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#f08ab0' },
      wants: t('d2.liisa.wants'),
      lines: [
        { text: t('d2.liisa.lines.0.text') },
        { text: t('d2.liisa.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Liisa Vaher', sex: 'N', born: '1997-08-19', expires: '17.02.2032', photo: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#f08ab0' } }),
        rxRenewal('Liisa Vaher', t('d2.liisa.documents.1.drug')),
      ],
      digilugu: [{ date: '2026-06-20', text: t('d2.liisa.digilugu.0.text') }],
      correct: ['keeldu'],
      followUps: [
        { question: t('d2.liisa.followUps.0.question'), answer: t('d2.liisa.followUps.0.answer'), value: 'abi' },
        { question: t('d2.liisa.followUps.1.question'), answer: t('d2.liisa.followUps.1.answer'), value: 'abi' },
        { question: t('d2.liisa.followUps.2.question'), answer: t('d2.liisa.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d2.liisa.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d2.liisa.reply.keeldu') },
    },
    {
      id: 'd2-sander',
      name: 'Sander Kõiv',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#4a6fa5', glasses: true, pale: true },
      wants: t('d2.sander.wants'),
      lines: [{ text: t('d2.sander.lines.0.text') }],
      documents: [
        idCard({ name: 'Sander Kõiv', sex: 'M', born: '1983-02-05', expires: '29.11.2029', photo: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#4a6fa5', glasses: true } }),
        sickNote('Sander Kõiv', t('d2.sander.documents.1.reason'), 5),
      ],
      digilugu: [{ date: '2025-01-15', text: t('d2.sander.digilugu.0.text') }],
      correct: ['kinnita'],
      followUps: [
        { question: t('d2.sander.followUps.0.question'), answer: t('d2.sander.followUps.0.answer'), value: 'abi' },
        { question: t('d2.sander.followUps.1.question'), answer: t('d2.sander.followUps.1.answer'), value: 'halb', effects: { burnout: 4 } },
        { question: t('d2.sander.followUps.2.question'), answer: t('d2.sander.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d2.sander.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('d2.sander.reply.kinnita') },
    },
  ],
  calls: [
    {
      atMinute: 140,
      caller: t('d2.calls.0.caller'),
      topic: t('d2.calls.0.topic'),
      text: t('d2.calls.0.text'),
      options: [
        { label: t('d2.calls.0.options.0.label'), reply: t('d2.calls.0.options.0.reply') },
        { label: t('d2.calls.0.options.1.label'), reply: t('d2.calls.0.options.1.reply'), effects: { flag: 'mega_info' } },
      ],
      ignore: { note: t('d2.calls.0.ignore.note') },
      cost: 6,
    },
    {
      atMinute: 320,
      caller: t('d2.calls.1.caller'),
      topic: t('d2.calls.1.topic'),
      text: t('d2.calls.1.text'),
      options: [{ label: t('d2.calls.1.options.0.label'), reply: t('d2.calls.1.options.0.reply'), promise: 'tk_lehed' }],
      ignore: { note: t('d2.calls.1.ignore.note'), effects: { auditRisk: 5 } },
      cost: 5,
    },
  ],
  eveningNote: t('d2.eveningNote'),
};

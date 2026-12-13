import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, rxRenewal, sickNote, startField } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D1 } from './day01';

export const RULES_D2 = [
  ...RULES_D1,
  t('d2.rules.1'),
  t('d2.rules.2'),
  t('d2.rules.3'),
  t('d2.rules.4'),
  t('d2.rules.5'),
];

export const HILDA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#4c7a8c', hat: '#a33b3b' };
const HILDA_PHOTO: Look = { ...HILDA, hat: undefined };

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
      wants: t('d2.hilda.wants'),
      recurring: true,
      lines: [
        { text: t('d2.hilda.lines.0.text') },
        { text: t('d2.hilda.lines.1.text') },
        { text: t('d2.hilda.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: HILDA_PHOTO }),
        rxRenewal('Hilda Tamm', t('d2.hilda.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-09-03', text: t('d2.hilda.digilugu.0.text'), fact: 'dl.enalapriil' },
        { date: '2026-03-11', text: t('d2.hilda.digilugu.1.text') },
      ],
      correct: ['kinnita'],
      wrongReason: t('d2.hilda.wrongReason'),
      onWrong: { listSize: -20, flag: 'hilda_solvatud' },
      reply: { kinnita: t('d2.hilda.reply.kinnita'), keeldu: t('d2.hilda.reply.keeldu') },
    },
    {
      id: 'd2-endel',
      name: 'Endel Mets',
      look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true, pale: true },
      wants: t('d2.endel.wants'),
      lines: [
        { text: t('d2.endel.lines.0.text') },
        { text: t('d2.endel.lines.1.text'), fact: 'endel.oktoober', factLabel: t('d2.endel.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Endel Mets', sex: 'M', born: '1953-01-20', expires: '12.12.2027', photo: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', beard: true } }),
        rxRenewal('Endel Mets', t('d2.endel.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-12-09', text: t('d2.endel.digilugu.0.text'), fact: 'dl.tramadool' },
        { date: '2026-11-18', text: t('d2.endel.digilugu.1.text') },
        { date: '2026-10-02', text: t('d2.endel.digilugu.2.text') },
      ],
      discrepancies: [
        { facts: ['endel.oktoober', 'dl.tramadool'], question: t('d2.endel.discrepancies.0.question'), answer: t('d2.endel.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      wrongReason: t('d2.endel.wrongReason'),
      onWrong: { auditRisk: 20 },
      onStamp: { keeldu: { burnout: 4, flag: 'endel_keelatud' }, kinnita: { flag: 'endel_retsept' } },
      recurring: true,
      reply: {
        keeldu: t('d2.endel.reply.keeldu'),
        kinnita: t('d2.endel.reply.kinnita'),
      },
    },
    {
      id: 'd2-marko',
      name: 'Marko Kuusik',
      look: { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#2b7a78' },
      wants: t('d2.marko.wants'),
      lines: [{ text: t('d2.marko.lines.0.text') }],
      documents: [
        idCard({
          name: 'Marko Kuusik',
          sex: 'M',
          born: '1995-06-14',
          codeSex: 'N',
          expires: '22.09.2030',
          photo: { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#2b7a78' },
        }),
        sickNote('Marko Kuusik', t('d2.marko.documents.1.reason'), 2),
      ],
      digilugu: [{ date: '2025-11-02', text: t('d2.marko.digilugu.0.text') }],
      discrepancies: [
        { facts: ['id.kood', 'patient.look'], question: t('d2.marko.discrepancies.0.question'), answer: t('d2.marko.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      wrongReason: t('d2.marko.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('d2.marko.reply.keeldu') },
    },
    {
      id: 'd2-oliver',
      name: 'Oliver Raudsepp',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' },
      wants: t('d2.oliver.wants'),
      lines: [
        { text: t('d2.oliver.lines.0.text'), fact: 'oliver.vanus', factLabel: t('d2.oliver.lines.0.factLabel') },
        { text: t('d2.oliver.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Oliver Raudsepp', sex: 'M', born: '2010-04-03', expires: '03.04.2030', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#5a3f8a' } }),
        sickNote('Oliver Raudsepp', t('d2.oliver.documents.1.reason'), 1),
      ],
      digilugu: [{ date: '2026-09-01', text: t('d2.oliver.digilugu.0.text') }],
      discrepancies: [
        { facts: ['oliver.vanus', 'id.kood'], question: t('d2.oliver.discrepancies.0.question'), answer: t('d2.oliver.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      wrongReason: t('d2.oliver.wrongReason'),
      onWrong: { auditRisk: 6 },
      onStamp: { kinnita: { flag: 'oliver_leht' }, keeldu: { flag: 'oliver_keelatud' } },
      reply: { keeldu: t('d2.oliver.reply.keeldu') },
    },
    {
      id: 'd2-karl',
      name: 'Karl Org',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#8a6b3d', beard: true },
      wants: t('d2.karl.wants'),
      lines: [
        { text: t('d2.karl.lines.0.text'), fact: 'karl.kunagi', factLabel: t('d2.karl.lines.0.factLabel') },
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
      wrongReason: t('d2.liisa.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d2.liisa.reply.keeldu') },
    },
    {
      id: 'd2-rene',
      name: 'Rene Sepp',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#2e8b9a' },
      wants: t('d2.rene.wants'),
      lines: [
        { text: t('d2.rene.lines.0.text') },
        { text: t('d2.rene.lines.1.text'), fact: 'rene.terve', factLabel: t('d2.rene.lines.1.factLabel') },
        { text: t('d2.rene.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Rene Sepp', sex: 'M', born: '1990-05-21', expires: '18.08.2030', photo: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#2e8b9a' } }),
        sickNote('Rene Sepp', t('d2.rene.documents.1.reason'), 3, [startField('07.12.2026')]),
      ],
      digilugu: [{ date: '2026-03-02', text: t('d2.rene.digilugu.0.text') }],
      discrepancies: [
        {
          facts: ['avaldus.alates', 'kuupaev'],
          question: t('d2.rene.discrepancies.0.question'),
          answer: t('d2.rene.discrepancies.0.answer'),
          onFound: { flag: 'rene_tenerife' },
        },
      ],
      correct: ['keeldu'],
      wrongReason: t('d2.rene.wrongReason'),
      onWrong: { auditRisk: 10 },
      onStamp: { kinnita: { flag: 'rene_tagantjarele' }, keeldu: { flag: 'rene_keelatud' } },
      reply: {
        keeldu: t('d2.rene.reply.keeldu'),
        kinnita: t('d2.rene.reply.kinnita'),
      },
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
      wrongReason: t('d2.sander.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('d2.sander.reply.kinnita') },
    },
  ],
  calls: [
    {
      atMinute: 140,
      caller: t('d2.calls.0.caller'),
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
      text: t('d2.calls.1.text'),
      options: [{ label: t('d2.calls.1.options.0.label'), reply: t('d2.calls.1.options.0.reply') }],
      ignore: { note: t('d2.calls.1.ignore.note'), effects: { auditRisk: 5 } },
      cost: 5,
    },
  ],
  eveningNote: t('d2.eveningNote'),
};

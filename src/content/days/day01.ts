import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, sickNote } from '../helpers';
import type { DayContent } from '../types';

export const RULES_D1 = [
  t('d1.rules.0'),
  t('d1.rules.1'),
  t('d1.rules.2'),
  t('d1.rules.3'),
];

export const day01: DayContent = {
  day: 1,
  date: '2026-12-14',
  weekday: t('d1.weekday'),
  newspaper: {
    masthead: t('d1.newspaper.masthead'),
    headline: t('d1.newspaper.headline'),
    sub: t('d1.newspaper.sub'),
    side: [
      t('d1.newspaper.side.0'),
      t('d1.newspaper.side.1'),
      t('d1.newspaper.side.2'),
      t('d1.newspaper.side.3'),
    ],
  },
  memoTitle: t('d1.memoTitle'),
  memo: [
    t('d1.memo.0'),
    t('d1.memo.1'),
    t('d1.memo.2'),
    t('d1.memo.3'),
    t('d1.memo.4'),
    t('d1.memo.5'),
  ],
  rules: RULES_D1,
  stamps: ['kinnita', 'keeldu'],
  tools: [],
  digilugu: false,
  diagnosis: false,
  budget: false,
  patients: [
    {
      id: 'd1-malle',
      name: 'Malle Kask',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#7b5ea7' },
      wants: t('d1.malle.wants'),
      lines: [
        { text: t('d1.malle.lines.0.text') },
        { text: t('d1.malle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Malle Kask', sex: 'N', born: '1974-05-02', expires: '11.08.2029', photo: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#7b5ea7' } }),
        sickNote('Malle Kask', t('d1.malle.documents.1.reason'), 3),
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('d1.malle.followUps.0.question'), answer: t('d1.malle.followUps.0.answer'), value: 'abi' },
        { question: t('d1.malle.followUps.1.question'), answer: t('d1.malle.followUps.1.answer'), value: 'tühi' },
        { question: t('d1.malle.followUps.2.question'), answer: t('d1.malle.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('d1.malle.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('d1.malle.reply.kinnita'), keeldu: t('d1.malle.reply.keeldu') },
    },
    {
      id: 'd1-toomas',
      name: 'Toomas Saar',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#3d6b4f', beard: true },
      wants: t('d1.toomas.wants'),
      lines: [{ text: t('d1.toomas.lines.0.text') }],
      documents: [
        idCard({ name: 'Toomas Saar', sex: 'M', born: '1981-09-17', expires: '02.11.2030', photo: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#3d6b4f', beard: true } }),
        sickNote('Toomas Saar', t('d1.toomas.documents.1.reason'), 2),
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('d1.toomas.followUps.0.question'), answer: t('d1.toomas.followUps.0.answer'), value: 'abi' },
        { question: t('d1.toomas.followUps.1.question'), answer: t('d1.toomas.followUps.1.answer'), value: 'tühi' },
        { question: t('d1.toomas.followUps.2.question'), answer: t('d1.toomas.followUps.2.answer'), value: 'halb', effects: { burnout: 3 } },
      ],
      wrongReason: t('d1.toomas.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('d1.toomas.reply.kinnita'), keeldu: t('d1.toomas.reply.keeldu') },
    },
    {
      id: 'd1-rasmus',
      name: 'Rasmus Ilves',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#222222' },
      wants: t('d1.rasmus.wants'),
      lines: [
        { text: t('d1.rasmus.lines.0.text') },
        { text: t('d1.rasmus.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rasmus Ilves', sex: 'M', born: '2001-02-11', expires: '30.06.2030', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#222222' } }),
        sickNote('Rasmus Ilves', t('d1.rasmus.documents.1.reason'), 7),
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d1.rasmus.followUps.0.question'), answer: t('d1.rasmus.followUps.0.answer'), value: 'abi' },
        { question: t('d1.rasmus.followUps.1.question'), answer: t('d1.rasmus.followUps.1.answer'), value: 'abi' },
        { question: t('d1.rasmus.followUps.2.question'), answer: t('d1.rasmus.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d1.rasmus.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d1.rasmus.reply.keeldu'), kinnita: t('d1.rasmus.reply.kinnita') },
    },
    {
      id: 'd1-kadri',
      name: 'Kadri Lepp',
      look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#4f8fc0' },
      wants: t('d1.kadri.wants'),
      lines: [{ text: t('d1.kadri.lines.0.text') }],
      documents: [
        idCard({ name: 'Triinu Lepp', sex: 'N', born: '1996-07-14', expires: '05.05.2031', photo: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#4f8fc0', glasses: true } }),
        sickNote('Kadri Lepp', t('d1.kadri.documents.1.reason'), 3),
      ],
      discrepancies: [
        { facts: ['id.nimi', 'avaldus.nimi'], question: t('d1.kadri.discrepancies.0.question'), answer: t('d1.kadri.discrepancies.0.answer') },
        { facts: ['patient.look', 'id.foto'], question: t('d1.kadri.discrepancies.1.question'), answer: t('d1.kadri.discrepancies.1.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d1.kadri.followUps.0.question'), answer: t('d1.kadri.followUps.0.answer'), value: 'abi' },
        { question: t('d1.kadri.followUps.1.question'), answer: t('d1.kadri.followUps.1.answer'), value: 'tühi' },
        { question: t('d1.kadri.followUps.2.question'), answer: t('d1.kadri.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('d1.kadri.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d1.kadri.reply.keeldu') },
    },
    {
      id: 'd1-peeter',
      name: 'Peeter Mänd',
      look: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#6b6b6b', glasses: true },
      wants: t('d1.peeter.wants'),
      lines: [
        { text: t('d1.peeter.lines.0.text') },
        { text: t('d1.peeter.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Peeter Mänd', sex: 'M', born: '1958-03-30', expires: '19.10.2027', photo: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#6b6b6b', glasses: true } }),
        sickNote('Aino Mänd', t('d1.peeter.documents.1.reason'), 5),
      ],
      discrepancies: [
        { facts: ['id.nimi', 'avaldus.nimi'], question: t('d1.peeter.discrepancies.0.question'), answer: t('d1.peeter.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d1.peeter.followUps.0.question'), answer: t('d1.peeter.followUps.0.answer'), value: 'abi' },
        { question: t('d1.peeter.followUps.1.question'), answer: t('d1.peeter.followUps.1.answer'), value: 'abi' },
        { question: t('d1.peeter.followUps.2.question'), answer: t('d1.peeter.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d1.peeter.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d1.peeter.reply.keeldu') },
    },
    {
      id: 'd1-helju',
      name: 'Helju Rebane',
      look: { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#b5495b', glasses: true },
      wants: t('d1.helju.wants'),
      recurring: true,
      lines: [
        { text: t('d1.helju.lines.0.text') },
        { text: t('d1.helju.lines.1.text') },
        { text: t('d1.helju.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Helju Rebane', sex: 'N', born: '1961-10-09', expires: '23.01.2028', photo: { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#b5495b', glasses: true } }),
        sickNote('Helju Rebane', t('d1.helju.documents.1.reason'), 4),
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('d1.helju.followUps.0.question'), answer: t('d1.helju.followUps.0.answer'), value: 'halb', effects: { burnout: 4 } },
        { question: t('d1.helju.followUps.1.question'), answer: t('d1.helju.followUps.1.answer'), value: 'tühi' },
        { question: t('d1.helju.followUps.2.question'), answer: t('d1.helju.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d1.helju.wrongReason'),
      onCorrect: { listSize: 10 },
      onWrong: { listSize: -25 },
      onStamp: { kinnita: { flag: 'helju_leht' } },
      reply: {
        kinnita: t('d1.helju.reply.kinnita'),
        keeldu: t('d1.helju.reply.keeldu'),
      },
    },
  ],
  calls: [
    {
      atMinute: 190,
      caller: t('d1.calls.0.caller'),
      topic: t('d1.calls.0.topic'),
      text: t('d1.calls.0.text'),
      options: [
        { label: t('d1.calls.0.options.0.label'), reply: t('d1.calls.0.options.0.reply'), effects: { burnout: 2 }, promise: 'kai_lasteaed' },
        { label: t('d1.calls.0.options.1.label'), reply: t('d1.calls.0.options.1.reply'), effects: { burnout: 5, bond: -2 } },
      ],
      ignore: { note: t('d1.calls.0.ignore.note'), effects: { burnout: 6, bond: -4 } },
      cost: 6,
    },
  ],
  eveningNote: t('d1.eveningNote'),
};

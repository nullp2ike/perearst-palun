import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D6 } from './day06';

export const RULES_D7 = [
  ...RULES_D6,
  t('d7.rules.1'),
  t('d7.rules.2'),
  t('d7.rules.3'),
  t('d7.rules.4'),
  t('d7.rules.5'),
];

const HEINO: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#3e5f8a', glasses: true };
const MARGUS: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#2f5d50', beard: true };
const KEVIN: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#222222' };
const SANDRA: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#6a4c93' };
const TOIVO: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'luhike', shirt: '#8a6d3b', pale: true };
const LEA: Look = { sex: 'N', age: 'noor', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'nutt', shirt: '#4f8a8b' };
const ASKO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#7b2d26' };

export const day07: DayContent = {
  day: 7,
  date: '2026-12-22',
  weekday: t('d7.weekday'),
  newspaper: {
    masthead: t('d7.newspaper.masthead'),
    headline: t('d7.newspaper.headline'),
    sub: t('d7.newspaper.sub'),
    side: [
      t('d7.newspaper.side.0'),
      t('d7.newspaper.side.1'),
      t('d7.newspaper.side.2'),
      t('d7.newspaper.side.3'),
    ],
  },
  memoTitle: t('d7.memoTitle'),
  memo: [
    t('d7.memo.0'),
    t('d7.memo.1'),
    t('d7.memo.2'),
    t('d7.memo.3'),
  ],
  rules: RULES_D7,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd7-heino',
      name: 'Heino Valk',
      look: HEINO,
      wants: t('d7.heino.wants'),
      lines: [
        { text: t('d7.heino.lines.0.text') },
        { text: t('d7.heino.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Heino Valk', sex: 'M', born: '1951-02-08', expires: '30.04.2030', photo: photoOf(HEINO) }),
        { kind: 'avaldus', title: t('d7.heino.documents.1.title'), fields: [{ label: t('d7.heino.documents.1.fields.0.label'), value: t('d7.heino.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d7.heino.documents.1.fields.1.label'), value: t('d7.heino.documents.1.fields.1.value'), fact: 'toend.kategooria' }] },
      ],
      digilugu: [
        { date: '2025-11-03', text: t('d7.heino.digilugu.0.text') },
      ],
      exam: {
        nagemine: { result: t('d7.heino.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d7.heino.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d7.heino.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d7.heino.exam.kraadiklaas.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d7.heino.followUps.0.question'), answer: t('d7.heino.followUps.0.answer'), value: 'tühi' },
        { question: t('d7.heino.followUps.1.question'), answer: t('d7.heino.followUps.1.answer'), value: 'tühi' },
        { question: t('d7.heino.followUps.2.question'), answer: t('d7.heino.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d7.heino.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d7.heino.reply.kinnita'), keeldu: t('d7.heino.reply.keeldu') },
    },
    {
      id: 'd7-margus',
      name: 'Margus Ilves',
      look: MARGUS,
      wants: t('d7.margus.wants'),
      lines: [
        { text: t('d7.margus.lines.0.text') },
        { text: t('d7.margus.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Margus Ilves', sex: 'M', born: '1968-09-21', expires: '17.06.2031', photo: photoOf(MARGUS) }),
        { kind: 'avaldus', title: t('d7.margus.documents.1.title'), fields: [{ label: t('d7.margus.documents.1.fields.0.label'), value: t('d7.margus.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d7.margus.documents.1.fields.1.label'), value: t('d7.margus.documents.1.fields.1.value'), fact: 'toend.kategooria' }] },
      ],
      digilugu: [
        { date: '2021-12-10', text: t('d7.margus.digilugu.0.text') },
      ],
      exam: {
        nagemine: { result: t('d7.margus.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d7.margus.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d7.margus.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d7.margus.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d7.margus.followUps.0.question'), answer: t('d7.margus.followUps.0.answer'), value: 'abi' },
        { question: t('d7.margus.followUps.1.question'), answer: t('d7.margus.followUps.1.answer'), value: 'abi' },
        { question: t('d7.margus.followUps.2.question'), answer: t('d7.margus.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d7.margus.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d7.margus.reply.keeldu') },
    },
    {
      id: 'd7-kevin',
      name: 'Kevin Lill',
      look: KEVIN,
      ifFlag: 'oliver_leht',
      maieNote: t('d7.kevin.maie'),
      wants: t('d7.kevin.wants'),
      lines: [
        { text: t('d7.kevin.lines.0.text') },
        { text: t('d7.kevin.lines.1.text'), fact: 'kevin.valu', factLabel: t('d7.kevin.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Kevin Lill', sex: 'M', born: '2004-03-03', expires: '05.09.2029', photo: photoOf(KEVIN) }),
        sickNote('Kevin Lill', t('d7.kevin.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d7.kevin.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d7.kevin.exam.stetoskoop.result'), fact: 'exam.liikumine' },
        vererohk: { result: t('d7.kevin.exam.vererohk.result') },
        spaatel: { result: t('d7.kevin.exam.spaatel.result') },
      },
      discrepancies: [
        { facts: ['kevin.valu', 'exam.liikumine'], question: t('d7.kevin.discrepancies.0.question'), answer: t('d7.kevin.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d7.kevin.followUps.0.question'), answer: t('d7.kevin.followUps.0.answer'), value: 'tühi' },
        { question: t('d7.kevin.followUps.1.question'), answer: t('d7.kevin.followUps.1.answer'), value: 'tühi' },
        { question: t('d7.kevin.followUps.2.question'), answer: t('d7.kevin.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('d7.kevin.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d7.kevin.reply.keeldu') },
    },
    {
      id: 'd7-sandra',
      name: 'Sandra Põld',
      look: SANDRA,
      wants: t('d7.sandra.wants'),
      lines: [
        { text: t('d7.sandra.lines.0.text') },
        { text: t('d7.sandra.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Sandra Põld', sex: 'N', born: '1999-06-12', expires: '22.01.2032', photo: photoOf(SANDRA) }),
        { kind: 'avaldus', title: t('d7.sandra.documents.1.title'), fields: [{ label: t('d7.sandra.documents.1.fields.0.label'), value: t('d7.sandra.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d7.sandra.documents.1.fields.1.label'), value: t('d7.sandra.documents.1.fields.1.value'), fact: 'toend.kategooria' }] },
      ],
      digilugu: [
        { date: '2026-08-14', text: t('d7.sandra.digilugu.0.text'), fact: 'dl.kramp' },
      ],
      exam: {
        nagemine: { result: t('d7.sandra.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d7.sandra.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d7.sandra.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d7.sandra.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d7.sandra.followUps.0.question'), answer: t('d7.sandra.followUps.0.answer'), value: 'abi' },
        { question: t('d7.sandra.followUps.1.question'), answer: t('d7.sandra.followUps.1.answer'), value: 'abi' },
        { question: t('d7.sandra.followUps.2.question'), answer: t('d7.sandra.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d7.sandra.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d7.sandra.reply.keeldu') },
    },
    {
      id: 'd7-toivo',
      name: 'Toivo Saks',
      look: TOIVO,
      wants: t('d7.toivo.wants'),
      lines: [
        { text: t('d7.toivo.lines.0.text') },
        { text: t('d7.toivo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Toivo Saks', sex: 'M', born: '1975-10-05', expires: '09.03.2029', photo: photoOf(TOIVO) }),
        sickNote('Toivo Saks', t('d7.toivo.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d7.toivo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d7.toivo.exam.stetoskoop.result') },
        vererohk: { result: t('d7.toivo.exam.vererohk.result') },
        spaatel: { result: t('d7.toivo.exam.spaatel.result') },
      },
      correct: ['kiirabi'],
      diagnosis: 'infarkt',
      followUps: [
        { question: t('d7.toivo.followUps.0.question'), answer: t('d7.toivo.followUps.0.answer'), value: 'tühi' },
        { question: t('d7.toivo.followUps.1.question'), answer: t('d7.toivo.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d7.toivo.followUps.2.question'), answer: t('d7.toivo.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d7.toivo.wrongReason'),
      onWrong: { listSize: -10, burnout: 8 },
      reply: { kiirabi: t('d7.toivo.reply.kiirabi'), kinnita: t('d7.toivo.reply.kinnita'), keeldu: t('d7.toivo.reply.keeldu') },
    },
    {
      id: 'd7-lea',
      name: 'Lea Kont',
      look: LEA,
      wants: t('d7.lea.wants'),
      lines: [
        { text: t('d7.lea.lines.0.text') },
        { text: t('d7.lea.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Lea Kont', sex: 'N', born: '1990-07-17', expires: '28.02.2030', photo: photoOf(LEA) }),
        sickNote('Lea Kont', t('d7.lea.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d7.lea.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d7.lea.exam.stetoskoop.result') },
        vererohk: { result: t('d7.lea.exam.vererohk.result') },
        spaatel: { result: t('d7.lea.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d7.lea.followUps.0.question'), answer: t('d7.lea.followUps.0.answer'), value: 'tühi' },
        { question: t('d7.lea.followUps.1.question'), answer: t('d7.lea.followUps.1.answer'), value: 'tühi' },
        { question: t('d7.lea.followUps.2.question'), answer: t('d7.lea.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d7.lea.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d7.lea.reply.kinnita'), keeldu: t('d7.lea.reply.keeldu') },
    },
    {
      id: 'd7-asko',
      name: 'Asko Rand',
      look: ASKO,
      wants: t('d7.asko.wants'),
      maieHint: t('maie.hint.d7-asko'),
      lines: [
        { text: t('d7.asko.lines.0.text') },
        { text: t('d7.asko.lines.1.text'), fact: 'asko.tervis', factLabel: t('d7.asko.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Asko Rand', sex: 'M', born: '1963-12-01', expires: '13.07.2028', photo: photoOf(ASKO) }),
        { kind: 'avaldus', title: t('d7.asko.documents.1.title'), fields: [{ label: t('d7.asko.documents.1.fields.0.label'), value: t('d7.asko.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d7.asko.documents.1.fields.1.label'), value: t('d7.asko.documents.1.fields.1.value'), fact: 'toend.kategooria' }] },
      ],
      digilugu: [
        { date: '2026-03-11', text: t('d7.asko.digilugu.0.text') },
      ],
      exam: {
        nagemine: { result: t('d7.asko.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d7.asko.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d7.asko.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d7.asko.exam.kraadiklaas.result') },
      },
      discrepancies: [
        { facts: ['asko.tervis', 'exam.rr'], question: t('d7.asko.discrepancies.0.question'), answer: t('d7.asko.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d7.asko.followUps.0.question'), answer: t('d7.asko.followUps.0.answer'), value: 'tühi' },
        { question: t('d7.asko.followUps.1.question'), answer: t('d7.asko.followUps.1.answer'), value: 'tühi' },
        { question: t('d7.asko.followUps.2.question'), answer: t('d7.asko.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('d7.asko.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d7.asko.reply.keeldu') },
    },
    {
      id: 'd7-meeli',
      name: 'Meeli Kõrve',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#7f8fa6' },
      wants: t('d7.meeli.wants'),
      remote: { text: t('d7.meeli.remote') },
      lines: [{ text: t('d7.meeli.lines.0.text') }, { text: t('d7.meeli.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2026-12-17', text: t('d7.meeli.digilugu.0'), fact: 'dl.score2' },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d7.meeli.wrongReason'),
      onWrong: { auditRisk: 5 },
      reply: { keeldu: t('d7.meeli.reply.keeldu'), kinnita: t('d7.meeli.reply.kinnita') },
    },
  ],
  calls: [
    {
      ifFlag: 'leida_liitlane',
      atMinute: 240,
      caller: t('d7.calls.0.caller'),
      topic: t('d7.calls.0.topic'),
      text: t('d7.calls.0.text'),
      options: [
        { label: t('d7.calls.0.options.0.label'), reply: t('d7.calls.0.options.0.reply'), effects: { burnout: 4, listSize: 5 }, promise: 'leida_puhad' },
        { label: t('d7.calls.0.options.1.label'), reply: t('d7.calls.0.options.1.reply') },
      ],
      ignore: { note: t('d7.calls.0.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd7-blogi',
      hours: 1,
      label: t('d7.resistance.blogi.label'),
      desc: t('d7.resistance.blogi.desc'),
      effects: { allies: 1, burnout: 3 },
      ifFlag: 'blogi',
    },
  ],
  eveningNote: t('d7.eveningNote'),
};

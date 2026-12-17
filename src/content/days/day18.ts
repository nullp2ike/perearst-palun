import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, sickNote, rxRenewal } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D17 } from './day17';

export const RULES_D18 = [
  ...RULES_D17,
  t('d18.rules.1'),
  t('d18.rules.2'),
];

const HALYNA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'pikk', shirt: '#4f7cac', pale: true };
const ARVO: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#556b2f', beard: true };
const KALEV: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#8b4513' };
const HANNES: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#4b5d67', glasses: true };
const REET: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'nutt', shirt: '#2d3436' };
const MAREK: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'salk', shirt: '#e84393', pale: true };

export const day18: DayContent = {
  day: 18,
  date: '2027-01-13',
  weekday: t('d18.weekday'),
  newspaper: {
    masthead: t('d18.newspaper.masthead'),
    headline: t('d18.newspaper.headline'),
    sub: t('d18.newspaper.sub'),
    side: [
      t('d18.newspaper.side.0'),
      t('d18.newspaper.side.1'),
      t('d18.newspaper.side.2'),
      t('d18.newspaper.side.3'),
    ],
  },
  memoTitle: t('d18.memoTitle'),
  memo: [
    t('d18.memo.0'),
    t('d18.memo.1'),
    t('d18.memo.2'),
    t('d18.memo.3'),
  ],
  rules: RULES_D18,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'dokument', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd18-arvo',
      name: 'Arvo Mets',
      look: ARVO,
      wants: t('d18.arvo.wants'),
      lines: [
        { text: t('d18.arvo.lines.0.text') },
        { text: t('d18.arvo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Arvo Mets', sex: 'M', born: '1958-10-15', expires: '07.07.2028', photo: photoOf(ARVO) }),
        { kind: 'avaldus', title: t('d18.arvo.documents.1.title'), fields: [{ label: t('d18.arvo.documents.1.fields.0.label'), value: t('d18.arvo.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d18.arvo.documents.1.fields.1.label'), value: t('d18.arvo.documents.1.fields.1.value'), fact: 'avaldus.relv' }, { label: t('d18.arvo.documents.1.fields.2.label'), value: t('d18.arvo.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2022-01-20', text: t('d18.arvo.digilugu.0.text') },
        { date: '2025-06-11', text: t('d18.arvo.digilugu.1.text') },
      ],
      exam: {
        nagemine: { result: t('d18.arvo.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d18.arvo.exam.vererohk.result') },
        kraadiklaas: { result: t('d18.arvo.exam.kraadiklaas.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'dokument',
      followUps: [
        { question: t('d18.arvo.followUps.0.question'), answer: t('d18.arvo.followUps.0.answer'), value: 'tühi' },
        { question: t('d18.arvo.followUps.1.question'), answer: t('d18.arvo.followUps.1.answer'), value: 'tühi' },
        { question: t('d18.arvo.followUps.2.question'), answer: t('d18.arvo.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d18.arvo.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d18.arvo.reply.kinnita'), keeldu: t('d18.arvo.reply.keeldu') },
    },
    {
      id: 'd18-kalev',
      name: 'Kalev Kivistik',
      look: KALEV,
      wants: t('d18.kalev.wants'),
      lines: [
        { text: t('d18.kalev.lines.0.text'), fact: 'kalev.terve', factLabel: t('d18.kalev.lines.0.factLabel') },
        { text: t('d18.kalev.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kalev Kivistik', sex: 'M', born: '1971-03-08', expires: '19.09.2029', photo: photoOf(KALEV) }),
        { kind: 'avaldus', title: t('d18.kalev.documents.1.title'), fields: [{ label: t('d18.kalev.documents.1.fields.0.label'), value: t('d18.kalev.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d18.kalev.documents.1.fields.1.label'), value: t('d18.kalev.documents.1.fields.1.value'), fact: 'avaldus.relv' }, { label: t('d18.kalev.documents.1.fields.2.label'), value: t('d18.kalev.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2023-04-02', text: t('d18.kalev.digilugu.0.text'), fact: 'dl.alkohol' },
        { date: '2024-11-15', text: t('d18.kalev.digilugu.1.text') },
      ],
      exam: {
        nagemine: { result: t('d18.kalev.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d18.kalev.exam.vererohk.result') },
        kraadiklaas: { result: t('d18.kalev.exam.kraadiklaas.result') },
      },
      discrepancies: [
        { facts: ['kalev.terve', 'dl.alkohol'], question: t('d18.kalev.discrepancies.0.question'), answer: t('d18.kalev.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d18.kalev.followUps.0.question'), answer: t('d18.kalev.followUps.0.answer'), value: 'abi' },
        { question: t('d18.kalev.followUps.1.question'), answer: t('d18.kalev.followUps.1.answer'), value: 'abi' },
        { question: t('d18.kalev.followUps.2.question'), answer: t('d18.kalev.followUps.2.answer'), value: 'abi' },
      ],
      ai: { text: t('d18.kalev.ai'), stamp: 'keeldu' },
      condition: 'soltuvus',
      wrongReason: t('d18.kalev.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 9 },
      hesitant: {
        topic: 'alkohol',
        worry: t('d18.kalev.counsel.worry'),
        flag: 'noustatud_kalev',
        options: [
          { text: t('d18.kalev.counsel.0.text'), reply: t('d18.kalev.counsel.0.reply'), result: 'veendunud' },
          { text: t('d18.kalev.counsel.1.text'), reply: t('d18.kalev.counsel.1.reply'), result: 'neutraalne' },
          { text: t('d18.kalev.counsel.2.text'), reply: t('d18.kalev.counsel.2.reply'), result: 'arritatud', effects: { listSize: -3 } },
        ],
      },
      reply: { keeldu: t('d18.kalev.reply.keeldu') },
    },
    {
      id: 'd18-halyna',
      name: 'Halyna Bondarenko',
      look: HALYNA,
      companion: t('d18.halyna.companion'),
      wants: t('d18.halyna.wants'),
      lines: [
        { text: t('d18.halyna.lines.0.text') },
        { text: t('d18.halyna.lines.1.text') },
        { text: t('d18.halyna.lines.2.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Halyna Bondarenko', sex: 'N', born: '1958-06-02', expires: '02.06.2029', photo: photoOf(HALYNA) }),
        {
          kind: 'avaldus',
          title: t('d18.halyna.documents.1.title'),
          fields: [
            { label: t('d18.halyna.documents.1.fields.0.label'), value: t('d18.halyna.documents.1.fields.0.value'), fact: 'avaldus.nimi' },
            { label: t('d18.halyna.documents.1.fields.1.label'), value: t('d18.halyna.documents.1.fields.1.value'), fact: 'avaldus.taotleja' },
            { label: t('d18.halyna.documents.1.fields.2.label'), value: t('d18.halyna.documents.1.fields.2.value') },
          ],
        },
      ],
      exam: {
        kraadiklaas: { result: t('d18.halyna.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d18.halyna.exam.stetoskoop.result') },
        spaatel: { result: t('d18.halyna.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d18.halyna.followUps.0.question'), answer: t('d18.halyna.followUps.0.answer'), value: 'abi' },
        { question: t('d18.halyna.followUps.1.question'), answer: t('d18.halyna.followUps.1.answer'), value: 'tühi' },
        { question: t('d18.halyna.followUps.2.question'), answer: t('d18.halyna.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d18.halyna.wrongReason'),
      onWrong: { listSize: -8, burnout: 3 },
      reply: { kinnita: t('d18.halyna.reply.kinnita'), keeldu: t('d18.halyna.reply.keeldu') },
    },
    {
      id: 'd18-hannes',
      name: 'Hannes Sild',
      look: HANNES,
      wants: t('d18.hannes.wants'),
      lines: [
        { text: t('d18.hannes.lines.0.text') },
        { text: t('d18.hannes.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Hannes Sild', sex: 'M', born: '1949-07-27', expires: '02.02.2028', photo: photoOf(HANNES) }),
        { kind: 'avaldus', title: t('d18.hannes.documents.1.title'), fields: [{ label: t('d18.hannes.documents.1.fields.0.label'), value: t('d18.hannes.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d18.hannes.documents.1.fields.1.label'), value: t('d18.hannes.documents.1.fields.1.value'), fact: 'avaldus.relv' }, { label: t('d18.hannes.documents.1.fields.2.label'), value: t('d18.hannes.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2025-03-12', text: t('d18.hannes.digilugu.0.text') },
      ],
      exam: {
        nagemine: { result: t('d18.hannes.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d18.hannes.exam.vererohk.result') },
        kraadiklaas: { result: t('d18.hannes.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d18.hannes.followUps.0.question'), answer: t('d18.hannes.followUps.0.answer'), value: 'abi' },
        { question: t('d18.hannes.followUps.1.question'), answer: t('d18.hannes.followUps.1.answer'), value: 'abi' },
        { question: t('d18.hannes.followUps.2.question'), answer: t('d18.hannes.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d18.hannes.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d18.hannes.reply.keeldu') },
    },
    {
      id: 'd18-reet',
      name: 'Reet Kallas',
      look: REET,
      wants: t('d18.reet.wants'),
      lines: [
        { text: t('d18.reet.lines.0.text') },
        { text: t('d18.reet.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Reet Kallas', sex: 'N', born: '1987-01-31', expires: '11.04.2031', photo: photoOf(REET) }),
        { kind: 'avaldus', title: t('d18.reet.documents.1.title'), fields: [{ label: t('d18.reet.documents.1.fields.0.label'), value: t('d18.reet.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d18.reet.documents.1.fields.1.label'), value: t('d18.reet.documents.1.fields.1.value'), fact: 'avaldus.relv' }, { label: t('d18.reet.documents.1.fields.2.label'), value: t('d18.reet.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2022-02-05', text: t('d18.reet.digilugu.0.text') },
      ],
      exam: {
        nagemine: { result: t('d18.reet.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d18.reet.exam.vererohk.result') },
        kraadiklaas: { result: t('d18.reet.exam.kraadiklaas.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'dokument',
      followUps: [
        { question: t('d18.reet.followUps.0.question'), answer: t('d18.reet.followUps.0.answer'), value: 'tühi' },
        { question: t('d18.reet.followUps.1.question'), answer: t('d18.reet.followUps.1.answer'), value: 'tühi' },
        { question: t('d18.reet.followUps.2.question'), answer: t('d18.reet.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d18.reet.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d18.reet.reply.kinnita'), keeldu: t('d18.reet.reply.keeldu') },
    },
    {
      id: 'd18-marek',
      name: 'Marek Õun',
      look: MAREK,
      wants: t('d18.marek.wants'),
      lines: [
        { text: t('d18.marek.lines.0.text') },
        { text: t('d18.marek.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Marek Õun', sex: 'M', born: '1979-11-05', expires: '23.03.2030', photo: photoOf(MAREK) }),
        sickNote('Marek Õun', t('d18.marek.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d18.marek.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d18.marek.exam.stetoskoop.result') },
        spaatel: { result: t('d18.marek.exam.spaatel.result'), fact: 'exam.kurk' },
        vererohk: { result: t('d18.marek.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d18.marek.followUps.0.question'), answer: t('d18.marek.followUps.0.answer'), value: 'abi' },
        { question: t('d18.marek.followUps.1.question'), answer: t('d18.marek.followUps.1.answer'), value: 'abi' },
        { question: t('d18.marek.followUps.2.question'), answer: t('d18.marek.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d18.marek.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d18.marek.reply.kinnita'), keeldu: t('d18.marek.reply.keeldu') },
    },
    {
      id: 'd18-irja',
      name: 'Irja Vahter',
      look: { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#a0522d' },
      wants: t('d18.irja.wants'),
      remote: { text: t('d18.irja.remote') },
      lines: [],
      documents: [rxRenewal('Irja Vahter', t('d18.irja.drug'))],
      digilugu: [
        { date: '2026-10-10', text: t('d18.irja.digilugu.0') },
        { date: '2027-01-03', text: t('d18.irja.digilugu.1'), fact: 'dl.zopiklon' },
      ],
      correct: ['keeldu'],
      diagnosis: 'dokument',
      condition: 'soltuvus',
      wrongReason: t('d18.irja.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d18.irja.reply.keeldu'), kinnita: t('d18.irja.reply.kinnita') },
    },
  ],
  calls: [
    {
      ifFlag: 'maie_lahkus',
      atMinute: 120,
      caller: t('d18.calls.0.caller'),
      text: t('d18.calls.0.text'),
      options: [
        { label: t('d18.calls.0.options.0.label'), reply: t('d18.calls.0.options.0.reply'), effects: { burnout: 2 } },
        { label: t('d18.calls.0.options.1.label'), reply: t('d18.calls.0.options.1.reply'), effects: { burnout: 4 } },
      ],
      ignore: { note: t('d18.calls.0.ignore.note') },
      cost: 5,
    },
  ],
  resistance: [
    {
      id: 'd18-jahiselts',
      label: t('d18.resistance.jahiselts.label'),
      desc: t('d18.resistance.jahiselts.desc'),
      effects: { listSize: 12, burnout: 4 },
    },
  ],
  poaching: 25,
  eveningNote: t('d18.eveningNote'),
};

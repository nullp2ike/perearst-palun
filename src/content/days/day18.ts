import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest } from '../helpers';
import { KAI_CALLS } from '../../rules/family';
import type { DayContent, Look } from '../types';
import { RULES_D17 } from './day17';

export const RULES_D18 = [
  ...RULES_D17,
  t('d18.rules.1'),
  t('d18.rules.2'),
  t('d18.rules.3'),
  t('d18.rules.4'),
];

const HALYNA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'pikk', shirt: '#4f7cac', pale: true };
const ARVO: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#556b2f', beard: true };
const KALEV: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#8b4513' };
const HANNES: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#4b5d67', glasses: true };
const REET: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'nutt', shirt: '#2d3436' };
const EMMA: Look = { sex: 'N', age: 'laps', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#e84393' };

const ALAR: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#78909c', pale: true };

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
  twist: 'kontroll',
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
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
      id: 'd18-alar',
      name: 'Alar Pihel',
      look: ALAR,
      wants: t('d18.alar.wants'),
      lines: [
        { text: t('d18.alar.lines.0.text') },
        { text: t('d18.alar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Alar Pihel', sex: 'M', born: '1959-05-08', expires: '12.12.2030', photo: photoOf(ALAR) }),
        rxRequest('Alar Pihel', t('d18.alar.drug'), t('d18.alar.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d18.alar.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d18.alar.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d18.alar.exam.stetoskoop.result') },
        spaatel: { result: t('d18.alar.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['kiirabi'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d18.alar.followUps.0.question'), answer: t('d18.alar.followUps.0.answer'), value: 'abi' },
        { question: t('d18.alar.followUps.1.question'), answer: t('d18.alar.followUps.1.answer'), value: 'abi' },
        { question: t('d18.alar.followUps.2.question'), answer: t('d18.alar.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d18.alar.wrongReason'),
      onWrong: { listSize: -10, burnout: 8 },
      reply: { kiirabi: t('d18.alar.reply.kiirabi'), kinnita: t('d18.alar.reply.kinnita'), keeldu: t('d18.alar.reply.keeldu') },
    },
    {
      id: 'd18-kalev',
      name: 'Kalev Kivistik',
      look: KALEV,
      wants: t('d18.kalev.wants'),
      maieHint: t('maie.hint.d18-kalev'),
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
      id: 'd18-emma',
      acute: true,
      name: 'Emma Randmaa',
      look: EMMA,
      companion: t('d18.emma.companion'),
      wants: t('d18.emma.wants'),
      lines: [
        { text: t('d18.emma.lines.0.text') },
        { text: t('d18.emma.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Emma Randmaa', sex: 'N', born: '2021-11-05', expires: '23.03.2030', photo: photoOf(EMMA) }),
        rxRequest('Emma Randmaa', t('d18.emma.drug'), t('d18.emma.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d18.emma.exam.kraadiklaas.result'), fact: 'exam.temp' },
        spaatel: { result: t('d18.emma.exam.spaatel.result'), fact: 'exam.kurk' },
        stetoskoop: { result: t('d18.emma.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d18.emma.followUps.0.question'), answer: t('d18.emma.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d18.emma.followUps.1.question'), answer: t('d18.emma.followUps.1.answer'), value: 'tühi' },
        { question: t('d18.emma.followUps.2.question'), answer: t('d18.emma.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d18.emma.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { kinnita: t('d18.emma.reply.kinnita'), keeldu: t('d18.emma.reply.keeldu') },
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
      correct: ['keeldu'],
      discrepancies: [{ facts: ['avaldus.krambid', 'jutt.kukkus'], question: t('d18.reet.discrepancies.0.question'), answer: t('d18.reet.discrepancies.0.answer') }],
      followUps: [
        { question: t('d18.reet.followUps.0.question'), answer: t('d18.reet.followUps.0.answer'), value: 'abi', key: true, fact: 'jutt.kukkus', factLabel: t('d18.reet.followUps.0.factLabel') },
        { question: t('d18.reet.followUps.1.question'), answer: t('d18.reet.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d18.reet.followUps.2.question'), answer: t('d18.reet.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d18.reet.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 12 },
      reply: { kinnita: t('d18.reet.reply.kinnita'), keeldu: t('d18.reet.reply.keeldu') },
    },
    {
      id: 'd18-enno',
      name: 'Enno Rohtla',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#4a6572', pale: true },
      wants: t('d18.enno.wants'),
      remote: { text: t('d18.enno.remote'), atMinute: 60 },
      lines: [],
      documents: [],
      correct: ['kiirabi'],
      wrongReason: t('d18.enno.wrongReason'),
      onWrong: { listSize: -15, burnout: 10, auditRisk: 8 },
      reply: { kiirabi: t('d18.enno.reply.kiirabi'), kinnita: t('d18.enno.reply.kinnita'), keeldu: t('d18.enno.reply.keeldu') },
    },
    {
      id: 'd18-teele',
      name: 'Teele Sikk',
      look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#f5b041' },
      wants: t('d18.teele.wants'),
      remote: { text: t('d18.teele.remote') },
      lines: [{ text: t('d18.teele.lines.0.text') }, { text: t('d18.teele.lines.1.text') }],
      documents: [],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d18.teele.wrongReason'),
      onWrong: { listSize: -8, burnout: 6, auditRisk: 8 },
      reply: { keeldu: t('d18.teele.reply.keeldu'), kinnita: t('d18.teele.reply.kinnita') },
    },
  ],
  calls: [
    {
      ifFlag: 'maie_lahkus',
      atMinute: 120,
      caller: t('d18.calls.0.caller'),
      topic: t('d18.calls.0.topic'),
      text: t('d18.calls.0.text'),
      options: [
        { label: t('d18.calls.0.options.0.label'), reply: t('d18.calls.0.options.0.reply'), effects: { burnout: 2 } },
        { label: t('d18.calls.0.options.1.label'), reply: t('d18.calls.0.options.1.reply'), effects: { burnout: 4 } },
      ],
      ignore: { note: t('d18.calls.0.ignore.note') },
      cost: 5,
    },
    {
      minBond: KAI_CALLS,
      silent: t('d18.calls.1.silent'),
      atMinute: 240,
      caller: t('d18.calls.1.caller'),
      topic: t('d18.calls.1.topic'),
      text: t('d18.calls.1.text'),
      options: [
        { label: t('d18.calls.1.options.0.label'), reply: t('d18.calls.1.options.0.reply'), promise: 'kai_koor' },
        { label: t('d18.calls.1.options.1.label'), reply: t('d18.calls.1.options.1.reply'), effects: { burnout: 1, bond: -3 } },
      ],
      ignore: { note: t('d18.calls.1.ignore.note'), effects: { burnout: 2, bond: -4 } },
      cost: 5,
    },
  ],
  resistance: [
    {
      id: 'd18-jahiselts',
      hours: 2,
      label: t('d18.resistance.jahiselts.label'),
      desc: t('d18.resistance.jahiselts.desc'),
      effects: { listSize: 12, burnout: 4 },
    },
  ],
  poaching: 40,
  eveningNote: t('d18.eveningNote'),
};

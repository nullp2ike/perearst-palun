import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, sickNote } from '../helpers';
import { KAI_CALLS } from '../../rules/family';
import type { DayContent, Look } from '../types';
import { RULES_D29 } from './day29';

export const RULES_D30 = [
  ...RULES_D29,
  t('d30.rules.1'),
];

const AILI: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#00b894' };
const EDGAR: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58' };
const VAIKE: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#fdcb6e', pale: true };

export const day30: DayContent = {
  day: 30,
  date: '2027-01-29',
  weekday: t('d30.weekday'),
  newspaper: {
    masthead: t('d30.newspaper.masthead'),
    headline: t('d30.newspaper.headline'),
    sub: t('d30.newspaper.sub'),
    side: [
      t('d30.newspaper.side.0'),
      t('d30.newspaper.side.1'),
      t('d30.newspaper.side.2'),
      t('d30.newspaper.side.3'),
    ],
  },
  memoTitle: t('d30.memoTitle'),
  memo: [
    t('d30.memo.0'),
    t('d30.memo.1'),
    t('d30.memo.2'),
  ],
  rules: RULES_D30,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin', 'kurnatus', 'arevus', 'psyyhika'],
  budget: true,
  patients: [
    {
      id: 'd30-aili',
      name: 'Aili Rebane',
      look: AILI,
      wants: t('d30.aili.wants'),
      lines: [
        { text: t('d30.aili.lines.0.text') },
        { text: t('d30.aili.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Aili Rebane', sex: 'N', born: '1971-07-19', expires: '10.10.2029', photo: photoOf(AILI) }),
        { kind: 'muu', title: t('d30.aili.documents.1.title'), fields: [{ label: t('d30.aili.documents.1.fields.0.label'), value: t('d30.aili.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d30.aili.documents.1.fields.1.label'), value: t('d30.aili.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d30.aili.documents.1.fields.2.label'), value: t('d30.aili.documents.1.fields.2.value') }, { label: t('d30.aili.documents.1.fields.3.label'), value: t('d30.aili.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d30.aili.documents.1.fields.4.label'), value: t('d30.aili.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Aili Rebane', t('d30.aili.documents.2.reason'), 14),
      ],
      exam: {
        vererohk: { result: t('d30.aili.exam.vererohk.result') },
        kraadiklaas: { result: t('d30.aili.exam.kraadiklaas.result') },
        pulsoks: { result: t('d30.aili.exam.pulsoks.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'kurnatus',
      followUps: [
        { question: t('d30.aili.followUps.0.question'), answer: t('d30.aili.followUps.0.answer'), value: 'abi' },
        { question: t('d30.aili.followUps.1.question'), answer: t('d30.aili.followUps.1.answer'), value: 'abi' },
        { question: t('d30.aili.followUps.2.question'), answer: t('d30.aili.followUps.2.answer'), value: 'tühi' },
      ],
      condition: 'labipolemine',
      wrongReason: t('d30.aili.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('d30.aili.reply.kinnita'), keeldu: t('d30.aili.reply.keeldu') },
    },
    {
      id: 'd30-edgar',
      name: 'Edgar Sild',
      look: EDGAR,
      wants: t('d30.edgar.wants'),
      lines: [
        { text: t('d30.edgar.lines.0.text') },
        { text: t('d30.edgar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Edgar Sild', sex: 'M', born: '1958-05-02', expires: '21.03.2028', photo: photoOf(EDGAR) }),
        { kind: 'retsept', title: t('d30.edgar.documents.1.title'), fields: [{ label: t('d30.edgar.documents.1.fields.0.label'), value: t('d30.edgar.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d30.edgar.documents.1.fields.1.label'), value: t('d30.edgar.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d30.edgar.documents.1.fields.2.label'), value: t('d30.edgar.documents.1.fields.2.value') }, { label: t('d30.edgar.documents.1.fields.3.label'), value: t('d30.edgar.documents.1.fields.3.value') }] },
      ],
      digilugu: [
        { date: '2026-10-05', text: t('d30.edgar.digilugu.0.text'), fact: 'dl.zopiklon' },
      ],
      exam: {
        vererohk: { result: t('d30.edgar.exam.vererohk.result') },
        kraadiklaas: { result: t('d30.edgar.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d30.edgar.followUps.0.question'), answer: t('d30.edgar.followUps.0.answer'), value: 'tühi' },
        { question: t('d30.edgar.followUps.1.question'), answer: t('d30.edgar.followUps.1.answer'), value: 'tühi' },
        { question: t('d30.edgar.followUps.2.question'), answer: t('d30.edgar.followUps.2.answer'), value: 'abi' },
      ],
      ai: { text: t('d30.edgar.ai'), stamp: 'keeldu' },
      wrongReason: t('d30.edgar.wrongReason'),
      onWrong: { auditRisk: 10, listSize: -5 },
      reply: { keeldu: t('d30.edgar.reply.keeldu') },
    },
    {
      id: 'd30-vaike',
      name: 'Vaike Kask',
      look: VAIKE,
      wants: t('d30.vaike.wants'),
      lines: [
        { text: t('d30.vaike.lines.0.text') },
        { text: t('d30.vaike.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Vaike Kask', sex: 'N', born: '1952-02-12', expires: '30.06.2028', photo: photoOf(VAIKE) }),
        { kind: 'avaldus', title: t('d30.vaike.documents.1.title'), fields: [{ label: t('d30.vaike.documents.1.fields.0.label'), value: t('d30.vaike.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d30.vaike.documents.1.fields.1.label'), value: t('d30.vaike.documents.1.fields.1.value'), fact: 'avaldus.taotleja' }, { label: t('d30.vaike.documents.1.fields.2.label'), value: t('d30.vaike.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d30.vaike.exam.kraadiklaas.result') },
        vererohk: { result: t('d30.vaike.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d30.vaike.followUps.0.question'), answer: t('d30.vaike.followUps.0.answer'), value: 'abi' },
        { question: t('d30.vaike.followUps.1.question'), answer: t('d30.vaike.followUps.1.answer'), value: 'tühi' },
        { question: t('d30.vaike.followUps.2.question'), answer: t('d30.vaike.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d30.vaike.ai'), stamp: 'kinnita', diagnosis: 'viirus' },
      wrongReason: t('d30.vaike.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d30.vaike.reply.keeldu') },
    },
    {
      id: 'd30-priidik',
      name: 'Priidik Nugis',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#dc7633', pale: true },
      wants: t('d30.priidik.wants'),
      remote: { text: t('d30.priidik.remote'), atMinute: 60 },
      lines: [],
      documents: [],
      correct: ['kiirabi'],
      wrongReason: t('d30.priidik.wrongReason'),
      onWrong: { listSize: -20, burnout: 10, auditRisk: 10 },
      reply: { kiirabi: t('d30.priidik.reply.kiirabi'), kinnita: t('d30.priidik.reply.kinnita'), keeldu: t('d30.priidik.reply.keeldu') },
    },
  ],
  calls: [
    {
      atMinute: 150,
      caller: t('d30.calls.0.caller'),
      topic: t('d30.calls.0.topic'),
      text: t('d30.calls.0.text'),
      options: [
        { label: t('d30.calls.0.options.0.label'), reply: t('d30.calls.0.options.0.reply'), effects: { burnout: -4 } },
      ],
      ignore: { note: t('d30.calls.0.ignore.note') },
      cost: 5,
      minBond: KAI_CALLS,
    },
    // Kai enam ei helista: Mia teeb seda ise.
    {
      belowBond: KAI_CALLS,
      atMinute: 150,
      caller: t('d30.calls.1.caller'),
      topic: t('d30.calls.1.topic'),
      text: t('d30.calls.1.text'),
      options: [
        { label: t('d30.calls.1.options.0.label'), reply: t('d30.calls.1.options.0.reply'), effects: { burnout: -2 } },
      ],
      ignore: { note: t('d30.calls.1.ignore.note') },
      cost: 5,
    },
  ],
  poaching: 15,
  epidemicPay: 25,
  dayLength: 240,
  eveningNote: t('d30.eveningNote'),
};

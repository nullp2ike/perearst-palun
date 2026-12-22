import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D8 } from './day08';

export const RULES_D9 = [
  ...RULES_D8,
  t('d9.rules.1'),
  t('d9.rules.2'),
];

const SALME: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#8e5572', glasses: true };
const ANDRES: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#5d737e', pale: true };
const MEELIS: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.must, hairStyle: 'salk', shirt: '#2e4057', beard: true };
const VALVE: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#556b8d', pale: true };
const HEIKI: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#7a6a4f', glasses: true };

export const day09: DayContent = {
  day: 9,
  date: '2026-12-28',
  weekday: t('d9.weekday'),
  newspaper: {
    masthead: t('d9.newspaper.masthead'),
    headline: t('d9.newspaper.headline'),
    sub: t('d9.newspaper.sub'),
    side: [
      t('d9.newspaper.side.0'),
      t('d9.newspaper.side.1'),
      t('d9.newspaper.side.2'),
      t('d9.newspaper.side.3'),
    ],
  },
  memoTitle: t('d9.memoTitle'),
  memo: [
    t('d9.memo.0'),
    t('d9.memo.1'),
    t('d9.memo.2'),
  ],
  rules: RULES_D9,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  digilugu: true,
  twist: 'elekter',
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd9-salme',
      acute: true,
      name: 'Salme Pihl',
      look: SALME,
      wants: t('d9.salme.wants'),
      lines: [
        { text: t('d9.salme.lines.0.text') },
        { text: t('d9.salme.lines.1.text'), fact: 'salme.kaebused', factLabel: t('d9.salme.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Salme Pihl', sex: 'N', born: '1947-10-11', expires: '01.03.2028', photo: photoOf(SALME) }),
        { kind: 'muu', title: t('d9.salme.documents.1.title'), fields: [{ label: t('d9.salme.documents.1.fields.0.label'), value: t('d9.salme.documents.1.fields.0.value') }, { label: t('d9.salme.documents.1.fields.1.label'), value: t('d9.salme.documents.1.fields.1.value') }, { label: t('d9.salme.documents.1.fields.2.label'), value: t('d9.salme.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-05-04', text: t('d9.salme.digilugu.0.text'), fact: 'dl.amlodipiin' },
      ],
      exam: {
        vererohk: { result: t('d9.salme.exam.vererohk.result'), fact: 'exam.rr' },
        kraadiklaas: { result: t('d9.salme.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d9.salme.exam.stetoskoop.result') },
        nagemine: { result: t('d9.salme.exam.nagemine.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d9.salme.followUps.0.question'), answer: t('d9.salme.followUps.0.answer'), value: 'tühi' },
        { question: t('d9.salme.followUps.1.question'), answer: t('d9.salme.followUps.1.answer'), value: 'tühi' },
        { question: t('d9.salme.followUps.2.question'), answer: t('d9.salme.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d9.salme.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d9.salme.reply.keeldu') },
    },
    {
      id: 'd9-andres',
      name: 'Andres Kuusik',
      look: ANDRES,
      wants: t('d9.andres.wants'),
      lines: [
        { text: t('d9.andres.lines.0.text') },
        { text: t('d9.andres.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Andres Kuusik', sex: 'M', born: '1979-04-02', expires: '12.12.2029', photo: photoOf(ANDRES) }),
        sickNote('Andres Kuusik', t('d9.andres.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d9.andres.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d9.andres.exam.stetoskoop.result') },
        vererohk: { result: t('d9.andres.exam.vererohk.result') },
        spaatel: { result: t('d9.andres.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d9.andres.followUps.0.question'), answer: t('d9.andres.followUps.0.answer'), value: 'tühi' },
        { question: t('d9.andres.followUps.1.question'), answer: t('d9.andres.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d9.andres.followUps.2.question'), answer: t('d9.andres.followUps.2.answer'), value: 'abi', key: true },
      ],
      onCorrect: { flag: 'andres_analuus' },
      wrongReason: t('d9.andres.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('d9.andres.reply.saatekiri'), kinnita: t('d9.andres.reply.kinnita'), keeldu: t('d9.andres.reply.keeldu') },
    },
    {
      id: 'd9-meelis',
      name: 'Meelis Paju',
      look: { ...MEELIS, pale: true },
      wants: t('d9.meelis.wants'),
      lines: [
        { text: t('d9.meelis.lines.0.text') },
        { text: t('d9.meelis.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Meelis Paju', sex: 'M', born: '1988-12-30', expires: '06.06.2031', photo: photoOf(MEELIS) }),
        sickNote('Meelis Paju', t('d9.meelis.documents.1.reason'), 4),
      ],
      exam: {
        kraadiklaas: { result: t('d9.meelis.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d9.meelis.exam.stetoskoop.result') },
        vererohk: { result: t('d9.meelis.exam.vererohk.result'), fact: 'exam.rr' },
        spaatel: { result: t('d9.meelis.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d9.meelis.followUps.0.question'), answer: t('d9.meelis.followUps.0.answer'), value: 'tühi' },
        { question: t('d9.meelis.followUps.1.question'), answer: t('d9.meelis.followUps.1.answer'), value: 'tühi' },
        { question: t('d9.meelis.followUps.2.question'), answer: t('d9.meelis.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d9.meelis.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d9.meelis.reply.keeldu') },
    },
    {
      id: 'd9-valve',
      name: 'Valve Rätsep',
      look: VALVE,
      wants: t('d9.valve.wants'),
      lines: [
        { text: t('d9.valve.lines.0.text') },
        { text: t('d9.valve.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Valve Rätsep', sex: 'N', born: '1950-07-07', expires: '18.02.2029', photo: photoOf(VALVE) }),
      ],
      digilugu: [
        { date: '2026-02-20', text: t('d9.valve.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('d9.valve.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d9.valve.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d9.valve.exam.kraadiklaas.result') },
        spaatel: { result: t('d9.valve.exam.spaatel.result') },
      },
      correct: ['kiirabi'],
      auditTool: 'stetoskoop',
      diagnosis: 'infarkt',
      followUps: [
        { question: t('d9.valve.followUps.0.question'), answer: t('d9.valve.followUps.0.answer'), value: 'abi' },
        { question: t('d9.valve.followUps.1.question'), answer: t('d9.valve.followUps.1.answer'), value: 'abi' },
        { question: t('d9.valve.followUps.2.question'), answer: t('d9.valve.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d9.valve.wrongReason'),
      onWrong: { listSize: -15, burnout: 8 },
      reply: { kiirabi: t('d9.valve.reply.kiirabi'), keeldu: t('d9.valve.reply.keeldu') },
    },
    {
      id: 'd9-heiki',
      name: 'Heiki Raadik',
      look: HEIKI,
      wants: t('d9.heiki.wants'),
      walkIn: { atMinute: 100, triage: t('d9.heiki.walkIn.triage'), sameDay: false, bookedReply: t('d9.heiki.walkIn.bookedReply') },
      lines: [
        { text: t('d9.heiki.lines.0.text') },
        { text: t('d9.heiki.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Heiki Raadik', sex: 'M', born: '1975-09-02', expires: '14.03.2030', photo: photoOf(HEIKI) }),
        { kind: 'avaldus', title: t('d9.heiki.documents.1.title'), fields: [{ label: t('d9.heiki.documents.1.fields.0.label'), value: 'Heiki Raadik', fact: 'avaldus.nimi' }, { label: t('d9.heiki.documents.1.fields.1.label'), value: 'B', fact: 'toend.kategooria' }] },
      ],
      digilugu: [
        { date: '2024-04-11', text: t('d9.heiki.digilugu.0.text') },
      ],
      exam: {
        nagemine: { result: t('d9.heiki.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d9.heiki.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d9.heiki.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d9.heiki.followUps.0.question'), answer: t('d9.heiki.followUps.0.answer'), value: 'tühi' },
        { question: t('d9.heiki.followUps.1.question'), answer: t('d9.heiki.followUps.1.answer'), value: 'tühi' },
        { question: t('d9.heiki.followUps.2.question'), answer: t('d9.heiki.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d9.heiki.wrongReason'),
      onWrong: { listSize: -3 },
      reply: { kinnita: t('d9.heiki.reply.kinnita'), keeldu: t('d9.heiki.reply.keeldu') },
    },
  ],
  calls: [
    {
      ifFlag: 'loobumine_kaalumisel',
      atMinute: 150,
      caller: t('d9.calls.0.caller'),
      topic: t('d9.calls.0.topic'),
      text: t('d9.calls.0.text'),
      options: [
        { label: t('d9.calls.0.options.0.label'), reply: t('d9.calls.0.options.0.reply'), ending: 'loobusid', effects: { money: 85000 } },
        { label: t('d9.calls.0.options.1.label'), reply: t('d9.calls.0.options.1.reply'), effects: { flag: 'keeldus_loobumast', burnout: -4 } },
      ],
      ignore: { note: t('d9.calls.0.ignore.note') },
      cost: 8,
    },
  ],
  resistance: [
    {
      id: 'd9-kertu',
      hours: 1,
      label: t('d9.resistance.kertu.label'),
      desc: t('d9.resistance.kertu.desc'),
      effects: { allies: 1, auditRisk: 5, flag: 'toendid_ajakirjanikule' },
      ifFlag: 'ajakirjanik_tuttav',
      minEvidence: 2,
    },
    {
      id: 'd9-lumi',
      hours: 0,
      label: t('d9.resistance.lumi.label'),
      desc: t('d9.resistance.lumi.desc'),
      cost: 15,
      effects: { listSize: 5, burnout: -2 },
    },
  ],
  eveningNote: t('d9.eveningNote'),
};

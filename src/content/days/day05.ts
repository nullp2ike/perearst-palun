import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, referralRequest, rxRenewal, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D4 } from './day04';

const ANTS: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7a2e2e', pale: true };

export const RULES_D5 = [
  ...RULES_D4,
  t('d5.rules.1'),
  t('d5.rules.2'),
  t('d5.rules.3'),
  t('d5.rules.4'),
  t('d5.rules.5'),
];

const MART: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#3c5a99' };
const HELJU: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#b5495b', glasses: true, pale: true };
const KERTU: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#2f2f2f', glasses: true };
const OSKAR: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#4b6b4b', pale: true };
const SIIRI: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#9a5fb0' };

export const day05: DayContent = {
  day: 5,
  date: '2026-12-18',
  weekday: t('d5.weekday'),
  newspaper: {
    masthead: t('d5.newspaper.masthead'),
    headline: t('d5.newspaper.headline'),
    sub: t('d5.newspaper.sub'),
    side: [
      t('d5.newspaper.side.0'),
      t('d5.newspaper.side.1'),
      t('d5.newspaper.side.2'),
      t('d5.newspaper.side.3'),
    ],
  },
  memoTitle: t('d5.memoTitle'),
  memo: [
    t('d5.memo.0'),
    t('d5.memo.1'),
    t('d5.memo.2'),
    t('d5.memo.3'),
    t('d5.memo.4'),
    t('d5.memo.5'),
  ],
  rules: RULES_D5,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd5-mart',
      name: 'Mart Õunap',
      look: MART,
      wants: t('d5.mart.wants'),
      maieHint: t('maie.hint.d5-mart'),
      lines: [
        { text: t('d5.mart.lines.0.text'), fact: 'mart.suda', factLabel: t('d5.mart.lines.0.factLabel') },
        { text: t('d5.mart.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Mart Õunap', sex: 'M', born: '1984-04-04', expires: '04.04.2029', photo: MART }),
        sickNote('Mart Õunap', t('d5.mart.documents.1.reason'), 3),
      ],
      digilugu: [{ date: '2026-12-11', text: t('d5.mart.digilugu.0.text'), fact: 'dl.mart' }],
      exam: {
        kraadiklaas: { result: t('d5.mart.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.mart.exam.stetoskoop.result'), fact: 'exam.suda' },
        vererohk: { result: t('d5.mart.exam.vererohk.result') },
      },
      discrepancies: [
        { facts: ['mart.suda', 'exam.suda'], question: t('d5.mart.discrepancies.0.question'), answer: t('d5.mart.discrepancies.0.answer') },
        { facts: ['mart.suda', 'dl.mart'], question: t('d5.mart.discrepancies.1.question'), answer: t('d5.mart.discrepancies.1.answer') },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d5.mart.followUps.0.question'), answer: t('d5.mart.followUps.0.answer'), value: 'abi' },
        { question: t('d5.mart.followUps.1.question'), answer: t('d5.mart.followUps.1.answer'), value: 'halb', effects: { auditRisk: 5 } },
        { question: t('d5.mart.followUps.2.question'), answer: t('d5.mart.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d5.mart.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d5.mart.reply.keeldu'), kiirabi: t('d5.mart.reply.kiirabi') },
    },
    {
      id: 'd5-helju',
      name: 'Helju Rebane',
      look: HELJU,
      wants: t('d5.helju.wants'),
      recurring: true,
      ifFlag: 'helju_leht', // 1. päeval sai lehe
      lines: [
        { text: t('d5.helju.lines.0.text') },
        { text: t('d5.helju.lines.1.text') },
        { text: t('d5.helju.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Helju Rebane', sex: 'N', born: '1961-10-09', expires: '23.01.2028', photo: { ...HELJU, pale: false } }),
        sickNote('Helju Rebane', t('d5.helju.documents.1.reason'), 5),
      ],
      digilugu: [{ date: '2026-12-14', text: t('d5.helju.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.helju.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.helju.exam.stetoskoop.result') },
        vererohk: { result: t('d5.helju.exam.vererohk.result') },
        spaatel: { result: t('d5.helju.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d5.helju.followUps.0.question'), answer: t('d5.helju.followUps.0.answer'), value: 'halb', effects: { burnout: 4 } },
        { question: t('d5.helju.followUps.1.question'), answer: t('d5.helju.followUps.1.answer'), value: 'tühi' },
        { question: t('d5.helju.followUps.2.question'), answer: t('d5.helju.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d5.helju.wrongReason'),
      onCorrect: { listSize: 10 },
      onWrong: { listSize: -25 },
      reply: { kinnita: t('d5.helju.reply.kinnita') },
    },
    {
      id: 'd5-helju-uus',
      name: 'Helju Rebane',
      look: HELJU,
      wants: t('d5.helju.wants'),
      recurring: true,
      ifNotFlag: 'helju_leht', // 1. päeval jäi lehest ilma (või ei jõudnud vastuvõtule)
      lines: [
        { text: t('d5.helju_uus.lines.0.text') },
        { text: t('d5.helju.lines.1.text') },
        { text: t('d5.helju.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Helju Rebane', sex: 'N', born: '1961-10-09', expires: '23.01.2028', photo: { ...HELJU, pale: false } }),
        sickNote('Helju Rebane', t('d5.helju.documents.1.reason'), 5),
      ],
      digilugu: [{ date: '2026-03-02', text: t('d5.helju_uus.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.helju.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.helju.exam.stetoskoop.result') },
        vererohk: { result: t('d5.helju.exam.vererohk.result') },
        spaatel: { result: t('d5.helju.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d5.helju.followUps.0.question'), answer: t('d5.helju.followUps.0.answer'), value: 'halb', effects: { burnout: 4 } },
        { question: t('d5.helju.followUps.1.question'), answer: t('d5.helju.followUps.1.answer'), value: 'tühi' },
        { question: t('d5.helju.followUps.2.question'), answer: t('d5.helju.followUps.2.answerUus'), value: 'abi' },
      ],
      wrongReason: t('d5.helju_uus.wrongReason'),
      onCorrect: { listSize: 10 },
      onWrong: { listSize: -25 },
      reply: { kinnita: t('d5.helju.reply.kinnita') },
    },
    {
      // Kindlustuseta, aga erakorraline: kiirabi on kõigile.
      id: 'd5-ants',
      name: 'Ants Mägi',
      look: ANTS,
      wants: t('d5.ants.wants'),
      lines: [
        { text: t('d5.ants.lines.0.text') },
        { text: t('d5.ants.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ants Mägi', sex: 'M', born: '1961-02-27', expires: '14.06.2027', photo: { ...ANTS, pale: false } }),
        rxRenewal('Ants Mägi', t('d5.ants.documents.1.drug')),
      ],
      uninsuredSince: '2026-09-01',
      digilugu: [],
      exam: {
        kraadiklaas: { result: t('d5.ants.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.ants.exam.stetoskoop.result') },
        vererohk: { result: t('d5.ants.exam.vererohk.result') },
        spaatel: { result: t('d5.ants.exam.spaatel.result') },
      },
      correct: ['kiirabi'],
      auditTool: 'stetoskoop',
      diagnosis: 'infarkt',
      followUps: [
        { question: t('d5.ants.followUps.0.question'), answer: t('d5.ants.followUps.0.answer'), value: 'abi' },
        { question: t('d5.ants.followUps.1.question'), answer: t('d5.ants.followUps.1.answer'), value: 'tühi' },
        { question: t('d5.ants.followUps.2.question'), answer: t('d5.ants.followUps.2.answer'), value: 'halb', effects: { burnout: 4 } },
      ],
      wrongReason: t('d5.ants.wrongReason'),
      onCorrect: { flag: 'ants_paastetud', listSize: 5 },
      onWrong: { flag: 'ants_suri', listSize: -20, burnout: 10 },
      reply: { kiirabi: t('d5.ants.reply.kiirabi'), keeldu: t('d5.ants.reply.keeldu'), kinnita: t('d5.ants.reply.kinnita') },
    },
    {
      id: 'd5-kertu',
      name: 'Kertu Ploom',
      look: KERTU,
      wants: t('d5.kertu.wants'),
      lines: [
        { text: t('d5.kertu.lines.0.text') },
        { text: t('d5.kertu.lines.1.text') },
        { text: t('d5.kertu.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Kertu Ploom', sex: 'N', born: '1994-11-23', expires: '03.03.2032', photo: KERTU }),
        sickNote('Kertu Ploom', t('d5.kertu.documents.1.reason'), 2),
      ],
      digilugu: [{ date: '2026-04-02', text: t('d5.kertu.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.kertu.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.kertu.exam.stetoskoop.result') },
        spaatel: { result: t('d5.kertu.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d5.kertu.followUps.0.question'), answer: t('d5.kertu.followUps.0.answer'), value: 'tühi' },
        { question: t('d5.kertu.followUps.1.question'), answer: t('d5.kertu.followUps.1.answer'), value: 'halb', effects: { auditRisk: 5 } },
        { question: t('d5.kertu.followUps.2.question'), answer: t('d5.kertu.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d5.kertu.wrongReason'),
      onCorrect: { flag: 'ajakirjanik_tuttav' },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d5.kertu.reply.kinnita') },
    },
    {
      id: 'd5-oskar',
      name: 'Oskar Parts',
      look: OSKAR,
      wants: t('d5.oskar.wants'),
      lines: [
        { text: t('d5.oskar.lines.0.text') },
        { text: t('d5.oskar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Oskar Parts', sex: 'M', born: '1959-02-26', expires: '05.10.2027', photo: { ...OSKAR, pale: false } }),
        sickNote('Oskar Parts', t('d5.oskar.documents.1.reason'), 7),
      ],
      digilugu: [{ date: '2026-12-02', text: t('d5.oskar.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.oskar.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.oskar.exam.stetoskoop.result') },
        vererohk: { result: t('d5.oskar.exam.vererohk.result') },
        spaatel: { result: t('d5.oskar.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d5.oskar.followUps.0.question'), answer: t('d5.oskar.followUps.0.answer'), value: 'abi' },
        { question: t('d5.oskar.followUps.1.question'), answer: t('d5.oskar.followUps.1.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('d5.oskar.followUps.2.question'), answer: t('d5.oskar.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d5.oskar.wrongReason'),
      onWrong: { listSize: -15, burnout: 6 },
      reply: { saatekiri: t('d5.oskar.reply.saatekiri') },
    },
    {
      id: 'd5-siiri',
      acute: true,
      name: 'Siiri Kuldkepp',
      look: SIIRI,
      wants: t('d5.siiri.wants'),
      lines: [
        { text: t('d5.siiri.lines.0.text') },
        { text: t('d5.siiri.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Siiri Kuldkepp', sex: 'N', born: '1987-08-30', expires: '12.12.2030', photo: SIIRI }),
        rxRenewal(t('d5.siiri.documents.1.name'), t('d5.siiri.documents.1.drug')),
      ],
      digilugu: [{ date: '2026-02-14', text: t('d5.siiri.digilugu.0.text') }],
      correct: ['keeldu'],
      followUps: [
        { question: t('d5.siiri.followUps.0.question'), answer: t('d5.siiri.followUps.0.answer'), value: 'tühi' },
        { question: t('d5.siiri.followUps.1.question'), answer: t('d5.siiri.followUps.1.answer'), value: 'abi' },
        { question: t('d5.siiri.followUps.2.question'), answer: t('d5.siiri.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('d5.siiri.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('d5.siiri.reply.keeldu') },
    },
    {
      id: 'd5-kristjan',
      // Kuupäev digiloos ei tee muret ägedaks.
      acute: false,
      name: `Kristjan (${t('art.mega')})`,
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#e0218a', glasses: true },
      wants: t('d5.kristjan.wants'),
      lines: [
        { text: t('d5.kristjan.lines.0.text') },
        { text: t('d5.kristjan.lines.1.text') },
        { text: t('d5.kristjan.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Kristjan Kask-Kuld', sex: 'M', born: '1996-03-03', expires: '03.03.2031', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#e0218a', glasses: true } }),
        referralRequest('Kristjan Kask-Kuld', t('d5.kristjan.documents.1.to'), t('d5.kristjan.documents.1.reason')),
      ],
      digilugu: [{ date: '2026-12-17', text: t('d5.kristjan.digilugu.0.text') }],
      exam: {
        vererohk: { result: t('d5.kristjan.exam.vererohk.result') },
        stetoskoop: { result: t('d5.kristjan.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d5.kristjan.followUps.0.question'), answer: t('d5.kristjan.followUps.0.answer'), value: 'halb', effects: { auditRisk: 5 } },
        { question: t('d5.kristjan.followUps.1.question'), answer: t('d5.kristjan.followUps.1.answer'), value: 'abi' },
        { question: t('d5.kristjan.followUps.2.question'), answer: t('d5.kristjan.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d5.kristjan.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d5.kristjan.reply.keeldu') },
    },
  ],
  calls: [
    {
      atMinute: 260,
      keeps: 'juhatus',
      caller: t('d5.calls.0.caller'),
      topic: t('d5.calls.0.topic'),
      text: t('d5.calls.0.text'),
      options: [
        { label: t('d5.calls.0.options.0.label'), reply: t('d5.calls.0.options.0.reply'), ending: 'loobusid', effects: { money: 85000 } },
        { label: t('d5.calls.0.options.1.label'), reply: t('d5.calls.0.options.1.reply'), effects: { flag: 'loobumine_kaalumisel', auditRisk: 5 } },
        { label: t('d5.calls.0.options.2.label'), reply: t('d5.calls.0.options.2.reply'), effects: { flag: 'keeldus_loobumast', burnout: -5 } },
      ],
      ignore: { note: t('d5.calls.0.ignore.note'), effects: { flag: 'loobumine_kaalumisel' } },
      cost: 10,
    },
    {
      atMinute: 380,
      caller: t('d5.calls.1.caller'),
      topic: t('d5.calls.1.topic'),
      text: t('d5.calls.1.text'),
      options: [
        { label: t('d5.calls.1.options.0.label'), reply: t('d5.calls.1.options.0.reply'), effects: { allies: 1, flag: 'leida_liitlane' }, promise: 'leida_toendid' },
        { label: t('d5.calls.1.options.1.label'), reply: t('d5.calls.1.options.1.reply') },
      ],
      ignore: { note: t('d5.calls.1.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd5-ajakirjanik',
      hours: 1,
      label: t('d5.resistance.ajakirjanik.label'),
      desc: t('d5.resistance.ajakirjanik.desc'),
      effects: { allies: 1, auditRisk: 5, flag: 'toendid_ajakirjanikule' },
      ifFlag: 'ajakirjanik_tuttav', // Kertu andis oma numbri
      minEvidence: 1,
    },
    {
      id: 'd5-leida',
      hours: 3,
      saturday: true,
      label: t('d5.resistance.leida.label'),
      desc: t('d5.resistance.leida.desc'),
      effects: { allies: 1, burnout: 12 },
      ifFlag: 'leida_liitlane', // vastasid Leida kõnele jaatavalt
    },
  ],
  eveningNote: t('d5.eveningNote'),
};

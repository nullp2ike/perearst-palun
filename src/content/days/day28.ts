import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D27 } from './day27';

export const RULES_D28 = [
  ...RULES_D27,
  t('d28.rules.1'),
  t('d28.rules.2'),
  t('d28.rules.3'),
];

const HILJA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#a29bfe', glasses: true };
const TOIVO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#4b5d67' };
const VALTER: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#556b2f', pale: true };
const KERSTI: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#00cec9' };
const MART: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#0984e3' };

const TIIA: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#e17055' };
const HELMI: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#74b9ff', glasses: true };
const HANNA: Look = { sex: 'N', age: 'teismeline', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#dfe6e9', pale: true };

const HARRI: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#7d6608', pale: true };

export const day28: DayContent = {
  day: 28,
  date: '2027-01-27',
  weekday: t('d28.weekday'),
  newspaper: {
    masthead: t('d28.newspaper.masthead'),
    headline: t('d28.newspaper.headline'),
    sub: t('d28.newspaper.sub'),
    side: [
      t('d28.newspaper.side.0'),
      t('d28.newspaper.side.1'),
      t('d28.newspaper.side.2'),
      t('d28.newspaper.side.3'),
    ],
  },
  memoTitle: t('d28.memoTitle'),
  memo: [
    t('d28.memo.0'),
    t('d28.memo.1'),
    t('d28.memo.2'),
  ],
  rules: RULES_D28,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin', 'kurnatus', 'arevus', 'psyyhika'],
  budget: true,
  patients: [
    {
      id: 'd28-hilja',
      name: 'Hilja Kuusik',
      look: HILJA,
      wants: t('d28.hilja.wants'),
      lines: [
        { text: t('d28.hilja.lines.0.text') },
        { text: t('d28.hilja.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Hilja Kuusik', sex: 'N', born: '1947-11-02', expires: '14.04.2028', photo: photoOf(HILJA) }),
        { kind: 'retsept', title: t('d28.hilja.documents.1.title'), fields: [{ label: t('d28.hilja.documents.1.fields.0.label'), value: t('d28.hilja.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d28.hilja.documents.1.fields.1.label'), value: t('d28.hilja.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d28.hilja.documents.1.fields.2.label'), value: t('d28.hilja.documents.1.fields.2.value') }, { label: t('d28.hilja.documents.1.fields.3.label'), value: t('d28.hilja.documents.1.fields.3.value') }] },
      ],
      digilugu: [
        { date: '2024-03-18', text: t('d28.hilja.digilugu.0.text'), fact: 'dl.varfariin' },
        { date: '2026-12-01', text: t('d28.hilja.digilugu.1.text') },
      ],
      exam: {
        vererohk: { result: t('d28.hilja.exam.vererohk.result') },
        kraadiklaas: { result: t('d28.hilja.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d28.hilja.followUps.0.question'), answer: t('d28.hilja.followUps.0.answer'), value: 'abi' },
        { question: t('d28.hilja.followUps.1.question'), answer: t('d28.hilja.followUps.1.answer'), value: 'abi' },
        { question: t('d28.hilja.followUps.2.question'), answer: t('d28.hilja.followUps.2.answer'), value: 'abi' },
      ],
      ai: { text: t('d28.hilja.ai'), stamp: 'keeldu' },
      wrongReason: t('d28.hilja.wrongReason'),
      onWrong: { auditRisk: 10, listSize: -5 },
      reply: { keeldu: t('d28.hilja.reply.keeldu') },
    },
    {
      id: 'd28-toivo',
      name: 'Toivo Laht',
      look: TOIVO,
      wants: t('d28.toivo.wants'),
      remote: { text: t('d28.toivo.remote') },
      lines: [
        { text: t('d28.toivo.lines.0.text') },
        { text: t('d28.toivo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Toivo Laht', sex: 'M', born: '1964-06-14', expires: '27.02.2029', photo: photoOf(TOIVO) }),
        { kind: 'retsept', title: t('d28.toivo.documents.1.title'), fields: [{ label: t('d28.toivo.documents.1.fields.0.label'), value: t('d28.toivo.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d28.toivo.documents.1.fields.1.label'), value: t('d28.toivo.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d28.toivo.documents.1.fields.2.label'), value: t('d28.toivo.documents.1.fields.2.value') }, { label: t('d28.toivo.documents.1.fields.3.label'), value: t('d28.toivo.documents.1.fields.3.value') }] },
      ],
      digilugu: [
        { date: '2025-02-10', text: t('d28.toivo.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('d28.toivo.exam.vererohk.result') },
        kraadiklaas: { result: t('d28.toivo.exam.kraadiklaas.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d28.toivo.followUps.0.question'), answer: t('d28.toivo.followUps.0.answer'), value: 'tühi' },
        { question: t('d28.toivo.followUps.1.question'), answer: t('d28.toivo.followUps.1.answer'), value: 'tühi' },
        { question: t('d28.toivo.followUps.2.question'), answer: t('d28.toivo.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d28.toivo.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d28.toivo.reply.kinnita'), keeldu: t('d28.toivo.reply.keeldu') },
    },
    {
      id: 'd28-valter',
      acute: true,
      name: 'Valter Piir',
      look: VALTER,
      wants: t('d28.valter.wants'),
      remote: { text: t('d28.valter.remote') },
      lines: [
        { text: t('d28.valter.lines.0.text') },
        { text: t('d28.valter.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Valter Piir', sex: 'M', born: '1955-09-19', expires: '03.09.2028', photo: photoOf(VALTER) }),
        { kind: 'retsept', title: t('d28.valter.documents.1.title'), fields: [{ label: t('d28.valter.documents.1.fields.0.label'), value: t('d28.valter.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d28.valter.documents.1.fields.1.label'), value: t('d28.valter.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d28.valter.documents.1.fields.2.label'), value: t('d28.valter.documents.1.fields.2.value') }, { label: t('d28.valter.documents.1.fields.3.label'), value: t('d28.valter.documents.1.fields.3.value') }] },
      ],
      digilugu: [
        { date: '2026-11-20', text: t('d28.valter.digilugu.0.text'), fact: 'dl.zopiklon' },
      ],
      exam: {
        stetoskoop: { result: t('d28.valter.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d28.valter.exam.kraadiklaas.result') },
        pulsoks: { result: t('d28.valter.exam.pulsoks.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d28.valter.followUps.0.question'), answer: t('d28.valter.followUps.0.answer'), value: 'tühi' },
        { question: t('d28.valter.followUps.1.question'), answer: t('d28.valter.followUps.1.answer'), value: 'abi' },
        { question: t('d28.valter.followUps.2.question'), answer: t('d28.valter.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d28.valter.ai'), stamp: 'keeldu' },
      wrongReason: t('d28.valter.wrongReason'),
      onWrong: { auditRisk: 10, listSize: -5 },
      reply: { keeldu: t('d28.valter.reply.keeldu') },
    },
    {
      // Insuldiriski skoor 1 (reegel päevast 12): otsustab verejooksu oht digiloos. Kiri seda ei ütle.
      id: 'd28-rudolf',
      name: 'Rudolf Mesipuu',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#c9a227', beard: true },
      wants: t('d28.rudolf.wants'),
      remote: { text: t('d28.rudolf.remote') },
      lines: [{ text: t('d28.rudolf.lines.0.text') }, { text: t('d28.rudolf.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2024-04-16', text: t('d28.rudolf.digilugu.0') },
        { date: '2026-10-05', text: t('d28.rudolf.digilugu.1') },
        { date: '2027-01-25', text: t('d28.rudolf.digilugu.2'), fact: 'dl.ekg' },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d28.rudolf.wrongReason'),
      onWrong: { listSize: -5, auditRisk: 6 },
      reply: { keeldu: t('d28.rudolf.reply.keeldu'), kinnita: t('d28.rudolf.reply.kinnita') },
    },
    {
      id: 'd28-kersti',
      name: 'Kersti Lind',
      look: KERSTI,
      wants: t('d28.kersti.wants'),
      lines: [
        { text: t('d28.kersti.lines.0.text') },
        { text: t('d28.kersti.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kersti Lind', sex: 'N', born: '1980-02-26', expires: '18.08.2030', photo: photoOf(KERSTI) }),
        { kind: 'avaldus', title: t('d28.kersti.documents.1.title'), fields: [{ label: t('d28.kersti.documents.1.fields.0.label'), value: t('d28.kersti.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d28.kersti.documents.1.fields.1.label'), value: t('d28.kersti.documents.1.fields.1.value'), fact: 'avaldus.too' }, { label: t('d28.kersti.documents.1.fields.2.label'), value: t('d28.kersti.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' }] },
      ],
      exam: {
        kraadiklaas: { result: t('d28.kersti.exam.kraadiklaas.result') },
        vererohk: { result: t('d28.kersti.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d28.kersti.followUps.0.question'), answer: t('d28.kersti.followUps.0.answer'), value: 'tühi' },
        { question: t('d28.kersti.followUps.1.question'), answer: t('d28.kersti.followUps.1.answer'), value: 'tühi' },
        { question: t('d28.kersti.followUps.2.question'), answer: t('d28.kersti.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d28.kersti.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d28.kersti.reply.kinnita'), keeldu: t('d28.kersti.reply.keeldu') },
    },
    {
      id: 'd28-harri',
      name: 'Harri Teras',
      look: HARRI,
      wants: t('d28.harri.wants'),
      lines: [
        { text: t('d28.harri.lines.0.text') },
        { text: t('d28.harri.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Harri Teras', sex: 'M', born: '1957-10-01', expires: '11.06.2029', photo: photoOf(HARRI) }),
        rxRequest('Harri Teras', t('d28.harri.drug'), t('d28.harri.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d28.harri.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d28.harri.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d28.harri.exam.stetoskoop.result') },
        pulsoks: { result: t('d28.harri.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['kiirabi'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d28.harri.followUps.0.question'), answer: t('d28.harri.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d28.harri.followUps.1.question'), answer: t('d28.harri.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d28.harri.followUps.2.question'), answer: t('d28.harri.followUps.2.answer'), value: 'tühi' },
      ],
      onCorrect: { burnout: -3 },
      wrongReason: t('d28.harri.wrongReason'),
      onWrong: { listSize: -15, burnout: 10, auditRisk: 8 },
      reply: { kiirabi: t('d28.harri.reply.kiirabi'), kinnita: t('d28.harri.reply.kinnita'), keeldu: t('d28.harri.reply.keeldu') },
    },
    {
      id: 'd28-tiia',
      name: 'Tiia Pärtel',
      look: TIIA,
      wants: t('d28.tiia.wants'),
      lines: [{ text: t('d28.tiia.lines.0.text') }, { text: t('d28.tiia.lines.1.text') }],
      documents: [
        idCard({ name: 'Tiia Pärtel', sex: 'N', born: '1972-05-30', expires: '11.06.2029', photo: photoOf(TIIA) }),
        { kind: 'retsept', title: t('d28.tiia.documents.1.title'), fields: [{ label: t('doc.patient'), value: 'Tiia Pärtel', fact: 'avaldus.nimi' }, { label: t('doc.drug'), value: t('d28.tiia.documents.1.drug'), fact: 'retsept.ravim' }, { label: t('d28.tiia.documents.1.reasonLabel'), value: t('d28.tiia.documents.1.reason') }] },
      ],
      digilugu: [
        { date: '2026-09-14', text: t('d28.tiia.digilugu.0.text'), fact: 'dl.glukoos' },
        { date: '2026-09-14', text: t('d28.tiia.digilugu.1.text') },
      ],
      exam: {
        vererohk: { result: t('d28.tiia.exam.vererohk.result') },
        kraadiklaas: { result: t('d28.tiia.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d28.tiia.followUps.0.question'), answer: t('d28.tiia.followUps.0.answer'), value: 'abi' },
        { question: t('d28.tiia.followUps.1.question'), answer: t('d28.tiia.followUps.1.answer'), value: 'tühi' },
        { question: t('d28.tiia.followUps.2.question'), answer: t('d28.tiia.followUps.2.answer'), value: 'tühi' },
      ],
      hesitant: {
        topic: 'toitumine',
        worry: t('d28.tiia.counsel.worry'),
        flag: 'noustatud_tiia',
        options: [
          { text: t('d28.tiia.counsel.0.text'), reply: t('d28.tiia.counsel.0.reply'), result: 'veendunud' },
          { text: t('d28.tiia.counsel.1.text'), reply: t('d28.tiia.counsel.1.reply'), result: 'arritatud', effects: { listSize: -3 } },
          { text: t('d28.tiia.counsel.2.text'), reply: t('d28.tiia.counsel.2.reply'), result: 'neutraalne' },
        ],
      },
      wrongReason: t('d28.tiia.wrongReason'),
      onWrong: { auditRisk: 4 },
      reply: { keeldu: t('d28.tiia.reply.keeldu'), kinnita: t('d28.tiia.reply.kinnita') },
    },
    {
      id: 'd28-helmi',
      name: 'Helmi Kütt',
      look: HELMI,
      companion: t('d28.helmi.companion'),
      wants: t('d28.helmi.wants'),
      lines: [
        { text: t('d28.helmi.lines.0.text') },
        { text: t('d28.helmi.lines.1.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Helmi Kütt', sex: 'N', born: '1940-11-03', expires: '05.06.2029', photo: photoOf(HELMI) }),
        { kind: 'muu', title: t('d28.helmi.documents.1.title'), fields: [{ label: t('d28.helmi.documents.1.fields.0.label'), value: t('d28.helmi.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d28.helmi.documents.1.fields.1.label'), value: t('d28.helmi.documents.1.fields.1.value'), fact: 'malu.sonad' }, { label: t('d28.helmi.documents.1.fields.2.label'), value: t('d28.helmi.documents.1.fields.2.value'), fact: 'malu.kell' }, { label: t('d28.helmi.documents.1.fields.3.label'), value: t('d28.helmi.documents.1.fields.3.value') }] },
      ],
      digilugu: [
        { date: '2026-11-20', text: t('d28.helmi.digilugu.0.text'), fact: 'dl.analuus' },
      ],
      exam: {
        vererohk: { result: t('d28.helmi.exam.vererohk.result') },
        kraadiklaas: { result: t('d28.helmi.exam.kraadiklaas.result') },
        pulsoks: { result: t('d28.helmi.exam.pulsoks.result') },
      },
      correct: ['saatekiri'],
      referral: 'eriarst',
      diagnosis: 'psyyhika',
      condition: 'dementsus',
      followUps: [
        { question: t('d28.helmi.followUps.0.question'), answer: t('d28.helmi.followUps.0.answer'), value: 'abi', byPatient: true },
        { question: t('d28.helmi.followUps.1.question'), answer: t('d28.helmi.followUps.1.answer'), value: 'abi' },
        { question: t('d28.helmi.followUps.2.question'), answer: t('d28.helmi.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d28.helmi.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('d28.helmi.reply.saatekiri'), kinnita: t('d28.helmi.reply.kinnita'), keeldu: t('d28.helmi.reply.keeldu') },
    },
    {
      id: 'd28-hanna',
      name: 'Hanna Toomik',
      look: HANNA,
      companion: t('d28.hanna.companion'),
      wants: t('d28.hanna.wants'),
      lines: [
        { text: t('d28.hanna.lines.0.text'), byPatient: true },
        { text: t('d28.hanna.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Hanna Toomik', sex: 'N', born: '2010-09-14', expires: '14.09.2030', photo: photoOf(HANNA) }),
        { kind: 'muu', title: t('d28.hanna.documents.1.title'), fields: [{ label: t('d28.hanna.documents.1.fields.0.label'), value: t('d28.hanna.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d28.hanna.documents.1.fields.1.label'), value: t('d28.hanna.documents.1.fields.1.value') }, { label: t('d28.hanna.documents.1.fields.2.label'), value: t('d28.hanna.documents.1.fields.2.value') }, { label: t('d28.hanna.documents.1.fields.3.label'), value: t('d28.hanna.documents.1.fields.3.value'), fact: 'kaal.nyyd' }] },
      ],
      digilugu: [
        { date: '2026-05-12', text: t('d28.hanna.digilugu.0.text'), fact: 'kaal.enne' },
      ],
      exam: {
        vererohk: { result: t('d28.hanna.exam.vererohk.result'), fact: 'exam.pulss' },
        kraadiklaas: { result: t('d28.hanna.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d28.hanna.exam.stetoskoop.result') },
      },
      correct: ['saatekiri'],
      referral: 'eriarst',
      diagnosis: 'psyyhika',
      condition: 'soomishaire',
      followUps: [
        { question: t('d28.hanna.followUps.0.question'), answer: t('d28.hanna.followUps.0.answer'), value: 'abi', byPatient: true },
        { question: t('d28.hanna.followUps.1.question'), answer: t('d28.hanna.followUps.1.answer'), value: 'abi', byPatient: true },
        { question: t('d28.hanna.followUps.2.question'), answer: t('d28.hanna.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d28.hanna.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { saatekiri: t('d28.hanna.reply.saatekiri'), kinnita: t('d28.hanna.reply.kinnita'), keeldu: t('d28.hanna.reply.keeldu') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd28-mart',
      name: 'Mart Kaljuste',
      look: MART,
      wants: t('d28.mart.wants'),
      lines: [
        { text: t('d28.mart.lines.0.text') },
        { text: t('d28.mart.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Mart Kaljuste', sex: 'M', born: '1988-07-11', expires: '09.03.2031', photo: photoOf(MART) }),
        { kind: 'muu', title: t('d28.mart.documents.1.title'), fields: [{ label: t('d28.mart.documents.1.fields.0.label'), value: t('d28.mart.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d28.mart.documents.1.fields.1.label'), value: t('d28.mart.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d28.mart.documents.1.fields.2.label'), value: t('d28.mart.documents.1.fields.2.value') }, { label: t('d28.mart.documents.1.fields.3.label'), value: t('d28.mart.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d28.mart.documents.1.fields.4.label'), value: t('d28.mart.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Mart Kaljuste', t('d28.mart.documents.2.reason'), 14),
      ],
      exam: {
        vererohk: { result: t('d28.mart.exam.vererohk.result') },
        kraadiklaas: { result: t('d28.mart.exam.kraadiklaas.result') },
        pulsoks: { result: t('d28.mart.exam.pulsoks.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d28.mart.followUps.0.question'), answer: t('d28.mart.followUps.0.answer'), value: 'tühi' },
        { question: t('d28.mart.followUps.1.question'), answer: t('d28.mart.followUps.1.answer'), value: 'tühi' },
        { question: t('d28.mart.followUps.2.question'), answer: t('d28.mart.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d28.mart.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d28.mart.reply.keeldu') },
    },
  ],
  calls: [
    {
      ifFlag: 'artikkel_ilmus',
      atMinute: 220,
      caller: t('d28.calls.0.caller'),
      topic: t('d28.calls.0.topic'),
      text: t('d28.calls.0.text'),
      options: [
        { label: t('d28.calls.0.options.0.label'), reply: t('d28.calls.0.options.0.reply'), effects: { flag: 'artikkel_teine', burnout: 2 } },
        { label: t('d28.calls.0.options.1.label'), reply: t('d28.calls.0.options.1.reply') },
      ],
      ignore: { note: t('d28.calls.0.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd28-apteekrid',
      hours: 1,
      label: t('d28.resistance.apteekrid.label'),
      desc: t('d28.resistance.apteekrid.desc'),
      cost: 8,
      effects: { allies: 1, listSize: 5 },
    },
  ],
  poaching: 25,
  epidemicPay: 25,
  eveningNote: t('d28.eveningNote'),
};

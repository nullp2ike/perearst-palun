import { t } from '../../i18n';
import { FLU_POSITIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D25 } from './day25';

export const RULES_D26 = [
  ...RULES_D25,
  t('d26.rules.1'),
  t('d26.rules.2'),
  t('d26.rules.3'),
  t('d26.rules.4'),
];

const KAIRE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#6c5ce7', pale: true };
const RAUNO: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#e0218a' };
const MIHKEL: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#636e72', pale: true };
const INGRID: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#00b894' };
const LEELO: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'nutt', shirt: '#81ecec', pale: true };
const EERIK: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#0984e3', pale: true };

export const day26: DayContent = {
  day: 26,
  date: '2027-01-25',
  weekday: t('d26.weekday'),
  newspaper: {
    masthead: t('d26.newspaper.masthead'),
    headline: t('d26.newspaper.headline'),
    sub: t('d26.newspaper.sub'),
    side: [
      t('d26.newspaper.side.0'),
      t('d26.newspaper.side.1'),
      t('d26.newspaper.side.2'),
      t('d26.newspaper.side.3'),
    ],
  },
  memoTitle: t('d26.memoTitle'),
  memo: [
    t('d26.memo.0'),
    t('d26.memo.4'),
    t('d26.memo.1'),
    t('d26.memo.2'),
    t('d26.memo.3'),
    t('d26.memo.5'),
    t('d26.memo.6'),
  ],
  rules: RULES_D26,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin', 'kurnatus', 'arevus', 'psyyhika'],
  budget: true,
  patients: [
    {
      id: 'd26-kaire',
      name: 'Kaire Lepasaar',
      look: KAIRE,
      wants: t('d26.kaire.wants'),
      lines: [
        { text: t('d26.kaire.lines.0.text') },
        { text: t('d26.kaire.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kaire Lepasaar', sex: 'N', born: '1978-03-12', expires: '04.11.2029', photo: photoOf(KAIRE) }),
        { kind: 'muu', title: t('d26.kaire.documents.1.title'), fields: [{ label: t('d26.kaire.documents.1.fields.0.label'), value: t('d26.kaire.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d26.kaire.documents.1.fields.1.label'), value: t('d26.kaire.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d26.kaire.documents.1.fields.2.label'), value: t('d26.kaire.documents.1.fields.2.value') }, { label: t('d26.kaire.documents.1.fields.3.label'), value: t('d26.kaire.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d26.kaire.documents.1.fields.4.label'), value: t('d26.kaire.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Kaire Lepasaar', t('d26.kaire.documents.2.reason'), 14),
      ],
      exam: {
        vererohk: { result: t('d26.kaire.exam.vererohk.result') },
        kraadiklaas: { result: t('d26.kaire.exam.kraadiklaas.result') },
        pulsoks: { result: t('d26.kaire.exam.pulsoks.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'kurnatus',
      followUps: [
        { question: t('d26.kaire.followUps.0.question'), answer: t('d26.kaire.followUps.0.answer'), value: 'abi' },
        { question: t('d26.kaire.followUps.1.question'), answer: t('d26.kaire.followUps.1.answer'), value: 'abi' },
        { question: t('d26.kaire.followUps.2.question'), answer: t('d26.kaire.followUps.2.answer'), value: 'tühi' },
      ],
      condition: 'depressioon',
      wrongReason: t('d26.kaire.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { saatekiri: t('d26.kaire.reply.saatekiri'), kinnita: t('d26.kaire.reply.kinnita'), keeldu: t('d26.kaire.reply.keeldu') },
    },
    {
      id: 'd26-rauno',
      name: 'Rauno Kask',
      look: { ...RAUNO, pale: true },
      wants: t('d26.rauno.wants'),
      lines: [
        { text: t('d26.rauno.lines.0.text') },
        { text: t('d26.rauno.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rauno Kask', sex: 'M', born: '1995-09-06', expires: '18.03.2031', photo: photoOf(RAUNO) }),
        { kind: 'muu', title: t('d26.rauno.documents.1.title'), fields: [{ label: t('d26.rauno.documents.1.fields.0.label'), value: t('d26.rauno.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d26.rauno.documents.1.fields.1.label'), value: t('d26.rauno.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d26.rauno.documents.1.fields.2.label'), value: t('d26.rauno.documents.1.fields.2.value') }, { label: t('d26.rauno.documents.1.fields.3.label'), value: t('d26.rauno.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d26.rauno.documents.1.fields.4.label'), value: t('d26.rauno.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Rauno Kask', t('d26.rauno.documents.2.reason'), 14),
      ],
      exam: {
        vererohk: { result: t('d26.rauno.exam.vererohk.result') },
        kraadiklaas: { result: t('d26.rauno.exam.kraadiklaas.result') },
        pulsoks: { result: t('d26.rauno.exam.pulsoks.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d26.rauno.followUps.0.question'), answer: t('d26.rauno.followUps.0.answer'), value: 'tühi' },
        { question: t('d26.rauno.followUps.1.question'), answer: t('d26.rauno.followUps.1.answer'), value: 'tühi' },
        { question: t('d26.rauno.followUps.2.question'), answer: t('d26.rauno.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d26.rauno.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d26.rauno.reply.keeldu') },
    },
    {
      id: 'd26-mihkel',
      name: 'Mihkel Aru',
      look: MIHKEL,
      maieNote: t('d26.mihkel.maie'),
      wants: t('d26.mihkel.wants'),
      lines: [
        { text: t('d26.mihkel.lines.0.text') },
        { text: t('d26.mihkel.lines.1.text'), fact: 'mihkel.hasti', factLabel: t('d26.mihkel.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Mihkel Aru', sex: 'M', born: '2002-05-27', expires: '01.08.2031', photo: photoOf(MIHKEL) }),
        { kind: 'muu', title: t('d26.mihkel.documents.1.title'), fields: [{ label: t('d26.mihkel.documents.1.fields.0.label'), value: t('d26.mihkel.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d26.mihkel.documents.1.fields.1.label'), value: t('d26.mihkel.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d26.mihkel.documents.1.fields.2.label'), value: t('d26.mihkel.documents.1.fields.2.value') }, { label: t('d26.mihkel.documents.1.fields.3.label'), value: t('d26.mihkel.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d26.mihkel.documents.1.fields.4.label'), value: t('d26.mihkel.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Mihkel Aru', t('d26.mihkel.documents.2.reason'), 3),
      ],
      exam: {
        vererohk: { result: t('d26.mihkel.exam.vererohk.result') },
        kraadiklaas: { result: t('d26.mihkel.exam.kraadiklaas.result') },
        pulsoks: { result: t('d26.mihkel.exam.pulsoks.result') },
      },
      discrepancies: [
        { facts: ['mihkel.hasti', 'estq.suits'], question: t('d26.mihkel.discrepancies.0.question'), answer: t('d26.mihkel.discrepancies.0.answer') },
      ],
      correct: ['kiirabi'],
      diagnosis: 'kurnatus',
      followUps: [
        { question: t('d26.mihkel.followUps.0.question'), answer: t('d26.mihkel.followUps.0.answer'), value: 'abi' },
        { question: t('d26.mihkel.followUps.1.question'), answer: t('d26.mihkel.followUps.1.answer'), value: 'abi' },
        { question: t('d26.mihkel.followUps.2.question'), answer: t('d26.mihkel.followUps.2.answer'), value: 'abi' },
      ],
      ai: { text: t('d26.mihkel.ai'), stamp: 'kinnita', diagnosis: 'kurnatus' },
      condition: 'suitsiid',
      wrongReason: t('d26.mihkel.wrongReason'),
      onCorrect: { flag: 'mihkel_abi' },
      onWrong: { listSize: -15, burnout: 12 },
      reply: { saatekiri: t('d26.mihkel.reply.saatekiri'), kiirabi: t('d26.mihkel.reply.kiirabi'), kinnita: t('d26.mihkel.reply.kinnita'), keeldu: t('d26.mihkel.reply.keeldu') },
    },
    {
      id: 'd26-ingrid',
      name: 'Ingrid Ojasoo',
      look: INGRID,
      wants: t('d26.ingrid.wants'),
      lines: [
        { text: t('d26.ingrid.lines.0.text') },
        { text: t('d26.ingrid.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ingrid Ojasoo', sex: 'N', born: '1968-08-30', expires: '15.01.2030', photo: photoOf(INGRID) }),
        sickNote('Ingrid Ojasoo', t('d26.ingrid.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d26.ingrid.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d26.ingrid.exam.stetoskoop.result') },
        pulsoks: { result: t('d26.ingrid.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d26.ingrid.followUps.0.question'), answer: t('d26.ingrid.followUps.0.answer'), value: 'abi' },
        { question: t('d26.ingrid.followUps.1.question'), answer: t('d26.ingrid.followUps.1.answer'), value: 'tühi' },
        { question: t('d26.ingrid.followUps.2.question'), answer: t('d26.ingrid.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d26.ingrid.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d26.ingrid.reply.kinnita'), keeldu: t('d26.ingrid.reply.keeldu') },
    },
    {
      id: 'd26-leelo',
      name: 'Leelo Tamm',
      look: LEELO,
      wants: t('d26.leelo.wants'),
      lines: [
        { text: t('d26.leelo.lines.0.text') },
        { text: t('d26.leelo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Leelo Tamm', sex: 'N', born: '1984-12-19', expires: '22.06.2030', photo: photoOf(LEELO) }),
        { kind: 'muu', title: t('d26.leelo.documents.1.title'), fields: [{ label: t('d26.leelo.documents.1.fields.0.label'), value: t('d26.leelo.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d26.leelo.documents.1.fields.1.label'), value: t('d26.leelo.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d26.leelo.documents.1.fields.2.label'), value: t('d26.leelo.documents.1.fields.2.value') }, { label: t('d26.leelo.documents.1.fields.3.label'), value: t('d26.leelo.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d26.leelo.documents.1.fields.4.label'), value: t('d26.leelo.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Leelo Tamm', t('d26.leelo.documents.2.reason'), 14),
      ],
      exam: {
        vererohk: { result: t('d26.leelo.exam.vererohk.result') },
        kraadiklaas: { result: t('d26.leelo.exam.kraadiklaas.result') },
        pulsoks: { result: t('d26.leelo.exam.pulsoks.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'kurnatus',
      followUps: [
        { question: t('d26.leelo.followUps.0.question'), answer: t('d26.leelo.followUps.0.answer'), value: 'abi' },
        { question: t('d26.leelo.followUps.1.question'), answer: t('d26.leelo.followUps.1.answer'), value: 'abi' },
        { question: t('d26.leelo.followUps.2.question'), answer: t('d26.leelo.followUps.2.answer'), value: 'abi' },
      ],
      condition: 'labipolemine',
      wrongReason: t('d26.leelo.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { saatekiri: t('d26.leelo.reply.saatekiri'), kinnita: t('d26.leelo.reply.kinnita'), keeldu: t('d26.leelo.reply.keeldu') },
    },
    {
      id: 'd26-eerik',
      // Paanikahood, patsient usub, et sureb: tuleb samal päeval üle vaadata.
      acute: true,
      name: 'Eerik Leppik',
      look: EERIK,
      wants: t('d26.eerik.wants'),
      lines: [
        { text: t('d26.eerik.lines.0.text') },
        { text: t('d26.eerik.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Eerik Leppik', sex: 'M', born: '1999-04-11', expires: '09.07.2030', photo: photoOf(EERIK) }),
      ],
      digilugu: [
        { date: '2027-01-19', text: t('d26.eerik.digilugu.0.text'), fact: 'dl.emo' },
      ],
      exam: {
        vererohk: { result: t('d26.eerik.exam.vererohk.result') },
        stetoskoop: { result: t('d26.eerik.exam.stetoskoop.result') },
        pulsoks: { result: t('d26.eerik.exam.pulsoks.result') },
      },
      correct: ['saatekiri'],
      referral: 'vaimne',
      diagnosis: 'arevus',
      condition: 'arevus',
      followUps: [
        { question: t('d26.eerik.followUps.0.question'), answer: t('d26.eerik.followUps.0.answer'), value: 'abi' },
        { question: t('d26.eerik.followUps.1.question'), answer: t('d26.eerik.followUps.1.answer'), value: 'abi' },
        { question: t('d26.eerik.followUps.2.question'), answer: t('d26.eerik.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d26.eerik.wrongReason'),
      onWrong: { listSize: -4, burnout: 2 },
      reply: { kinnita: t('d26.eerik.reply.kinnita'), saatekiri: t('d26.eerik.reply.saatekiri'), kiirabi: t('d26.eerik.reply.kiirabi'), keeldu: t('d26.eerik.reply.keeldu') },
    },
    {
      id: 'd26-aita',
      name: 'Aita Veski',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#a29bfe', glasses: true },
      wants: t('d26.aita.wants'),
      remote: { text: t('d26.aita.remote') },
      lines: [{ text: t('d26.aita.lines.0.text') }, { text: t('d26.aita.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2027-01-18', text: t('d26.aita.digilugu.0'), fact: 'dl.liigesed' },
        { date: '2027-01-22', text: t('d26.aita.digilugu.1'), fact: 'dl.rf' },
      ],
      correct: ['ekonsult'],
      referral: 'eriarst',
      acute: false,
      wrongReason: t('d26.aita.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { ekonsult: t('d26.aita.reply.ekonsult'), saatekiri: t('d26.aita.reply.saatekiri'), keeldu: t('d26.aita.reply.keeldu') },
    },
    {
      // SCORE2 5–9% (reegel päevast 7): ravim ainult siis, kui digiloo järgi eluviisi muutmisest ei piisanud. Kiri seda ei ütle.
      id: 'd26-egon',
      name: 'Egon Tuulik',
      look: { sex: 'M', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.hall, hairStyle: 'salk', shirt: '#4f7a5b' },
      wants: t('d26.egon.wants'),
      remote: { text: t('d26.egon.remote') },
      lines: [{ text: t('d26.egon.lines.0.text') }, { text: t('d26.egon.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2026-07-14', text: t('d26.egon.digilugu.0') },
        { date: '2027-01-20', text: t('d26.egon.digilugu.1'), fact: 'dl.score2' },
      ],
      correct: ['kinnita'],
      acute: false,
      wrongReason: t('d26.egon.wrongReason'),
      onWrong: { listSize: -4, burnout: 3 },
      reply: { kinnita: t('d26.egon.reply.kinnita'), keeldu: t('d26.egon.reply.keeldu') },
    },
    {
      id: 'd26-lisandra',
      name: 'Lisandra Vahur',
      look: { sex: 'N', age: 'teismeline', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#b5179e' },
      wants: t('d26.lisandra.wants'),
      remote: { text: t('d26.lisandra.remote') },
      lines: [{ text: t('d26.lisandra.lines.0.text') }, { text: t('d26.lisandra.lines.1.text') }],
      documents: [],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d26.lisandra.wrongReason'),
      onWrong: { listSize: -4, auditRisk: 8 },
      reply: { keeldu: t('d26.lisandra.reply.keeldu'), kinnita: t('d26.lisandra.reply.kinnita') },
    },
  ],
  calls: [
    {
      ifFlag: 'keeldus_loobumast',
      atMinute: 200,
      caller: t('d26.calls.0.caller'),
      topic: t('d26.calls.0.topic'),
      text: t('d26.calls.0.text'),
      options: [
        { label: t('d26.calls.0.options.0.label'), reply: t('d26.calls.0.options.0.reply'), ending: 'loobusid', effects: { money: 150000 } },
        { label: t('d26.calls.0.options.1.label'), reply: t('d26.calls.0.options.1.reply'), effects: { flag: 'keeldus_kolmandat_korda', burnout: -2 } },
      ],
      ignore: { note: t('d26.calls.0.ignore.note') },
      cost: 8,
    },
    {
      ifFlag: 'loobumine_kaalumisel',
      ifNotFlag: 'keeldus_loobumast',
      atMinute: 200,
      caller: t('d26.calls.1.caller'),
      topic: t('d26.calls.1.topic'),
      text: t('d26.calls.1.text'),
      options: [
        { label: t('d26.calls.1.options.0.label'), reply: t('d26.calls.1.options.0.reply'), ending: 'loobusid', effects: { money: 150000 } },
        { label: t('d26.calls.1.options.1.label'), reply: t('d26.calls.1.options.1.reply'), effects: { flag: 'keeldus_loobumast', burnout: -2 } },
      ],
      ignore: { note: t('d26.calls.1.ignore.note') },
      cost: 8,
    },
  ],
  resistance: [
    {
      id: 'd26-tugigrupp',
      hours: 2,
      label: t('d26.resistance.tugigrupp.label'),
      desc: t('d26.resistance.tugigrupp.desc'),
      effects: { allies: 1, burnout: -2, flag: 'tugigrupp' },
      ifFlag: 'selts_liige',
    },
  ],
  poaching: 25,
  epidemicPay: 25,
  eveningNote: t('d26.eveningNote'),
};

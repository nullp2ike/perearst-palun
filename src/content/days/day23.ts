import { t } from '../../i18n';
import { FLU_NEGATIVE, FLU_POSITIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D22 } from './day22';

export const RULES_D23 = [
  ...RULES_D22,
  t('d23.rules.1'),
  t('d23.rules.2'),
  t('d23.rules.3'),
  t('d23.rules.4'),
];

const JAAN: Look = { sex: 'M', age: 'noor', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#fd79a8', pale: true };
const PIIA: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#81ecec' };
const HENDRIK: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'luhike', shirt: '#2c3e50', pale: true };
const SIIM: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#556b2f', pale: true, beard: true };
const ERE: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#16a085', pale: true };
const OLEV: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'kiilas', shirt: '#3d3d3d', pale: true };

const ONNE: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#2980b9' };

const JAANIKA: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#e84393' };

export const day23: DayContent = {
  day: 23,
  date: '2027-01-20',
  weekday: t('d23.weekday'),
  newspaper: {
    masthead: t('d23.newspaper.masthead'),
    headline: t('d23.newspaper.headline'),
    sub: t('d23.newspaper.sub'),
    side: [
      t('d23.newspaper.side.0'),
      t('d23.newspaper.side.1'),
      t('d23.newspaper.side.2'),
      t('d23.newspaper.side.3'),
    ],
  },
  memoTitle: t('d23.memoTitle'),
  memo: [
    t('d23.memo.0'),
    t('d23.memo.1'),
    t('d23.memo.2'),
  ],
  rules: RULES_D23,
  visitsEnd: 420, // epideemia: vastuvõtt tund kauem, 15:00-ni
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd23-jaan',
      name: 'Jaan Rebane',
      look: JAAN,
      wants: t('d23.jaan.wants'),
      lines: [
        { text: t('d23.jaan.lines.0.text') },
        { text: t('d23.jaan.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Jaan Rebane', sex: 'M', born: '2001-03-19', expires: '19.03.2031', photo: photoOf(JAAN) }),
        sickNote('Jaan Rebane', t('d23.jaan.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d23.jaan.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d23.jaan.exam.stetoskoop.result') },
        pulsoks: { result: t('d23.jaan.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['kiirabi'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d23.jaan.followUps.0.question'), answer: t('d23.jaan.followUps.0.answer'), value: 'tühi' },
        { question: t('d23.jaan.followUps.1.question'), answer: t('d23.jaan.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d23.jaan.followUps.2.question'), answer: t('d23.jaan.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d23.jaan.wrongReason'),
      onWrong: { listSize: -15, burnout: 10 },
      reply: { kiirabi: t('d23.jaan.reply.kiirabi'), kinnita: t('d23.jaan.reply.kinnita'), keeldu: t('d23.jaan.reply.keeldu') },
    },
    {
      id: 'd23-piia',
      name: 'Piia Rand',
      look: PIIA,
      wants: t('d23.piia.wants'),
      lines: [
        { text: t('d23.piia.lines.0.text') },
        { text: t('d23.piia.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Piia Rand', sex: 'N', born: '1985-11-27', expires: '15.07.2030', photo: photoOf(PIIA) }),
        sickNote('Piia Rand', t('d23.piia.documents.1.reason'), 7),
      ],
      digilugu: [
        { date: '2027-01-14', text: t('d23.piia.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d23.piia.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d23.piia.exam.stetoskoop.result') },
        pulsoks: { result: t('d23.piia.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d23.piia.followUps.0.question'), answer: t('d23.piia.followUps.0.answer'), value: 'tühi' },
        { question: t('d23.piia.followUps.1.question'), answer: t('d23.piia.followUps.1.answer'), value: 'tühi' },
        { question: t('d23.piia.followUps.2.question'), answer: t('d23.piia.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d23.piia.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d23.piia.reply.keeldu') },
    },
    {
      id: 'd23-hendrik',
      name: 'Hendrik Valk',
      look: HENDRIK,
      wants: t('d23.hendrik.wants'),
      maieHint: t('maie.hint.d23-hendrik'),
      lines: [
        { text: t('d23.hendrik.lines.0.text'), fact: 'hendrik.algus', factLabel: t('d23.hendrik.lines.0.factLabel') },
        { text: t('d23.hendrik.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Hendrik Valk', sex: 'M', born: '1986-10-12', expires: '19.06.2030', photo: photoOf(HENDRIK) }),
        sickNote('Hendrik Valk', t('d23.hendrik.documents.1.reason'), 3),
      ],
      digilugu: [
        { date: '2027-01-13', text: t('d23.hendrik.digilugu.0.text'), fact: 'dl.algus' },
      ],
      exam: {
        kraadiklaas: { result: t('d23.hendrik.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d23.hendrik.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        pulsoks: { result: t('d23.hendrik.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      discrepancies: [
        { facts: ['hendrik.algus', 'dl.algus'], question: t('d23.hendrik.discrepancies.0.question'), answer: t('d23.hendrik.discrepancies.0.answer') },
      ],
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d23.hendrik.followUps.0.question'), answer: t('d23.hendrik.followUps.0.answer'), value: 'abi' },
        { question: t('d23.hendrik.followUps.1.question'), answer: t('d23.hendrik.followUps.1.answer'), value: 'abi' },
        { question: t('d23.hendrik.followUps.2.question'), answer: t('d23.hendrik.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d23.hendrik.wrongReason'),
      onWrong: { listSize: -10, burnout: 5 },
      reply: { saatekiri: t('d23.hendrik.reply.saatekiri'), kinnita: t('d23.hendrik.reply.kinnita') },
    },
    {
      id: 'd23-siim',
      name: 'Siim Kotkas',
      look: SIIM,
      wants: t('d23.siim.wants'),
      lines: [
        { text: t('d23.siim.lines.0.text') },
        { text: t('d23.siim.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Siim Kotkas', sex: 'M', born: '1958-02-09', expires: '01.10.2028', photo: photoOf(SIIM) }),
        { kind: 'retsept', title: t('d23.siim.documents.1.title'), fields: [{ label: t('d23.siim.documents.1.fields.0.label'), value: t('d23.siim.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d23.siim.documents.1.fields.1.label'), value: t('d23.siim.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d23.siim.documents.1.fields.2.label'), value: t('d23.siim.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d23.siim.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d23.siim.exam.stetoskoop.result') },
        pulsoks: { result: t('d23.siim.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_NEGATIVE,
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d23.siim.followUps.0.question'), answer: t('d23.siim.followUps.0.answer'), value: 'abi' },
        { question: t('d23.siim.followUps.1.question'), answer: t('d23.siim.followUps.1.answer'), value: 'abi' },
        { question: t('d23.siim.followUps.2.question'), answer: t('d23.siim.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d23.siim.ai'), stamp: 'kinnita', diagnosis: 'gripp' },
      wrongReason: t('d23.siim.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { kinnita: t('d23.siim.reply.kinnita'), keeldu: t('d23.siim.reply.keeldu') },
    },
    {
      id: 'd23-onne',
      acute: true,
      name: 'Õnne Viirmaa',
      look: ONNE,
      wants: t('d23.onne.wants'),
      lines: [
        { text: t('d23.onne.lines.0.text') },
        { text: t('d23.onne.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Õnne Viirmaa', sex: 'N', born: '1953-06-25', expires: '18.07.2030', photo: photoOf(ONNE) }),
        rxRequest('Õnne Viirmaa', t('d23.onne.drug'), t('d23.onne.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d23.onne.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d23.onne.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d23.onne.exam.stetoskoop.result') },
        pulsoks: { result: t('d23.onne.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d23.onne.followUps.0.question'), answer: t('d23.onne.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d23.onne.followUps.1.question'), answer: t('d23.onne.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d23.onne.followUps.2.question'), answer: t('d23.onne.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d23.onne.wrongReason'),
      onWrong: { listSize: -8, burnout: 5 },
      reply: { saatekiri: t('d23.onne.reply.saatekiri'), kinnita: t('d23.onne.reply.kinnita'), keeldu: t('d23.onne.reply.keeldu') },
    },
    {
      id: 'd23-jaanika',
      name: 'Jaanika Rohumäe',
      look: JAANIKA,
      wants: t('d23.jaanika.wants'),
      lines: [
        { text: t('d23.jaanika.lines.0.text') },
        { text: t('d23.jaanika.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Jaanika Rohumäe', sex: 'N', born: '1991-06-30', expires: '03.03.2031', photo: photoOf(JAANIKA) }),
        rxRequest('Jaanika Rohumäe', t('d23.jaanika.drug'), t('d23.jaanika.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d23.jaanika.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d23.jaanika.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d23.jaanika.exam.stetoskoop.result') },
        nagemine: { result: t('d23.jaanika.exam.nagemine.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d23.jaanika.followUps.0.question'), answer: t('d23.jaanika.followUps.0.answer'), value: 'abi' },
        { question: t('d23.jaanika.followUps.1.question'), answer: t('d23.jaanika.followUps.1.answer'), value: 'abi' },
        { question: t('d23.jaanika.followUps.2.question'), answer: t('d23.jaanika.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d23.jaanika.wrongReason'),
      onWrong: { listSize: -8, burnout: 5, auditRisk: 6 },
      reply: { kinnita: t('d23.jaanika.reply.kinnita'), keeldu: t('d23.jaanika.reply.keeldu') },
    },
    {
      id: 'd23-ervin',
      name: 'Ervin Haljas',
      look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#5d6d7e', pale: true },
      wants: t('d23.ervin.wants'),
      remote: { text: t('d23.ervin.remote'), atMinute: 60 },
      lines: [],
      documents: [],
      digilugu: [
        { date: '2022-09-14', text: t('d23.ervin.digilugu.0'), fact: 'dl.sp' },
      ],
      correct: ['kiirabi'],
      wrongReason: t('d23.ervin.wrongReason'),
      onWrong: { listSize: -15, burnout: 10, auditRisk: 8 },
      reply: { kiirabi: t('d23.ervin.reply.kiirabi'), kinnita: t('d23.ervin.reply.kinnita'), keeldu: t('d23.ervin.reply.keeldu') },
    },
    {
      id: 'd23-birgit',
      name: 'Birgit Tüür',
      look: { sex: 'N', age: 'noor', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'pikk', shirt: '#bb8fce' },
      wants: t('d23.birgit.wants'),
      remote: { text: t('d23.birgit.remote') },
      lines: [{ text: t('d23.birgit.lines.0.text') }, { text: t('d23.birgit.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2027-01-13', text: t('d23.birgit.digilugu.0'), fact: 'dl.pill' },
      ],
      correct: ['kinnita'],
      acute: false,
      wrongReason: t('d23.birgit.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d23.birgit.reply.kinnita'), keeldu: t('d23.birgit.reply.keeldu') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd23-ere',
      name: 'Ere Laas',
      look: ERE,
      wants: t('d23.ere.wants'),
      lines: [
        { text: t('d23.ere.lines.0.text') },
        { text: t('d23.ere.lines.1.text'), fact: 'ere.tagasi', factLabel: t('d23.ere.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Ere Laas', sex: 'N', born: '1974-07-07', expires: '28.01.2030', photo: photoOf(ERE) }),
        sickNote('Ere Laas', t('d23.ere.documents.1.reason'), 5),
      ],
      digilugu: [
        { date: '2027-01-08', text: t('d23.ere.digilugu.0.text') },
        { date: '2027-01-13', text: t('d23.ere.digilugu.1.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d23.ere.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d23.ere.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        pulsoks: { result: t('d23.ere.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d23.ere.followUps.0.question'), answer: t('d23.ere.followUps.0.answer'), value: 'abi' },
        { question: t('d23.ere.followUps.1.question'), answer: t('d23.ere.followUps.1.answer'), value: 'abi' },
        { question: t('d23.ere.followUps.2.question'), answer: t('d23.ere.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d23.ere.wrongReason'),
      onWrong: { listSize: -10, burnout: 5 },
      reply: { saatekiri: t('d23.ere.reply.saatekiri'), kinnita: t('d23.ere.reply.kinnita') },
    },
    {
      id: 'd23-olev',
      name: 'Olev Puu',
      look: OLEV,
      wants: t('d23.olev.wants'),
      lines: [
        { text: t('d23.olev.lines.0.text') },
        { text: t('d23.olev.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Olev Puu', sex: 'M', born: '1970-06-05', expires: '24.12.2029', photo: photoOf(OLEV) }),
        sickNote('Olev Puu', t('d23.olev.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d23.olev.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d23.olev.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        pulsoks: { result: t('d23.olev.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kiirabi'],
      auditTool: 'pulsoks',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d23.olev.followUps.0.question'), answer: t('d23.olev.followUps.0.answer'), value: 'abi' },
        { question: t('d23.olev.followUps.1.question'), answer: t('d23.olev.followUps.1.answer'), value: 'abi' },
        { question: t('d23.olev.followUps.2.question'), answer: t('d23.olev.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d23.olev.wrongReason'),
      onWrong: { listSize: -15, burnout: 8 },
      reply: { kiirabi: t('d23.olev.reply.kiirabi'), kinnita: t('d23.olev.reply.kinnita') },
    },
  ],
  calls: [
    {
      atMinute: 5,
      caller: t('d23.calls.0.caller'),
      topic: t('d23.calls.0.topic'),
      text: t('d23.calls.0.text'),
      options: [
        { label: t('d23.calls.0.options.0.label'), reply: t('d23.calls.0.options.0.reply'), effects: { budget: 180 } },
        { label: t('d23.calls.0.options.1.label'), reply: t('d23.calls.0.options.1.reply') },
      ],
      ignore: { note: t('d23.calls.0.ignore.note'), effects: { budget: 180 } },
      cost: 4,
    },
    {
      ifFlag: 'oksumeetrid_laenatud',
      atMinute: 150,
      caller: t('d23.calls.1.caller'),
      topic: t('d23.calls.1.topic'),
      text: t('d23.calls.1.text'),
      options: [
        { label: t('d23.calls.1.options.0.label'), reply: t('d23.calls.1.options.0.reply'), effects: { flag: 'oie_paastetud', burnout: 3, listSize: 5 } },
      ],
      ignore: { note: t('d23.calls.1.ignore.note'), effects: { burnout: 5, listSize: -10 } },
      cost: 5,
    },
  ],
  resistance: [
    {
      id: 'd23-kool',
      hours: 1,
      label: t('d23.resistance.kool.label'),
      desc: t('d23.resistance.kool.desc'),
      effects: { listSize: 8, burnout: 1 },
    },
  ],
  poaching: 20,
  epidemicPay: 40,
  eveningNote: t('d23.eveningNote'),
};

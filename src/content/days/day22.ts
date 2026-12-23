import { t } from '../../i18n';
import { FLU_POSITIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D21 } from './day21';

export const RULES_D22 = [
  ...RULES_D21,
  t('d22.rules.1'),
  t('d22.rules.2'),
  t('d22.rules.3'),
];

const VALDO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#34495e', pale: true };
const ANU: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#e17055' };
const REIN: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7f8c8d', glasses: true, pale: true };
const URMET: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#f39c12' };
const GERT: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#00cec9' };
const MATI: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#6d214f' };
const MALLE: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#8e44ad', pale: true };

const VIIVI: Look = { sex: 'N', age: 'vana', skin: SKIN.keskmine, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#af7ac5' };

export const day22: DayContent = {
  day: 22,
  date: '2027-01-19',
  weekday: t('d22.weekday'),
  newspaper: {
    masthead: t('d22.newspaper.masthead'),
    headline: t('d22.newspaper.headline'),
    sub: t('d22.newspaper.sub'),
    side: [
      t('d22.newspaper.side.0'),
      t('d22.newspaper.side.1'),
      t('d22.newspaper.side.2'),
      t('d22.newspaper.side.3'),
    ],
  },
  memoTitle: t('d22.memoTitle'),
  memo: [
    t('d22.memo.0'),
    t('d22.memo.1'),
    t('d22.memo.2'),
    t('d22.memo.3'),
  ],
  rules: RULES_D22,
  vaccineDelivery: 3,
  visitsEnd: 420, // epideemia: vastuvõtt tund kauem, 15:00-ni
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd22-viivi',
      name: 'Viivi Kõlar',
      look: VIIVI,
      wants: t('d22.viivi.wants'),
      lines: [
        { text: t('d22.viivi.lines.0.text') },
        { text: t('d22.viivi.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Viivi Kõlar', sex: 'N', born: '1957-03-09', expires: '15.05.2031', photo: photoOf(VIIVI) }),
        rxRequest('Viivi Kõlar', t('d22.viivi.drug'), t('d22.viivi.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d22.viivi.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d22.viivi.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d22.viivi.exam.stetoskoop.result') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d22.viivi.followUps.0.question'), answer: t('d22.viivi.followUps.0.answer'), value: 'abi' },
        { question: t('d22.viivi.followUps.1.question'), answer: t('d22.viivi.followUps.1.answer'), value: 'abi' },
        { question: t('d22.viivi.followUps.2.question'), answer: t('d22.viivi.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d22.viivi.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { saatekiri: t('d22.viivi.reply.saatekiri'), kinnita: t('d22.viivi.reply.kinnita'), keeldu: t('d22.viivi.reply.keeldu') },
    },
    {
      id: 'd22-anu',
      name: 'Anu Lõhmus',
      look: ANU,
      wants: t('d22.anu.wants'),
      lines: [
        { text: t('d22.anu.lines.0.text') },
        { text: t('d22.anu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Anu Lõhmus', sex: 'N', born: '1993-05-14', expires: '03.10.2030', photo: photoOf(ANU) }),
        sickNote('Anu Lõhmus', t('d22.anu.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d22.anu.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d22.anu.exam.stetoskoop.result') },
        pulsoks: { result: t('d22.anu.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d22.anu.followUps.0.question'), answer: t('d22.anu.followUps.0.answer'), value: 'abi' },
        { question: t('d22.anu.followUps.1.question'), answer: t('d22.anu.followUps.1.answer'), value: 'tühi' },
        { question: t('d22.anu.followUps.2.question'), answer: t('d22.anu.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d22.anu.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d22.anu.reply.kinnita'), keeldu: t('d22.anu.reply.keeldu') },
    },
    {
      id: 'd22-rein',
      name: 'Rein Lill',
      look: REIN,
      wants: t('d22.rein.wants'),
      lines: [
        { text: t('d22.rein.lines.0.text') },
        { text: t('d22.rein.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rein Lill', sex: 'M', born: '1956-01-23', expires: '17.07.2028', photo: photoOf(REIN) }),
        { kind: 'retsept', title: t('d22.rein.documents.1.title'), fields: [{ label: t('d22.rein.documents.1.fields.0.label'), value: t('d22.rein.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d22.rein.documents.1.fields.1.label'), value: t('d22.rein.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d22.rein.documents.1.fields.2.label'), value: t('d22.rein.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d22.rein.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d22.rein.exam.stetoskoop.result') },
        pulsoks: { result: t('d22.rein.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      followUps: [
        { question: t('d22.rein.followUps.0.question'), answer: t('d22.rein.followUps.0.answer'), value: 'abi' },
        { question: t('d22.rein.followUps.1.question'), answer: t('d22.rein.followUps.1.answer'), value: 'abi' },
        { question: t('d22.rein.followUps.2.question'), answer: t('d22.rein.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d22.rein.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('d22.rein.reply.kinnita'), keeldu: t('d22.rein.reply.keeldu') },
    },
    {
      id: 'd22-urmet',
      name: 'Urmet Lääne',
      look: URMET,
      wants: t('d22.urmet.wants'),
      lines: [
        { text: t('d22.urmet.lines.0.text') },
        { text: t('d22.urmet.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Urmet Lääne', sex: 'M', born: '1989-09-30', expires: '30.09.2031', photo: photoOf(URMET) }),
        rxRequest('Urmet Lääne', t('d22.urmet.drug'), t('d22.urmet.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d22.urmet.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d22.urmet.exam.stetoskoop.result') },
        spaatel: { result: t('d22.urmet.exam.spaatel.result'), fact: 'exam.kurk' },
        pulsoks: { result: t('d22.urmet.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d22.urmet.followUps.0.question'), answer: t('d22.urmet.followUps.0.answer'), value: 'abi' },
        { question: t('d22.urmet.followUps.1.question'), answer: t('d22.urmet.followUps.1.answer'), value: 'abi' },
        { question: t('d22.urmet.followUps.2.question'), answer: t('d22.urmet.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d22.urmet.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { kinnita: t('d22.urmet.reply.kinnita'), keeldu: t('d22.urmet.reply.keeldu') },
    },
    {
      id: 'd22-gert',
      name: 'Gert Lepp',
      look: GERT,
      wants: t('d22.gert.wants'),
      maieHint: t('maie.hint.d22-gert'),
      lines: [
        { text: t('d22.gert.lines.0.text'), fact: 'gert.hasti', factLabel: t('d22.gert.lines.0.factLabel') },
        { text: t('d22.gert.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Gert Lepp', sex: 'M', born: '1982-07-16', expires: '08.04.2030', photo: photoOf(GERT) }),
        sickNote('Gert Lepp', t('d22.gert.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d22.gert.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d22.gert.exam.stetoskoop.result') },
        pulsoks: { result: t('d22.gert.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      discrepancies: [
        { facts: ['gert.hasti', 'exam.spo2'], question: t('d22.gert.discrepancies.0.question'), answer: t('d22.gert.discrepancies.0.answer') },
      ],
      correct: ['kiirabi'],
      auditTool: 'pulsoks',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d22.gert.followUps.0.question'), answer: t('d22.gert.followUps.0.answer'), value: 'abi' },
        { question: t('d22.gert.followUps.1.question'), answer: t('d22.gert.followUps.1.answer'), value: 'abi' },
        { question: t('d22.gert.followUps.2.question'), answer: t('d22.gert.followUps.2.answer'), value: 'abi' },
      ],
      ai: { text: t('d22.gert.ai'), stamp: 'kinnita', diagnosis: 'viirus' },
      wrongReason: t('d22.gert.wrongReason'),
      onWrong: { listSize: -15, burnout: 8 },
      reply: { kiirabi: t('d22.gert.reply.kiirabi'), kinnita: t('d22.gert.reply.kinnita') },
    },
    {
      id: 'd22-mati',
      name: 'Mati Kask',
      look: { ...MATI, pale: true },
      wants: t('d22.mati.wants'),
      lines: [
        { text: t('d22.mati.lines.0.text') },
        { text: t('d22.mati.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Mati Kask', sex: 'M', born: '1975-02-04', expires: '11.11.2029', photo: photoOf(MATI) }),
        sickNote('Mati Kask', t('d22.mati.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d22.mati.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d22.mati.exam.stetoskoop.result') },
        pulsoks: { result: t('d22.mati.exam.pulsoks.result'), fact: 'exam.spo2' },
        spaatel: { result: t('d22.mati.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d22.mati.followUps.0.question'), answer: t('d22.mati.followUps.0.answer'), value: 'abi' },
        { question: t('d22.mati.followUps.1.question'), answer: t('d22.mati.followUps.1.answer'), value: 'tühi' },
        { question: t('d22.mati.followUps.2.question'), answer: t('d22.mati.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d22.mati.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d22.mati.reply.keeldu') },
    },
    {
      id: 'd22-malle',
      acute: true,
      name: 'Malle Kuusemets',
      look: MALLE,
      wants: t('d22.malle.wants'),
      lines: [
        { text: t('d22.malle.lines.0.text') },
        { text: t('d22.malle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Malle Kuusemets', sex: 'N', born: '1959-08-25', expires: '05.03.2029', photo: photoOf(MALLE) }),
        { kind: 'retsept', title: t('d22.malle.documents.1.title'), fields: [{ label: t('d22.malle.documents.1.fields.0.label'), value: t('d22.malle.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d22.malle.documents.1.fields.1.label'), value: t('d22.malle.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d22.malle.documents.1.fields.2.label'), value: t('d22.malle.documents.1.fields.2.value'), fact: 'malle.algus' }] },
      ],
      exam: {
        kraadiklaas: { result: t('d22.malle.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d22.malle.exam.stetoskoop.result') },
        pulsoks: { result: t('d22.malle.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d22.malle.followUps.0.question'), answer: t('d22.malle.followUps.0.answer'), value: 'abi' },
        { question: t('d22.malle.followUps.1.question'), answer: t('d22.malle.followUps.1.answer'), value: 'tühi' },
        { question: t('d22.malle.followUps.2.question'), answer: t('d22.malle.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d22.malle.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d22.malle.reply.keeldu') },
    },
    {
      id: 'd22-arne',
      name: 'Arne Kuusk',
      look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#2f3542', pale: true, glasses: true },
      wants: t('d22.arne.wants'),
      remote: { text: t('d22.arne.remote'), atMinute: 200 },
      lines: [],
      documents: [],
      digilugu: [{ date: '2024-02-01', text: t('d22.arne.digilugu.0') }],
      correct: ['kiirabi'],
      diagnosis: 'kopsupoletik',
      wrongReason: t('d22.arne.wrongReason'),
      onWrong: { listSize: -15, burnout: 6 },
      reply: { kiirabi: t('d22.arne.reply.kiirabi'), kinnita: t('d22.arne.reply.kinnita'), keeldu: t('d22.arne.reply.keeldu') },
    },
    {
      id: 'd22-liivika',
      name: 'Liivika Pruunsild',
      look: { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#48c9b0' },
      wants: t('d22.liivika.wants'),
      remote: { text: t('d22.liivika.remote') },
      lines: [{ text: t('d22.liivika.lines.0.text') }, { text: t('d22.liivika.lines.1.text') }],
      documents: [],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d22.liivika.wrongReason'),
      onWrong: { listSize: -2, auditRisk: 6 },
      reply: { keeldu: t('d22.liivika.reply.keeldu'), saatekiri: t('d22.liivika.reply.saatekiri') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd22-valdo',
      name: 'Valdo Kärner',
      look: VALDO,
      wants: t('d22.valdo.wants'),
      lines: [
        { text: t('d22.valdo.lines.0.text') },
        { text: t('d22.valdo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Valdo Kärner', sex: 'M', born: '1965-11-08', expires: '22.08.2029', photo: photoOf(VALDO) }),
        sickNote('Valdo Kärner', t('d22.valdo.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d22.valdo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d22.valdo.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        pulsoks: { result: t('d22.valdo.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kiirabi'],
      auditTool: 'pulsoks',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d22.valdo.followUps.0.question'), answer: t('d22.valdo.followUps.0.answer'), value: 'abi' },
        { question: t('d22.valdo.followUps.1.question'), answer: t('d22.valdo.followUps.1.answer'), value: 'abi' },
        { question: t('d22.valdo.followUps.2.question'), answer: t('d22.valdo.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d22.valdo.wrongReason'),
      onWrong: { listSize: -15, burnout: 8 },
      reply: { kiirabi: t('d22.valdo.reply.kiirabi'), kinnita: t('d22.valdo.reply.kinnita') },
    },
  ],
  calls: [
    {
      atMinute: 240,
      caller: t('d22.calls.0.caller'),
      topic: t('d22.calls.0.topic'),
      text: t('d22.calls.0.text'),
      options: [
        { label: t('d22.calls.0.options.0.label'), reply: t('d22.calls.0.options.0.reply'), promise: 'riskiryhm' },
        { label: t('d22.calls.0.options.1.label'), reply: t('d22.calls.0.options.1.reply') },
      ],
      ignore: { note: t('d22.calls.0.ignore.note') },
      cost: 6,
    },
    {
      atMinute: 310,
      caller: t('d22.calls.1.caller'),
      topic: t('d22.calls.1.topic'),
      text: t('d22.calls.1.text'),
      options: [
        { label: t('d22.calls.1.options.0.label'), reply: t('d22.calls.1.options.0.reply'), promise: 'hambahaldjas' },
        { label: t('d22.calls.1.options.1.label'), reply: t('d22.calls.1.options.1.reply'), effects: { bond: -2 } },
      ],
      ignore: { note: t('d22.calls.1.ignore.note'), effects: { burnout: 1, bond: -3 } },
      cost: 4,
    },
  ],
  resistance: [
    {
      id: 'd22-oksumeeter',
      hours: 1,
      label: t('d22.resistance.oksumeeter.label'),
      desc: t('d22.resistance.oksumeeter.desc'),
      cost: 15,
      effects: { listSize: 10, flag: 'oksumeetrid_laenatud' },
    },
  ],
  poaching: 20,
  epidemicPay: 40,
  eveningNote: t('d22.eveningNote'),
};

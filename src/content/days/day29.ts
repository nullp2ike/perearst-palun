import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D28 } from './day28';

export const RULES_D29 = [
  ...RULES_D28,
  t('d29.rules.1'),
  t('d29.rules.2'),
];

const MARGE: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#fd79a8' };
const KALLE: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#34495e', glasses: true };
const LIIS: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#a29bfe' };
const PEETER: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7f8c8d', beard: true };
const RUTT: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'nutt', shirt: '#e17055' };
const JANAR: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#e0218a' };
const MIKK: Look = { sex: 'M', age: 'teismeline', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#2d3436' };

const TARVO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#2f6f4f', beard: true };

const SILJA: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#148f77' };

export const day29: DayContent = {
  day: 29,
  date: '2027-01-28',
  weekday: t('d29.weekday'),
  newspaper: {
    masthead: t('d29.newspaper.masthead'),
    headline: t('d29.newspaper.headline'),
    sub: t('d29.newspaper.sub'),
    side: [
      t('d29.newspaper.side.0'),
      t('d29.newspaper.side.1'),
      t('d29.newspaper.side.2'),
      t('d29.newspaper.side.3'),
    ],
  },
  memoTitle: t('d29.memoTitle'),
  memo: [
    t('d29.memo.0'),
    t('d29.memo.1'),
    t('d29.memo.2'),
  ],
  rules: RULES_D29,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin', 'kurnatus', 'arevus', 'psyyhika'],
  budget: true,
  patients: [
    {
      id: 'd29-marge',
      name: 'Marge Koppel',
      look: MARGE,
      wants: t('d29.marge.wants'),
      remote: { text: t('d29.marge.remote') },
      lines: [
        { text: t('d29.marge.lines.0.text') },
        { text: t('d29.marge.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Marge Koppel', sex: 'N', born: '1991-04-15', expires: '25.06.2031', photo: photoOf(MARGE) }),
        { kind: 'saatekiri_soov', title: t('d29.marge.documents.1.title'), fields: [{ label: t('d29.marge.documents.1.fields.0.label'), value: t('d29.marge.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d29.marge.documents.1.fields.1.label'), value: t('d29.marge.documents.1.fields.1.value'), fact: 'saatekiri.eriarst' }, { label: t('d29.marge.documents.1.fields.2.label'), value: t('d29.marge.documents.1.fields.2.value') }] },
      ],
      exam: {
        vererohk: { result: t('d29.marge.exam.vererohk.result') },
        kraadiklaas: { result: t('d29.marge.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d29.marge.followUps.0.question'), answer: t('d29.marge.followUps.0.answer'), value: 'tühi' },
        { question: t('d29.marge.followUps.1.question'), answer: t('d29.marge.followUps.1.answer'), value: 'abi' },
        { question: t('d29.marge.followUps.2.question'), answer: t('d29.marge.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d29.marge.wrongReason'),
      onWrong: { auditRisk: 4 },
      reply: { keeldu: t('d29.marge.reply.keeldu') },
    },
    {
      id: 'd29-kalle',
      name: 'Kalle Saks',
      look: KALLE,
      wants: t('d29.kalle.wants'),
      remote: { text: t('d29.kalle.remote') },
      lines: [
        { text: t('d29.kalle.lines.0.text') },
        { text: t('d29.kalle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kalle Saks', sex: 'M', born: '1963-12-07', expires: '01.05.2029', photo: photoOf(KALLE) }),
        { kind: 'saatekiri_soov', title: t('d29.kalle.documents.1.title'), fields: [{ label: t('d29.kalle.documents.1.fields.0.label'), value: t('d29.kalle.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d29.kalle.documents.1.fields.1.label'), value: t('d29.kalle.documents.1.fields.1.value'), fact: 'saatekiri.eriarst' }, { label: t('d29.kalle.documents.1.fields.2.label'), value: t('d29.kalle.documents.1.fields.2.value') }] },
      ],
      exam: {
        nagemine: { result: t('d29.kalle.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d29.kalle.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d29.kalle.followUps.0.question'), answer: t('d29.kalle.followUps.0.answer'), value: 'tühi' },
        { question: t('d29.kalle.followUps.1.question'), answer: t('d29.kalle.followUps.1.answer'), value: 'tühi' },
        { question: t('d29.kalle.followUps.2.question'), answer: t('d29.kalle.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d29.kalle.wrongReason'),
      onWrong: { auditRisk: 4 },
      reply: { keeldu: t('d29.kalle.reply.keeldu') },
    },
    {
      id: 'd29-liis',
      name: 'Liis Raudsepp',
      look: LIIS,
      wants: t('d29.liis.wants'),
      remote: { text: t('d29.liis.remote') },
      lines: [
        { text: t('d29.liis.lines.0.text') },
        { text: t('d29.liis.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Liis Raudsepp', sex: 'N', born: '1997-09-22', expires: '30.10.2031', photo: photoOf(LIIS) }),
        { kind: 'saatekiri_soov', title: t('d29.liis.documents.1.title'), fields: [{ label: t('d29.liis.documents.1.fields.0.label'), value: t('d29.liis.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d29.liis.documents.1.fields.1.label'), value: t('d29.liis.documents.1.fields.1.value'), fact: 'saatekiri.eriarst' }, { label: t('d29.liis.documents.1.fields.2.label'), value: t('d29.liis.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-12-15', text: t('d29.liis.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('d29.liis.exam.vererohk.result') },
        kraadiklaas: { result: t('d29.liis.exam.kraadiklaas.result') },
        pulsoks: { result: t('d29.liis.exam.pulsoks.result') },
      },
      correct: ['keeldu', 'saatekiri'],
      referral: 'vaimne',
      diagnosis: 'arevus',
      followUps: [
        { question: t('d29.liis.followUps.0.question'), answer: t('d29.liis.followUps.0.answer'), value: 'abi' },
        { question: t('d29.liis.followUps.1.question'), answer: t('d29.liis.followUps.1.answer'), value: 'abi' },
        { question: t('d29.liis.followUps.2.question'), answer: t('d29.liis.followUps.2.answer'), value: 'abi' },
      ],
      ai: { text: t('d29.liis.ai'), stamp: 'saatekiri' },
      condition: 'arevus',
      wrongReason: t('d29.liis.wrongReason'),
      onWrong: { auditRisk: 4 },
      reply: { keeldu: t('d29.liis.reply.keeldu'), saatekiri: t('d29.liis.reply.saatekiri') },
    },
    {
      id: 'd29-peeter',
      name: 'Peeter Mäesalu',
      look: PEETER,
      wants: t('d29.peeter.wants'),
      remote: { text: t('d29.peeter.remote') },
      lines: [
        { text: t('d29.peeter.lines.0.text') },
        { text: t('d29.peeter.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Peeter Mäesalu', sex: 'M', born: '1950-03-30', expires: '12.11.2028', photo: photoOf(PEETER) }),
        { kind: 'retsept', title: t('d29.peeter.documents.1.title'), fields: [{ label: t('d29.peeter.documents.1.fields.0.label'), value: t('d29.peeter.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d29.peeter.documents.1.fields.1.label'), value: t('d29.peeter.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d29.peeter.documents.1.fields.2.label'), value: t('d29.peeter.documents.1.fields.2.value') }, { label: t('d29.peeter.documents.1.fields.3.label'), value: t('d29.peeter.documents.1.fields.3.value') }] },
      ],
      digilugu: [
        { date: '2023-09-09', text: t('d29.peeter.digilugu.0.text'), fact: 'dl.varfariin' },
      ],
      exam: {
        vererohk: { result: t('d29.peeter.exam.vererohk.result') },
        kraadiklaas: { result: t('d29.peeter.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d29.peeter.followUps.0.question'), answer: t('d29.peeter.followUps.0.answer'), value: 'abi' },
        { question: t('d29.peeter.followUps.1.question'), answer: t('d29.peeter.followUps.1.answer'), value: 'abi' },
        { question: t('d29.peeter.followUps.2.question'), answer: t('d29.peeter.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d29.peeter.ai'), stamp: 'keeldu' },
      wrongReason: t('d29.peeter.wrongReason'),
      onWrong: { auditRisk: 10, listSize: -5 },
      reply: { keeldu: t('d29.peeter.reply.keeldu') },
    },
    {
      id: 'd29-silja',
      acute: true,
      name: 'Silja Sokk',
      look: SILJA,
      wants: t('d29.silja.wants'),
      lines: [
        { text: t('d29.silja.lines.0.text') },
        { text: t('d29.silja.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Silja Sokk', sex: 'N', born: '1983-01-18', expires: '27.09.2030', photo: photoOf(SILJA) }),
        rxRequest('Silja Sokk', t('d29.silja.drug'), t('d29.silja.reason')),
      ],
      digilugu: [
        { date: '2026-11-04', text: t('d29.silja.digilugu.0'), fact: 'dl.pump1' },
        { date: '2026-12-09', text: t('d29.silja.digilugu.1'), fact: 'dl.pump2' },
        { date: '2027-01-11', text: t('d29.silja.digilugu.2'), fact: 'dl.pump3' },
      ],
      exam: {
        kraadiklaas: { result: t('d29.silja.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d29.silja.exam.stetoskoop.result') },
        pulsoks: { result: t('d29.silja.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d29.silja.followUps.0.question'), answer: t('d29.silja.followUps.0.answer'), value: 'abi' },
        { question: t('d29.silja.followUps.1.question'), answer: t('d29.silja.followUps.1.answer'), value: 'abi' },
        { question: t('d29.silja.followUps.2.question'), answer: t('d29.silja.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d29.silja.wrongReason'),
      onWrong: { listSize: -6, burnout: 5 },
      reply: { kinnita: t('d29.silja.reply.kinnita'), keeldu: t('d29.silja.reply.keeldu') },
    },
    {
      id: 'd29-janar',
      name: 'Janar Pukk',
      look: JANAR,
      wants: t('d29.janar.wants'),
      lines: [
        { text: t('d29.janar.lines.0.text') },
        { text: t('d29.janar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Janar Pukk', sex: 'M', born: '1993-06-03', expires: '08.01.2032', photo: photoOf(JANAR) }),
        { kind: 'saatekiri_soov', title: t('d29.janar.documents.1.title'), fields: [{ label: t('d29.janar.documents.1.fields.0.label'), value: t('d29.janar.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d29.janar.documents.1.fields.1.label'), value: t('d29.janar.documents.1.fields.1.value'), fact: 'saatekiri.eriarst' }, { label: t('d29.janar.documents.1.fields.2.label'), value: t('d29.janar.documents.1.fields.2.value') }] },
        { kind: 'muu', title: t('d29.janar.documents.2.title'), fields: [{ label: t('d29.janar.documents.2.fields.0.label'), value: t('d29.janar.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d29.janar.documents.2.fields.1.label'), value: t('d29.janar.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d29.janar.documents.2.fields.2.label'), value: t('d29.janar.documents.2.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d29.janar.documents.2.fields.3.label'), value: t('d29.janar.documents.2.fields.3.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d29.janar.exam.kraadiklaas.result') },
        vererohk: { result: t('d29.janar.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d29.janar.followUps.0.question'), answer: t('d29.janar.followUps.0.answer'), value: 'abi' },
        { question: t('d29.janar.followUps.1.question'), answer: t('d29.janar.followUps.1.answer'), value: 'abi' },
        { question: t('d29.janar.followUps.2.question'), answer: t('d29.janar.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d29.janar.wrongReason'),
      onWrong: { auditRisk: 4 },
      reply: { keeldu: t('d29.janar.reply.keeldu') },
    },
    {
      id: 'd29-mikk',
      name: 'Mikk Hunt',
      look: MIKK,
      wants: t('d29.mikk.wants'),
      lines: [
        { text: t('d29.mikk.lines.0.text') },
        { text: t('d29.mikk.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Mikk Hunt', sex: 'M', born: '2010-03-27', expires: '27.03.2030', photo: photoOf(MIKK) }),
        { kind: 'muu', title: t('d29.mikk.documents.1.title'), fields: [{ label: t('d29.mikk.documents.1.fields.0.label'), value: t('d29.mikk.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d29.mikk.documents.1.fields.1.label'), value: t('d29.mikk.documents.1.fields.1.value') }, { label: t('d29.mikk.documents.1.fields.2.label'), value: t('d29.mikk.documents.1.fields.2.value') }] },
      ],
      exam: {
        vererohk: { result: t('d29.mikk.exam.vererohk.result'), fact: 'exam.armid' },
        kraadiklaas: { result: t('d29.mikk.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d29.mikk.exam.stetoskoop.result') },
      },
      correct: ['saatekiri'],
      referral: 'vaimne',
      diagnosis: 'psyyhika',
      condition: 'enesevigastamine',
      followUps: [
        { question: t('d29.mikk.followUps.0.question'), answer: t('d29.mikk.followUps.0.answer'), value: 'abi' },
        { question: t('d29.mikk.followUps.1.question'), answer: t('d29.mikk.followUps.1.answer'), value: 'abi' },
        { question: t('d29.mikk.followUps.2.question'), answer: t('d29.mikk.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d29.mikk.wrongReason'),
      onWrong: { listSize: -6, burnout: 4 },
      reply: { saatekiri: t('d29.mikk.reply.saatekiri'), kinnita: t('d29.mikk.reply.kinnita'), keeldu: t('d29.mikk.reply.keeldu'), kiirabi: t('d29.mikk.reply.kiirabi') },
    },
    {
      id: 'd29-tarvo',
      name: 'Tarvo Kivirand',
      look: TARVO,
      wants: t('d29.tarvo.wants'),
      lines: [
        { text: t('d29.tarvo.lines.0.text') },
        { text: t('d29.tarvo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tarvo Kivirand', sex: 'M', born: '1977-06-02', expires: '19.08.2030', photo: photoOf(TARVO) }),
        rxRequest('Tarvo Kivirand', t('d29.tarvo.drug'), t('d29.tarvo.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d29.tarvo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d29.tarvo.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d29.tarvo.exam.stetoskoop.result') },
      },
      correct: ['kiirabi'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d29.tarvo.followUps.0.question'), answer: t('d29.tarvo.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d29.tarvo.followUps.1.question'), answer: t('d29.tarvo.followUps.1.answer'), value: 'tühi' },
        { question: t('d29.tarvo.followUps.2.question'), answer: t('d29.tarvo.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d29.tarvo.wrongReason'),
      onCorrect: { listSize: 3 },
      onWrong: { listSize: -12, burnout: 10 },
      reply: { kiirabi: t('d29.tarvo.reply.kiirabi'), kinnita: t('d29.tarvo.reply.kinnita'), keeldu: t('d29.tarvo.reply.keeldu') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd29-rutt',
      name: 'Rutt Tamm',
      look: RUTT,
      wants: t('d29.rutt.wants'),
      lines: [
        { text: t('d29.rutt.lines.0.text') },
        { text: t('d29.rutt.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rutt Tamm', sex: 'N', born: '1985-01-08', expires: '19.07.2030', photo: photoOf(RUTT) }),
        { kind: 'avaldus', title: t('d29.rutt.documents.1.title'), fields: [{ label: t('d29.rutt.documents.1.fields.0.label'), value: t('d29.rutt.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d29.rutt.documents.1.fields.1.label'), value: t('d29.rutt.documents.1.fields.1.value'), fact: 'avaldus.too' }, { label: t('d29.rutt.documents.1.fields.2.label'), value: t('d29.rutt.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' }] },
      ],
      digilugu: [
        { date: '2023-12-20', text: t('d29.rutt.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d29.rutt.exam.kraadiklaas.result') },
        vererohk: { result: t('d29.rutt.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d29.rutt.followUps.0.question'), answer: t('d29.rutt.followUps.0.answer'), value: 'tühi' },
        { question: t('d29.rutt.followUps.1.question'), answer: t('d29.rutt.followUps.1.answer'), value: 'tühi' },
        { question: t('d29.rutt.followUps.2.question'), answer: t('d29.rutt.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d29.rutt.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d29.rutt.reply.kinnita'), keeldu: t('d29.rutt.reply.keeldu') },
    },
  ],
  calls: [
    {
      atMinute: 180,
      caller: t('d29.calls.0.caller'),
      topic: t('d29.calls.0.topic'),
      text: t('d29.calls.0.text'),
      options: [
        { label: t('d29.calls.0.options.0.label'), reply: t('d29.calls.0.options.0.reply'), effects: { allies: 1, burnout: 2 } },
        { label: t('d29.calls.0.options.1.label'), reply: t('d29.calls.0.options.1.reply'), effects: { burnout: -2 } },
      ],
      ignore: { note: t('d29.calls.0.ignore.note') },
      cost: 6,
    },
    {
      atMinute: 330,
      caller: t('d29.calls.1.caller'),
      topic: t('d29.calls.1.topic'),
      text: t('d29.calls.1.text'),
      options: [
        { label: t('d29.calls.1.options.0.label'), reply: t('d29.calls.1.options.0.reply'), effects: { flag: 'kart_head_onne' } },
      ],
      ignore: { note: t('d29.calls.1.ignore.note') },
      cost: 5,
    },
  ],
  resistance: [
    {
      id: 'd29-kaart',
      hours: 1,
      label: t('d29.resistance.kaart.label'),
      desc: t('d29.resistance.kaart.desc'),
      cost: 6,
      effects: { listSize: 6 },
    },
    {
      id: 'd29-uni',
      hours: 2,
      label: t('d29.resistance.uni.label'),
      desc: t('d29.resistance.uni.desc'),
      effects: { burnout: -5, bond: 3 },
    },
  ],
  poaching: 25,
  epidemicPay: 25,
  eveningNote: t('d29.eveningNote'),
  eveningNoteDistant: t('d29.eveningNoteDistant'),
};

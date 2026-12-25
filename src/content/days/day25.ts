import { t } from '../../i18n';
import { FLU_NEGATIVE, FLU_POSITIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, referralRequest, rxRenewal, rxRequest, sickNote } from '../helpers';
import { KAI_CALLS } from '../../rules/family';
import type { DayContent, Look } from '../types';
import { RULES_D24 } from './day24';

export const RULES_D25 = [
  ...RULES_D24,
  t('d25.rules.1'),
  t('d25.rules.2'),
  t('d25.rules.3'),
];

const RAISSA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#8c5a3c', glasses: true, pale: true };
const VELLO: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'salk', shirt: '#2f3e58', pale: true };
const TIIU: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#e88aa8' };
const MAARJA: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#e0218a' };
const KRISTJAN: Look = { sex: 'M', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#34495e', pale: true };
const KALJU: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#7f8c8d', pale: true, glasses: true };
const LEMBIT: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e0218a' };
const ELVI: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#4f7a5a', glasses: true };

const EVELY: Look = { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#e67e22', pale: true };

const OLAVI: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'salk', shirt: '#566573', beard: true };

export const day25: DayContent = {
  day: 25,
  date: '2027-01-22',
  twist: 'resident_tagasi',
  weekday: t('d25.weekday'),
  newspaper: {
    masthead: t('d25.newspaper.masthead'),
    headline: t('d25.newspaper.headline'),
    sub: t('d25.newspaper.sub'),
    side: [
      t('d25.newspaper.side.0'),
      t('d25.newspaper.side.1'),
      t('d25.newspaper.side.2'),
      t('d25.newspaper.side.3'),
    ],
  },
  memoTitle: t('d25.memoTitle'),
  memo: [
    t('d25.memo.0'),
    t('d25.memo.1'),
    t('d25.memo.3'),
    t('d25.memo.2'),
  ],
  rules: RULES_D25,
  visitsEnd: 420, // epideemia: vastuvõtt tund kauem, 15:00-ni
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd25-vello',
      vaccine: true,
      name: 'Vello Rätsep',
      look: VELLO,
      wants: t('d25.vello.wants'),
      maieHint: t('maie.hint.d25-vello'),
      lines: [
        { text: t('d25.vello.lines.0.text'), fact: 'vello.soov', factLabel: t('d25.vello.lines.0.factLabel') },
        { text: t('d25.vello.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Vello Rätsep', sex: 'M', born: '1953-03-03', expires: '11.06.2028', photo: photoOf(VELLO) }),
        { kind: 'avaldus', title: t('d25.vello.documents.1.title'), fields: [{ label: t('d25.vello.documents.1.fields.0.label'), value: t('d25.vello.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d25.vello.documents.1.fields.1.label'), value: t('d25.vello.documents.1.fields.1.value') }, { label: t('d25.vello.documents.1.fields.2.label'), value: t('d25.vello.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      exam: {
        kraadiklaas: { result: t('d25.vello.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d25.vello.exam.stetoskoop.result') },
        pulsoks: { result: t('d25.vello.exam.pulsoks.result') },
        spaatel: { result: t('d25.vello.exam.spaatel.result') },
        kiirtest: FLU_POSITIVE,
      },
      discrepancies: [
        { facts: ['vello.soov', 'exam.temp'], question: t('d25.vello.discrepancies.0.question'), answer: t('d25.vello.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d25.vello.followUps.0.question'), answer: t('d25.vello.followUps.0.answer'), value: 'abi' },
        { question: t('d25.vello.followUps.1.question'), answer: t('d25.vello.followUps.1.answer'), value: 'tühi' },
        { question: t('d25.vello.followUps.2.question'), answer: t('d25.vello.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d25.vello.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d25.vello.reply.keeldu') },
    },
    {
      id: 'd25-tiiu',
      vaccine: true,
      name: 'Tiiu Paju',
      look: TIIU,
      wants: t('d25.tiiu.wants'),
      lines: [
        { text: t('d25.tiiu.lines.0.text') },
        { text: t('d25.tiiu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tiiu Paju', sex: 'N', born: '1960-10-14', expires: '02.03.2029', photo: photoOf(TIIU) }),
        { kind: 'avaldus', title: t('d25.tiiu.documents.1.title'), fields: [{ label: t('d25.tiiu.documents.1.fields.0.label'), value: t('d25.tiiu.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d25.tiiu.documents.1.fields.1.label'), value: t('d25.tiiu.documents.1.fields.1.value') }, { label: t('d25.tiiu.documents.1.fields.2.label'), value: t('d25.tiiu.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      exam: {
        kraadiklaas: { result: t('d25.tiiu.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d25.tiiu.exam.vererohk.result') },
        pulsoks: { result: t('d25.tiiu.exam.pulsoks.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'ennetus',
      followUps: [
        { question: t('d25.tiiu.followUps.0.question'), answer: t('d25.tiiu.followUps.0.answer'), value: 'tühi' },
        { question: t('d25.tiiu.followUps.1.question'), answer: t('d25.tiiu.followUps.1.answer'), value: 'tühi' },
        { question: t('d25.tiiu.followUps.2.question'), answer: t('d25.tiiu.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d25.tiiu.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d25.tiiu.reply.kinnita'), keeldu: t('d25.tiiu.reply.keeldu') },
    },
    {
      id: 'd25-maarja',
      name: 'Maarja Lill',
      look: MAARJA,
      wants: t('d25.maarja.wants'),
      lines: [
        { text: t('d25.maarja.lines.0.text') },
        { text: t('d25.maarja.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Maarja Lill', sex: 'N', born: '1989-07-21', expires: '26.11.2030', photo: photoOf(MAARJA) }),
        sickNote('Maarja Lill', t('d25.maarja.documents.1.reason'), 5),
        { kind: 'muu', title: t('d25.maarja.documents.2.title'), fields: [{ label: t('d25.maarja.documents.2.fields.0.label'), value: t('d25.maarja.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d25.maarja.documents.2.fields.1.label'), value: t('d25.maarja.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d25.maarja.documents.2.fields.2.label'), value: t('d25.maarja.documents.2.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d25.maarja.documents.2.fields.3.label'), value: t('d25.maarja.documents.2.fields.3.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d25.maarja.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d25.maarja.exam.stetoskoop.result') },
        pulsoks: { result: t('d25.maarja.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d25.maarja.followUps.0.question'), answer: t('d25.maarja.followUps.0.answer'), value: 'abi' },
        { question: t('d25.maarja.followUps.1.question'), answer: t('d25.maarja.followUps.1.answer'), value: 'tühi' },
        { question: t('d25.maarja.followUps.2.question'), answer: t('d25.maarja.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d25.maarja.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d25.maarja.reply.kinnita'), keeldu: t('d25.maarja.reply.keeldu') },
    },
    {
      id: 'd25-raissa',
      name: 'Raissa Ivanova',
      look: RAISSA,
      language: 'vene',
      companion: t('d25.raissa.companion'),
      wants: t('d25.raissa.wants'),
      lines: [
        { text: t('d25.raissa.lines.0.text'), fact: 'artjom.koha', factLabel: t('d25.raissa.lines.0.factLabel') },
        { text: t('d25.raissa.lines.1.text'), translation: t('d25.raissa.lines.1.translation'), fact: 'raissa.hingamine', factLabel: t('d25.raissa.lines.1.factLabel'), byPatient: true },
        { text: t('d25.raissa.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Raissa Ivanova', sex: 'N', born: '1946-10-30', expires: '30.10.2028', photo: photoOf(RAISSA) }),
        {
          kind: 'retsept',
          title: t('d25.raissa.documents.1.title'),
          fields: [
            { label: t('d25.raissa.documents.1.fields.0.label'), value: t('d25.raissa.documents.1.fields.0.value'), fact: 'avaldus.nimi' },
            { label: t('d25.raissa.documents.1.fields.1.label'), value: t('d25.raissa.documents.1.fields.1.value'), fact: 'retsept.ravim' },
            { label: t('d25.raissa.documents.1.fields.2.label'), value: t('d25.raissa.documents.1.fields.2.value') },
          ],
        },
      ],
      digilugu: [{ date: '2027-01-15', text: t('d25.raissa.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d25.raissa.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d25.raissa.exam.stetoskoop.result'), fact: 'exam.kops' },
        pulsoks: { result: t('d25.raissa.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      discrepancies: [
        { facts: ['artjom.koha', 'raissa.hingamine'], question: t('d25.raissa.discrepancies.0.question'), answer: t('d25.raissa.discrepancies.0.answer') },
      ],
      correct: ['kiirabi'],
      auditTool: 'pulsoks',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d25.raissa.followUps.0.question'), answer: t('d25.raissa.followUps.0.answer'), value: 'abi' },
        { question: t('d25.raissa.followUps.1.question'), answer: t('d25.raissa.followUps.1.answer'), translation: t('d25.raissa.followUps.1.translation'), byPatient: true, value: 'abi' },
        { question: t('d25.raissa.followUps.2.question'), answer: t('d25.raissa.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d25.raissa.wrongReason'),
      onWrong: { listSize: -20, burnout: 10 },
      reply: { kiirabi: t('d25.raissa.reply.kiirabi'), keeldu: t('d25.raissa.reply.keeldu'), kinnita: t('d25.raissa.reply.kinnita') },
    },
    {
      id: 'd25-evely',
      name: 'Evely Tomson',
      look: EVELY,
      wants: t('d25.evely.wants'),
      lines: [
        { text: t('d25.evely.lines.0.text') },
        { text: t('d25.evely.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Evely Tomson', sex: 'N', born: '1990-10-12', expires: '17.03.2031', photo: photoOf(EVELY) }),
        rxRequest('Evely Tomson', t('d25.evely.drug'), t('d25.evely.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d25.evely.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d25.evely.exam.stetoskoop.result') },
        spaatel: { result: t('d25.evely.exam.spaatel.result'), fact: 'exam.kurk' },
        pulsoks: { result: t('d25.evely.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d25.evely.followUps.0.question'), answer: t('d25.evely.followUps.0.answer'), value: 'abi' },
        { question: t('d25.evely.followUps.1.question'), answer: t('d25.evely.followUps.1.answer'), value: 'abi' },
        { question: t('d25.evely.followUps.2.question'), answer: t('d25.evely.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d25.evely.wrongReason'),
      onWrong: { listSize: -6, burnout: 3 },
      reply: { kinnita: t('d25.evely.reply.kinnita'), keeldu: t('d25.evely.reply.keeldu') },
    },
    {
      id: 'd25-olavi',
      name: 'Olavi Hiis',
      look: OLAVI,
      wants: t('d25.olavi.wants'),
      lines: [
        { text: t('d25.olavi.lines.0.text') },
        { text: t('d25.olavi.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Olavi Hiis', sex: 'M', born: '1963-11-27', expires: '08.08.2029', photo: photoOf(OLAVI) }),
        rxRequest('Olavi Hiis', t('d25.olavi.drug'), t('d25.olavi.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d25.olavi.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d25.olavi.exam.stetoskoop.result') },
        pulsoks: { result: t('d25.olavi.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d25.olavi.followUps.0.question'), answer: t('d25.olavi.followUps.0.answer'), value: 'abi' },
        { question: t('d25.olavi.followUps.1.question'), answer: t('d25.olavi.followUps.1.answer'), value: 'abi' },
        { question: t('d25.olavi.followUps.2.question'), answer: t('d25.olavi.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d25.olavi.wrongReason'),
      onWrong: { listSize: -7, burnout: 4 },
      reply: { saatekiri: t('d25.olavi.reply.saatekiri'), kinnita: t('d25.olavi.reply.kinnita'), keeldu: t('d25.olavi.reply.keeldu') },
    },
    {
      id: 'd25-kalju',
      name: 'Kalju Suits',
      look: KALJU,
      wants: t('d25.kalju.wants'),
      lines: [
        { text: t('d25.kalju.lines.0.text') },
        { text: t('d25.kalju.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kalju Suits', sex: 'M', born: '1951-08-16', expires: '19.04.2028', photo: photoOf(KALJU) }),
        { kind: 'retsept', title: t('d25.kalju.documents.1.title'), fields: [{ label: t('d25.kalju.documents.1.fields.0.label'), value: t('d25.kalju.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d25.kalju.documents.1.fields.1.label'), value: t('d25.kalju.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d25.kalju.documents.1.fields.2.label'), value: t('d25.kalju.documents.1.fields.2.value') }] },
      ],
      digilugu: [{ date: '2027-01-20', text: t('d25.kalju.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d25.kalju.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d25.kalju.exam.stetoskoop.result') },
        pulsoks: { result: t('d25.kalju.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_NEGATIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      followUps: [
        { question: t('d25.kalju.followUps.0.question'), answer: t('d25.kalju.followUps.0.answer'), value: 'abi' },
        { question: t('d25.kalju.followUps.1.question'), answer: t('d25.kalju.followUps.1.answer'), value: 'abi' },
        { question: t('d25.kalju.followUps.2.question'), answer: t('d25.kalju.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d25.kalju.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('d25.kalju.reply.kinnita'), keeldu: t('d25.kalju.reply.keeldu') },
    },
    {
      id: 'd25-lembit',
      // Unerohu pikendus ei ole äge abi (seda ütleb ka trahvi põhjus): uus aeg on lubatud.
      acute: false,
      name: 'Lembit Org',
      look: LEMBIT,
      wants: t('d25.lembit.wants'),
      remote: { text: t('d25.lembit.remote') },
      lines: [
        { text: t('d25.lembit.lines.0.text') },
        { text: t('d25.lembit.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Lembit Org', sex: 'M', born: '1972-12-24', expires: '29.07.2029', photo: photoOf(LEMBIT) }),
        rxRenewal('Lembit Org', t('d25.lembit.documents.1.drug')),
        { kind: 'muu', title: t('d25.lembit.documents.2.title'), fields: [{ label: t('d25.lembit.documents.2.fields.0.label'), value: t('d25.lembit.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d25.lembit.documents.2.fields.1.label'), value: t('d25.lembit.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d25.lembit.documents.2.fields.2.label'), value: t('d25.lembit.documents.2.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d25.lembit.documents.2.fields.3.label'), value: t('d25.lembit.documents.2.fields.3.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d25.lembit.exam.kraadiklaas.result') },
        vererohk: { result: t('d25.lembit.exam.vererohk.result') },
        pulsoks: { result: t('d25.lembit.exam.pulsoks.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d25.lembit.followUps.0.question'), answer: t('d25.lembit.followUps.0.answer'), value: 'tühi' },
        { question: t('d25.lembit.followUps.1.question'), answer: t('d25.lembit.followUps.1.answer'), value: 'tühi' },
        { question: t('d25.lembit.followUps.2.question'), answer: t('d25.lembit.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d25.lembit.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d25.lembit.reply.keeldu') },
    },
    {
      id: 'd25-elvi',
      name: 'Elvi Saarsoo',
      look: ELVI,
      wants: t('d25.elvi.wants'),
      walkIn: { atMinute: 150, triage: t('d25.elvi.walkIn.triage'), sameDay: false, bookedReply: t('d25.elvi.walkIn.bookedReply') },
      lines: [
        { text: t('d25.elvi.lines.0.text') },
        { text: t('d25.elvi.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Elvi Saarsoo', sex: 'N', born: '1957-04-12', expires: '12.04.2029', photo: photoOf(ELVI) }),
        referralRequest('Elvi Saarsoo', t('d25.elvi.documents.1.to'), t('d25.elvi.documents.1.reason')),
      ],
      digilugu: [
        { date: '2026-11-20', text: t('d25.elvi.digilugu.0.text'), fact: 'dl.ortopeed' },
      ],
      exam: {
        kraadiklaas: { result: t('d25.elvi.exam.kraadiklaas.result') },
        vererohk: { result: t('d25.elvi.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d25.elvi.followUps.0.question'), answer: t('d25.elvi.followUps.0.answer'), value: 'abi' },
        { question: t('d25.elvi.followUps.1.question'), answer: t('d25.elvi.followUps.1.answer'), value: 'tühi' },
        { question: t('d25.elvi.followUps.2.question'), answer: t('d25.elvi.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d25.elvi.ai'), stamp: 'keeldu' },
      wrongReason: t('d25.elvi.wrongReason'),
      onWrong: { auditRisk: 3 },
      reply: { keeldu: t('d25.elvi.reply.keeldu'), saatekiri: t('d25.elvi.reply.saatekiri') },
    },
    {
      id: 'd25-patrik',
      name: 'Patrik Lumi',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#3a5a40', pale: true },
      wants: t('d25.patrik.wants'),
      remote: { text: t('d25.patrik.remote'), atMinute: 75 },
      lines: [],
      documents: [],
      correct: ['kiirabi'],
      wrongReason: t('d25.patrik.wrongReason'),
      onWrong: { listSize: -15, burnout: 10, auditRisk: 8 },
      reply: { kiirabi: t('d25.patrik.reply.kiirabi'), kinnita: t('d25.patrik.reply.kinnita'), keeldu: t('d25.patrik.reply.keeldu') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd25-kristjan',
      name: 'Kristjan Vaher',
      look: KRISTJAN,
      wants: t('d25.kristjan.wants'),
      lines: [
        { text: t('d25.kristjan.lines.0.text'), fact: 'kristjan.palavik', factLabel: t('d25.kristjan.lines.0.factLabel') },
        { text: t('d25.kristjan.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kristjan Vaher', sex: 'M', born: '1994-02-28', expires: '13.05.2031', photo: photoOf(KRISTJAN) }),
        sickNote('Kristjan Vaher', t('d25.kristjan.documents.1.reason'), 3),
      ],
      digilugu: [
        { date: '2027-01-15', text: t('d25.kristjan.digilugu.0.text'), fact: 'dl.algus' },
      ],
      exam: {
        kraadiklaas: { result: t('d25.kristjan.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d25.kristjan.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        pulsoks: { result: t('d25.kristjan.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      discrepancies: [
        { facts: ['kristjan.palavik', 'dl.algus'], question: t('d25.kristjan.discrepancies.0.question'), answer: t('d25.kristjan.discrepancies.0.answer') },
      ],
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d25.kristjan.followUps.0.question'), answer: t('d25.kristjan.followUps.0.answer'), value: 'abi' },
        { question: t('d25.kristjan.followUps.1.question'), answer: t('d25.kristjan.followUps.1.answer'), value: 'abi' },
        { question: t('d25.kristjan.followUps.2.question'), answer: t('d25.kristjan.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d25.kristjan.wrongReason'),
      onWrong: { listSize: -10, burnout: 5 },
      reply: { saatekiri: t('d25.kristjan.reply.saatekiri'), kinnita: t('d25.kristjan.reply.kinnita') },
    },
  ],
  calls: [
    {
      ifFlag: 'triin_kaitse',
      // Kes jättis ta päeval 21 abita, sellelt ta nõu enam ei küsi.
      ifNotFlag: 'lubadus:triin_abi:murtud',
      atMinute: 240,
      caller: t('d25.calls.0.caller'),
      topic: t('d25.calls.0.topic'),
      text: t('d25.calls.0.text'),
      options: [
        { label: t('d25.calls.0.options.0.label'), reply: t('d25.calls.0.options.0.reply'), effects: { flag: 'triin_tunnistab', burnout: 3 } },
        { label: t('d25.calls.0.options.1.label'), reply: t('d25.calls.0.options.1.reply'), effects: { flag: 'triin_vaikib' } },
      ],
      ignore: { note: t('d25.calls.0.ignore.note'), effects: { flag: 'triin_vaikib' } },
      cost: 10,
    },
    {
      minBond: KAI_CALLS,
      silent: t('d25.calls.1.silent'),
      atMinute: 330,
      caller: t('d25.calls.1.caller'),
      topic: t('d25.calls.1.topic'),
      text: t('d25.calls.1.text'),
      options: [
        { label: t('d25.calls.1.options.0.label'), reply: t('d25.calls.1.options.0.reply'), promise: 'mia_lumi' },
        { label: t('d25.calls.1.options.1.label'), reply: t('d25.calls.1.options.1.reply'), effects: { burnout: 2, bond: -3 } },
      ],
      ignore: { note: t('d25.calls.1.ignore.note'), effects: { burnout: 3, bond: -5 } },
      cost: 5,
    },
  ],
  resistance: [
    {
      id: 'd25-kaust',
      hours: 2,
      label: t('d25.resistance.kaust.label'),
      desc: t('d25.resistance.kaust.desc'),
      effects: { burnout: 2, flag: 'kaust_korras' },
    },
    {
      // Meelega kolm tundi: kausta ja peo vahel peab valima (neljast tunnist ei jätku mõlemaks).
      id: 'd25-lumi',
      hours: 3,
      keeps: 'mia_lumi',
      label: t('d25.resistance.lumi.label'),
      desc: t('d25.resistance.lumi.desc'),
      effects: { burnout: -4, bond: 9, flag: 'mia_lumi_kaisid' },
      note: t('promise.mia_lumi.peetud'),
      missed: { note: t('d25.resistance.lumi.missed'), effects: { bond: -4 } },
    },
    {
      id: 'd25-saun',
      hours: 2,
      label: t('d25.resistance.saun.label'),
      desc: t('d25.resistance.saun.desc'),
      cost: 15,
      effects: { burnout: -6, bond: 5 },
    },
  ],
  poaching: 15,
  epidemicPay: 40,
  eveningNote: t('d25.eveningNote'),
};

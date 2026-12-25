import { TRUST_EARLY } from '../../rules/maie';
import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest, sickNote, startField } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D26 } from './day26';

export const RULES_D27 = [
  ...RULES_D26,
  t('d27.rules.1'),
  t('d27.rules.2'),
  t('d27.rules.3'),
];

const SANDER: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#fdcb6e' };
const ANNELI: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#55efc4' };
const RAIMO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'kiilas', shirt: '#ffffff', beard: true };
const GRETEL: Look = { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#fab1a0' };
const TONIS: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#2d3436', pale: true };
const EGLE: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#e0218a' };
const ALEKS: Look = { sex: 'M', age: 'noor', skin: SKIN.roosa, hair: HAIR.must, hairStyle: 'salk', shirt: '#2d3436', pale: true };
const ANNIKA: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#fab1a0', pale: true };
const JOOSEP: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#8d6e63', glasses: true };

const MAIRI: Look = { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#d35400' };

export const day27: DayContent = {
  day: 27,
  date: '2027-01-26',
  weekday: t('d27.weekday'),
  newspaper: {
    masthead: t('d27.newspaper.masthead'),
    headline: t('d27.newspaper.headline'),
    sub: t('d27.newspaper.sub'),
    side: [
      t('d27.newspaper.side.0'),
      t('d27.newspaper.side.1'),
      t('d27.newspaper.side.2'),
      t('d27.newspaper.side.3'),
    ],
  },
  memoTitle: t('d27.memoTitle'),
  memo: [
    t('d27.memo.0'),
    t('d27.memo.1'),
    t('d27.memo.2'),
  ],
  rules: RULES_D27,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin', 'kurnatus', 'arevus', 'psyyhika'],
  budget: true,
  patients: [
    {
      id: 'd27-sander',
      name: 'Sander Mägi',
      look: SANDER,
      wants: t('d27.sander.wants'),
      maieHint: t('maie.hint.d27-sander'),
      lines: [
        { text: t('d27.sander.lines.0.text'), fact: 'sander.terve', factLabel: t('d27.sander.lines.0.factLabel') },
        { text: t('d27.sander.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Sander Mägi', sex: 'M', born: '2003-02-11', expires: '11.02.2032', photo: photoOf(SANDER) }),
        { kind: 'avaldus', title: t('d27.sander.documents.1.title'), fields: [{ label: t('d27.sander.documents.1.fields.0.label'), value: t('d27.sander.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.sander.documents.1.fields.1.label'), value: t('d27.sander.documents.1.fields.1.value'), fact: 'avaldus.too' }, { label: t('d27.sander.documents.1.fields.2.label'), value: t('d27.sander.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' }] },
      ],
      digilugu: [
        { date: '2027-01-14', text: t('d27.sander.digilugu.0.text'), fact: 'dl.salmonella' },
      ],
      exam: {
        kraadiklaas: { result: t('d27.sander.exam.kraadiklaas.result') },
        vererohk: { result: t('d27.sander.exam.vererohk.result') },
      },
      discrepancies: [
        { facts: ['sander.terve', 'dl.salmonella'], question: t('d27.sander.discrepancies.0.question'), answer: t('d27.sander.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d27.sander.followUps.0.question'), answer: t('d27.sander.followUps.0.answer'), value: 'abi' },
        { question: t('d27.sander.followUps.1.question'), answer: t('d27.sander.followUps.1.answer'), value: 'tühi' },
        { question: t('d27.sander.followUps.2.question'), answer: t('d27.sander.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d27.sander.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d27.sander.reply.keeldu') },
    },
    {
      id: 'd27-anneli',
      name: 'Anneli Kurg',
      look: ANNELI,
      wants: t('d27.anneli.wants'),
      lines: [
        { text: t('d27.anneli.lines.0.text') },
        { text: t('d27.anneli.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Anneli Kurg', sex: 'N', born: '1976-06-23', expires: '30.05.2030', photo: photoOf(ANNELI) }),
        { kind: 'avaldus', title: t('d27.anneli.documents.1.title'), fields: [{ label: t('d27.anneli.documents.1.fields.0.label'), value: t('d27.anneli.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.anneli.documents.1.fields.1.label'), value: t('d27.anneli.documents.1.fields.1.value'), fact: 'avaldus.too' }, { label: t('d27.anneli.documents.1.fields.2.label'), value: t('d27.anneli.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' }, startField('27.01.2027')] },
      ],
      digilugu: [
        { date: '2025-10-03', text: t('d27.anneli.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d27.anneli.exam.kraadiklaas.result') },
        vererohk: { result: t('d27.anneli.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      discrepancies: [{ facts: ['avaldus.kohulahtisus', 'jutt.kohutobi'], question: t('d27.anneli.discrepancies.0.question'), answer: t('d27.anneli.discrepancies.0.answer') }],
      followUps: [
        { question: t('d27.anneli.followUps.0.question'), answer: t('d27.anneli.followUps.0.answer'), value: 'abi', key: true, fact: 'jutt.kohutobi', factLabel: t('d27.anneli.followUps.0.factLabel') },
        { question: t('d27.anneli.followUps.1.question'), answer: t('d27.anneli.followUps.1.answer'), value: 'tühi' },
        { question: t('d27.anneli.followUps.2.question'), answer: t('d27.anneli.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d27.anneli.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 12 },
      reply: { kinnita: t('d27.anneli.reply.kinnita'), keeldu: t('d27.anneli.reply.keeldu') },
    },
    {
      id: 'd27-raimo',
      name: 'Raimo Pihlak',
      look: RAIMO,
      wants: t('d27.raimo.wants'),
      lines: [
        { text: t('d27.raimo.lines.0.text') },
        { text: t('d27.raimo.lines.1.text'), fact: 'raimo.kasi', factLabel: t('d27.raimo.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Raimo Pihlak', sex: 'M', born: '1981-04-04', expires: '19.09.2029', photo: photoOf(RAIMO) }),
        { kind: 'avaldus', title: t('d27.raimo.documents.1.title'), fields: [{ label: t('d27.raimo.documents.1.fields.0.label'), value: t('d27.raimo.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.raimo.documents.1.fields.1.label'), value: t('d27.raimo.documents.1.fields.1.value'), fact: 'avaldus.too' }, { label: t('d27.raimo.documents.1.fields.2.label'), value: t('d27.raimo.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' }] },
      ],
      exam: {
        kraadiklaas: { result: t('d27.raimo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d27.raimo.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d27.raimo.followUps.0.question'), answer: t('d27.raimo.followUps.0.answer'), value: 'abi' },
        { question: t('d27.raimo.followUps.1.question'), answer: t('d27.raimo.followUps.1.answer'), value: 'abi' },
        { question: t('d27.raimo.followUps.2.question'), answer: t('d27.raimo.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d27.raimo.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d27.raimo.reply.keeldu') },
    },
    {
      id: 'd27-gretel',
      name: 'Gretel Uus',
      look: GRETEL,
      wants: t('d27.gretel.wants'),
      lines: [
        { text: t('d27.gretel.lines.0.text') },
        { text: t('d27.gretel.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Gretel Uus', sex: 'N', born: '1990-10-29', expires: '13.12.2030', photo: photoOf(GRETEL) }),
        { kind: 'avaldus', title: t('d27.gretel.documents.1.title'), fields: [{ label: t('d27.gretel.documents.1.fields.0.label'), value: t('d27.gretel.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.gretel.documents.1.fields.1.label'), value: t('d27.gretel.documents.1.fields.1.value'), fact: 'avaldus.too' }, { label: t('d27.gretel.documents.1.fields.2.label'), value: t('d27.gretel.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' }] },
      ],
      digilugu: [
        { date: '2025-07-15', text: t('d27.gretel.digilugu.0.text') },
        { date: '2025-08-02', text: t('d27.gretel.digilugu.1.text') },
        { date: '2025-08-09', text: t('d27.gretel.digilugu.2.text'), fact: 'dl.kontroll' },
      ],
      exam: {
        kraadiklaas: { result: t('d27.gretel.exam.kraadiklaas.result') },
        vererohk: { result: t('d27.gretel.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d27.gretel.followUps.0.question'), answer: t('d27.gretel.followUps.0.answer'), value: 'tühi' },
        { question: t('d27.gretel.followUps.1.question'), answer: t('d27.gretel.followUps.1.answer'), value: 'tühi' },
        { question: t('d27.gretel.followUps.2.question'), answer: t('d27.gretel.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d27.gretel.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d27.gretel.reply.kinnita'), keeldu: t('d27.gretel.reply.keeldu') },
    },
    {
      id: 'd27-mairi',
      acute: true,
      name: 'Mairi Kiviselg',
      look: MAIRI,
      wants: t('d27.mairi.wants'),
      lines: [
        { text: t('d27.mairi.lines.0.text') },
        { text: t('d27.mairi.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Mairi Kiviselg', sex: 'N', born: '1988-12-12', expires: '02.10.2031', photo: photoOf(MAIRI) }),
        rxRequest('Mairi Kiviselg', t('d27.mairi.drug'), t('d27.mairi.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d27.mairi.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d27.mairi.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d27.mairi.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d27.mairi.followUps.0.question'), answer: t('d27.mairi.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d27.mairi.followUps.1.question'), answer: t('d27.mairi.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d27.mairi.followUps.2.question'), answer: t('d27.mairi.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d27.mairi.wrongReason'),
      onWrong: { listSize: -5, burnout: 4 },
      reply: { kinnita: t('d27.mairi.reply.kinnita'), keeldu: t('d27.mairi.reply.keeldu') },
    },
    {
      id: 'd27-egle',
      name: 'Egle Valge',
      look: EGLE,
      wants: t('d27.egle.wants'),
      lines: [
        { text: t('d27.egle.lines.0.text') },
        { text: t('d27.egle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Egle Valge', sex: 'N', born: '1999-05-08', expires: '22.10.2031', photo: photoOf(EGLE) }),
        { kind: 'avaldus', title: t('d27.egle.documents.1.title'), fields: [{ label: t('d27.egle.documents.1.fields.0.label'), value: t('d27.egle.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.egle.documents.1.fields.1.label'), value: t('d27.egle.documents.1.fields.1.value'), fact: 'avaldus.too' }, { label: t('d27.egle.documents.1.fields.2.label'), value: t('d27.egle.documents.1.fields.2.value'), fact: 'avaldus.kohulahtisus' }] },
        { kind: 'muu', title: t('d27.egle.documents.2.title'), fields: [{ label: t('d27.egle.documents.2.fields.0.label'), value: t('d27.egle.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.egle.documents.2.fields.1.label'), value: t('d27.egle.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d27.egle.documents.2.fields.2.label'), value: t('d27.egle.documents.2.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d27.egle.documents.2.fields.3.label'), value: t('d27.egle.documents.2.fields.3.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d27.egle.exam.kraadiklaas.result') },
        vererohk: { result: t('d27.egle.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d27.egle.followUps.0.question'), answer: t('d27.egle.followUps.0.answer'), value: 'tühi' },
        { question: t('d27.egle.followUps.1.question'), answer: t('d27.egle.followUps.1.answer'), value: 'tühi' },
        { question: t('d27.egle.followUps.2.question'), answer: t('d27.egle.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d27.egle.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d27.egle.reply.keeldu') },
    },
    {
      id: 'd27-aleks',
      name: 'Aleks Vilu',
      look: ALEKS,
      companion: t('d27.aleks.companion'),
      wants: t('d27.aleks.wants'),
      lines: [
        { text: t('d27.aleks.lines.0.text') },
        { text: t('d27.aleks.lines.1.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Aleks Vilu', sex: 'M', born: '2004-10-02', expires: '30.09.2031', photo: photoOf(ALEKS) }),
      ],
      digilugu: [
        { date: '2024-05-14', text: t('d27.aleks.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('d27.aleks.exam.vererohk.result') },
        kraadiklaas: { result: t('d27.aleks.exam.kraadiklaas.result') },
        pulsoks: { result: t('d27.aleks.exam.pulsoks.result') },
      },
      correct: ['kiirabi'],
      diagnosis: 'psyyhika',
      condition: 'psuhhoos',
      followUps: [
        { question: t('d27.aleks.followUps.0.question'), answer: t('d27.aleks.followUps.0.answer'), value: 'abi', byPatient: true },
        { question: t('d27.aleks.followUps.1.question'), answer: t('d27.aleks.followUps.1.answer'), value: 'tühi' },
        { question: t('d27.aleks.followUps.2.question'), answer: t('d27.aleks.followUps.2.answer'), value: 'abi', byPatient: true },
      ],
      wrongReason: t('d27.aleks.wrongReason'),
      onWrong: { listSize: -10, burnout: 8 },
      reply: { kiirabi: t('d27.aleks.reply.kiirabi'), saatekiri: t('d27.aleks.reply.saatekiri'), kinnita: t('d27.aleks.reply.kinnita'), keeldu: t('d27.aleks.reply.keeldu') },
    },
    {
      id: 'd27-annika',
      name: 'Annika Eller',
      look: ANNIKA,
      wants: t('d27.annika.wants'),
      lines: [
        { text: t('d27.annika.lines.0.text') },
        { text: t('d27.annika.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Annika Eller', sex: 'N', born: '1996-06-30', expires: '12.03.2029', photo: photoOf(ANNIKA) }),
        { kind: 'muu', title: t('d27.annika.documents.1.title'), fields: [{ label: t('d27.annika.documents.1.fields.0.label'), value: t('d27.annika.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.annika.documents.1.fields.1.label'), value: t('d27.annika.documents.1.fields.1.value'), fact: 'epds.skoor' }, { label: t('d27.annika.documents.1.fields.2.label'), value: t('d27.annika.documents.1.fields.2.value'), fact: 'epds.suits' }, { label: t('d27.annika.documents.1.fields.3.label'), value: t('d27.annika.documents.1.fields.3.value') }] },
      ],
      digilugu: [
        { date: '2026-10-21', text: t('d27.annika.digilugu.0.text'), fact: 'dl.hb' },
      ],
      exam: {
        vererohk: { result: t('d27.annika.exam.vererohk.result') },
        kraadiklaas: { result: t('d27.annika.exam.kraadiklaas.result') },
        pulsoks: { result: t('d27.annika.exam.pulsoks.result') },
      },
      correct: ['saatekiri'],
      referral: 'vaimne',
      diagnosis: 'kurnatus',
      condition: 'sunnitusjargne',
      followUps: [
        { question: t('d27.annika.followUps.0.question'), answer: t('d27.annika.followUps.0.answer'), value: 'abi' },
        { question: t('d27.annika.followUps.1.question'), answer: t('d27.annika.followUps.1.answer'), value: 'abi' },
        { question: t('d27.annika.followUps.2.question'), answer: t('d27.annika.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d27.annika.wrongReason'),
      onWrong: { listSize: -6, burnout: 3 },
      reply: { saatekiri: t('d27.annika.reply.saatekiri'), kinnita: t('d27.annika.reply.kinnita'), keeldu: t('d27.annika.reply.keeldu') },
    },
    {
      id: 'd27-joosep',
      name: 'Joosep Paas',
      look: JOOSEP,
      wants: t('d27.joosep.wants'),
      remote: { text: t('d27.joosep.remote'), correct: ['vastuvott', 'saatekiri'], wrongReason: t('d27.joosep.remoteWrong'), reply: { saatekiri: t('d27.joosep.remoteReferred'), kinnita: t('d27.joosep.reply.kinnita'), keeldu: t('d27.joosep.reply.keeldu') } },
      lines: [
        { text: t('d27.joosep.lines.0.text') },
        { text: t('d27.joosep.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Joosep Paas', sex: 'M', born: '1946-02-08', expires: '17.10.2028', photo: photoOf(JOOSEP) }),
        { kind: 'muu', title: t('d27.joosep.documents.1.title'), fields: [{ label: t('d27.joosep.documents.1.fields.0.label'), value: t('d27.joosep.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.joosep.documents.1.fields.1.label'), value: t('d27.joosep.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d27.joosep.documents.1.fields.2.label'), value: t('d27.joosep.documents.1.fields.2.value') }, { label: t('d27.joosep.documents.1.fields.3.label'), value: t('d27.joosep.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d27.joosep.documents.1.fields.4.label'), value: t('d27.joosep.documents.1.fields.4.value'), fact: 'estq.suits' }] },
      ],
      digilugu: [
        { date: '2026-04-02', text: t('d27.joosep.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('d27.joosep.exam.vererohk.result') },
        kraadiklaas: { result: t('d27.joosep.exam.kraadiklaas.result') },
        pulsoks: { result: t('d27.joosep.exam.pulsoks.result') },
      },
      correct: ['saatekiri'],
      referral: 'vaimne',
      diagnosis: 'kurnatus',
      condition: 'uksildus',
      followUps: [
        { question: t('d27.joosep.followUps.0.question'), answer: t('d27.joosep.followUps.0.answer'), value: 'abi' },
        { question: t('d27.joosep.followUps.1.question'), answer: t('d27.joosep.followUps.1.answer'), value: 'abi' },
        { question: t('d27.joosep.followUps.2.question'), answer: t('d27.joosep.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d27.joosep.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('d27.joosep.reply.saatekiri'), kinnita: t('d27.joosep.reply.kinnita'), keeldu: t('d27.joosep.reply.keeldu') },
    },
    {
      id: 'd27-meinhard',
      name: 'Meinhard Randoja',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#af601a', glasses: true },
      wants: t('d27.meinhard.wants'),
      remote: { text: t('d27.meinhard.remote') },
      lines: [{ text: t('d27.meinhard.lines.0.text') }, { text: t('d27.meinhard.lines.1.text') }],
      documents: [
        {
          kind: 'muu', title: t('d27.meinhard.photo.title'), fields: [
            { label: t('d27.meinhard.photo.0.label'), value: t('d27.meinhard.photo.0.value'), fact: 'foto.koht' },
            { label: t('d27.meinhard.photo.1.label'), value: t('d27.meinhard.photo.1.value'), fact: 'foto.nahk' },
          ],
        },
      ],
      digilugu: [
        { date: '2022-05-19', text: t('d27.meinhard.digilugu.0'), fact: 'dl.teetanus' },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d27.meinhard.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d27.meinhard.reply.keeldu'), kinnita: t('d27.meinhard.reply.kinnita') },
    },
    {
      id: 'd27-evald',
      name: 'Evald Nurmis',
      look: { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#577590', glasses: true },
      wants: t('d27.evald.wants'),
      remote: { text: t('d27.evald.remote') },
      lines: [{ text: t('d27.evald.lines.0.text') }, { text: t('d27.evald.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2027-01-22', text: t('d27.evald.digilugu.0.text'), fact: 'dl.malutest' },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d27.evald.wrongReason'),
      onWrong: { auditRisk: 5 },
      reply: { keeldu: t('d27.evald.reply.keeldu'), saatekiri: t('d27.evald.reply.saatekiri') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd27-tonis',
      name: 'Tõnis Raud',
      look: TONIS,
      wants: t('d27.tonis.wants'),
      lines: [
        { text: t('d27.tonis.lines.0.text') },
        { text: t('d27.tonis.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tõnis Raud', sex: 'M', born: '1972-01-17', expires: '06.07.2029', photo: photoOf(TONIS) }),
        { kind: 'muu', title: t('d27.tonis.documents.1.title'), fields: [{ label: t('d27.tonis.documents.1.fields.0.label'), value: t('d27.tonis.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d27.tonis.documents.1.fields.1.label'), value: t('d27.tonis.documents.1.fields.1.value'), fact: 'estq.dep' }, { label: t('d27.tonis.documents.1.fields.2.label'), value: t('d27.tonis.documents.1.fields.2.value') }, { label: t('d27.tonis.documents.1.fields.3.label'), value: t('d27.tonis.documents.1.fields.3.value'), fact: 'estq.kurn' }, { label: t('d27.tonis.documents.1.fields.4.label'), value: t('d27.tonis.documents.1.fields.4.value'), fact: 'estq.suits' }] },
        sickNote('Tõnis Raud', t('d27.tonis.documents.2.reason'), 14),
      ],
      exam: {
        vererohk: { result: t('d27.tonis.exam.vererohk.result') },
        kraadiklaas: { result: t('d27.tonis.exam.kraadiklaas.result') },
        pulsoks: { result: t('d27.tonis.exam.pulsoks.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'kurnatus',
      followUps: [
        { question: t('d27.tonis.followUps.0.question'), answer: t('d27.tonis.followUps.0.answer'), value: 'abi' },
        { question: t('d27.tonis.followUps.1.question'), answer: t('d27.tonis.followUps.1.answer'), value: 'abi' },
        { question: t('d27.tonis.followUps.2.question'), answer: t('d27.tonis.followUps.2.answer'), value: 'tühi' },
      ],
      condition: 'labipolemine',
      wrongReason: t('d27.tonis.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('d27.tonis.reply.kinnita'), keeldu: t('d27.tonis.reply.keeldu') },
    },
  ],
  calls: [
    {
      ifFlag: 'maie_palk',
      // Toompeale pakub end ainult see, kes sind usaldab.
      minTrust: TRUST_EARLY,
      atMinute: 260,
      caller: t('d27.calls.0.caller'),
      topic: t('d27.calls.0.topic'),
      text: t('d27.calls.0.text'),
      options: [
        { label: t('d27.calls.0.options.0.label'), reply: t('d27.calls.0.options.0.reply'), effects: { flag: 'maie_tunnistab', burnout: -3 } },
        { label: t('d27.calls.0.options.1.label'), reply: t('d27.calls.0.options.1.reply') },
      ],
      ignore: { note: t('d27.calls.0.ignore.note') },
      cost: 6,
    },
    {
      ifFlag: 'maie_lahkus',
      atMinute: 260,
      caller: t('d27.calls.1.caller'),
      topic: t('d27.calls.1.topic'),
      text: t('d27.calls.1.text'),
      options: [
        { label: t('d27.calls.1.options.0.label'), reply: t('d27.calls.1.options.0.reply'), effects: { flag: 'maie_tagasi', burnout: -6 } },
        { label: t('d27.calls.1.options.1.label'), reply: t('d27.calls.1.options.1.reply'), effects: { burnout: 3 } },
      ],
      ignore: { note: t('d27.calls.1.ignore.note'), effects: { burnout: 2 } },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd27-kone',
      hours: 2,
      label: t('d27.resistance.kone.label'),
      desc: t('d27.resistance.kone.desc'),
      effects: { burnout: 3, flag: 'kone_valmis' },
    },
  ],
  poaching: 25,
  epidemicPay: 25,
  eveningNote: t('d27.eveningNote'),
};

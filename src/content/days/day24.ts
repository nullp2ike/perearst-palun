import { t } from '../../i18n';
import { FLU_POSITIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRenewal, sickNote, rxRequest } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D23 } from './day23';

export const RULES_D24 = [
  ...RULES_D23,
  t('d24.rules.1'),
  t('d24.rules.2'),
];

const RASMUS: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e0218a', pale: true };
const YLO: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#4b5d67' };
const MARINA: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'nutt', shirt: '#8e44ad', pale: true };
const KAIDO: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#0984e3' };
const HELVE: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#fdcb6e', glasses: true };
const ANDRES: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'salk', shirt: '#556b2f' };
const HELLE: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#d35400' };
const SIGRID: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#00b894', pale: true };

const HELMUT: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#546e7a', glasses: true };

export const day24: DayContent = {
  day: 24,
  date: '2027-01-21',
  weekday: t('d24.weekday'),
  newspaper: {
    masthead: t('d24.newspaper.masthead'),
    headline: t('d24.newspaper.headline'),
    sub: t('d24.newspaper.sub'),
    side: [
      t('d24.newspaper.side.0'),
      t('d24.newspaper.side.1'),
      t('d24.newspaper.side.2'),
      t('d24.newspaper.side.3'),
    ],
  },
  memoTitle: t('d24.memoTitle'),
  memo: [
    t('d24.memo.0'),
    t('d24.memo.1'),
    t('d24.memo.2'),
  ],
  rules: RULES_D24,
  visitsEnd: 420, // epideemia: vastuvõtt tund kauem, 15:00-ni
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'pulsoks', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd24-rasmus',
      name: 'Rasmus Kivi',
      look: RASMUS,
      wants: t('d24.rasmus.wants'),
      lines: [
        { text: t('d24.rasmus.lines.0.text') },
        { text: t('d24.rasmus.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rasmus Kivi', sex: 'M', born: '1988-04-14', expires: '30.10.2030', photo: photoOf(RASMUS) }),
        sickNote('Rasmus Kivi', t('d24.rasmus.documents.1.reason'), 5),
        { kind: 'muu', title: t('d24.rasmus.documents.2.title'), fields: [{ label: t('d24.rasmus.documents.2.fields.0.label'), value: t('d24.rasmus.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d24.rasmus.documents.2.fields.1.label'), value: t('d24.rasmus.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d24.rasmus.documents.2.fields.2.label'), value: t('d24.rasmus.documents.2.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d24.rasmus.documents.2.fields.3.label'), value: t('d24.rasmus.documents.2.fields.3.value') }] },
        { kind: 'kliinik', title: t('d24.rasmus.documents.3.title'), fields: [{ label: t('d24.rasmus.documents.3.fields.0.label'), value: t('d24.rasmus.documents.3.fields.0.value') }, { label: t('d24.rasmus.documents.3.fields.1.label'), value: t('d24.rasmus.documents.3.fields.1.value') }, { label: t('d24.rasmus.documents.3.fields.2.label'), value: t('d24.rasmus.documents.3.fields.2.value') }, { label: t('d24.rasmus.documents.3.fields.3.label'), value: t('d24.rasmus.documents.3.fields.3.value') }], evidence: true, evidenceId: 'gripiplaan' },
      ],
      exam: {
        kraadiklaas: { result: t('d24.rasmus.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d24.rasmus.exam.stetoskoop.result') },
        pulsoks: { result: t('d24.rasmus.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d24.rasmus.followUps.0.question'), answer: t('d24.rasmus.followUps.0.answer'), value: 'abi' },
        { question: t('d24.rasmus.followUps.1.question'), answer: t('d24.rasmus.followUps.1.answer'), value: 'abi' },
        { question: t('d24.rasmus.followUps.2.question'), answer: t('d24.rasmus.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d24.rasmus.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d24.rasmus.reply.kinnita'), keeldu: t('d24.rasmus.reply.keeldu') },
    },
    {
      id: 'd24-ylo',
      name: 'Ülo Saar',
      look: YLO,
      wants: t('d24.ylo.wants'),
      remote: { text: t('d24.ylo.remote') },
      lines: [
        { text: t('d24.ylo.lines.0.text') },
        { text: t('d24.ylo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ülo Saar', sex: 'M', born: '1957-12-01', expires: '18.08.2028', photo: photoOf(YLO) }),
        rxRenewal('Ülo Saar', t('d24.ylo.documents.1.drug')),
        { kind: 'muu', title: t('d24.ylo.documents.2.title'), fields: [{ label: t('d24.ylo.documents.2.fields.0.label'), value: t('d24.ylo.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d24.ylo.documents.2.fields.1.label'), value: t('d24.ylo.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d24.ylo.documents.2.fields.2.label'), value: t('d24.ylo.documents.2.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d24.ylo.documents.2.fields.3.label'), value: t('d24.ylo.documents.2.fields.3.value') }] },
      ],
      exam: {
        vererohk: { result: t('d24.ylo.exam.vererohk.result'), fact: 'exam.rr' },
        kraadiklaas: { result: t('d24.ylo.exam.kraadiklaas.result') },
        pulsoks: { result: t('d24.ylo.exam.pulsoks.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d24.ylo.followUps.0.question'), answer: t('d24.ylo.followUps.0.answer'), value: 'tühi' },
        { question: t('d24.ylo.followUps.1.question'), answer: t('d24.ylo.followUps.1.answer'), value: 'tühi' },
        { question: t('d24.ylo.followUps.2.question'), answer: t('d24.ylo.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d24.ylo.ai'), stamp: 'kinnita' },
      wrongReason: t('d24.ylo.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d24.ylo.reply.keeldu') },
    },
    {
      id: 'd24-marina',
      name: 'Marina Ivanova',
      look: MARINA,
      wants: t('d24.marina.wants'),
      lines: [
        { text: t('d24.marina.lines.0.text') },
        { text: t('d24.marina.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Marina Ivanova', sex: 'N', born: '1964-09-18', expires: '04.04.2029', photo: photoOf(MARINA) }),
        sickNote('Marina Ivanova', t('d24.marina.documents.1.reason'), 5),
        { kind: 'muu', title: t('d24.marina.documents.2.title'), fields: [{ label: t('d24.marina.documents.2.fields.0.label'), value: t('d24.marina.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d24.marina.documents.2.fields.1.label'), value: t('d24.marina.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d24.marina.documents.2.fields.2.label'), value: t('d24.marina.documents.2.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d24.marina.documents.2.fields.3.label'), value: t('d24.marina.documents.2.fields.3.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d24.marina.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d24.marina.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        pulsoks: { result: t('d24.marina.exam.pulsoks.result'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kiirabi'],
      auditTool: 'pulsoks',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d24.marina.followUps.0.question'), answer: t('d24.marina.followUps.0.answer'), value: 'abi' },
        { question: t('d24.marina.followUps.1.question'), answer: t('d24.marina.followUps.1.answer'), value: 'abi' },
        { question: t('d24.marina.followUps.2.question'), answer: t('d24.marina.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d24.marina.wrongReason'),
      onWrong: { listSize: -15, burnout: 8 },
      reply: { kiirabi: t('d24.marina.reply.kiirabi'), kinnita: t('d24.marina.reply.kinnita') },
    },
    {
      id: 'd24-kaido',
      name: 'Kaido Mölder',
      look: KAIDO,
      wants: t('d24.kaido.wants'),
      lines: [
        { text: t('d24.kaido.lines.0.text') },
        { text: t('d24.kaido.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kaido Mölder', sex: 'M', born: '1979-01-26', expires: '13.09.2029', photo: photoOf(KAIDO) }),
        sickNote('Kaido Mölder', t('d24.kaido.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d24.kaido.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d24.kaido.exam.stetoskoop.result') },
        pulsoks: { result: t('d24.kaido.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d24.kaido.followUps.0.question'), answer: t('d24.kaido.followUps.0.answer'), value: 'abi' },
        { question: t('d24.kaido.followUps.1.question'), answer: t('d24.kaido.followUps.1.answer'), value: 'tühi' },
        { question: t('d24.kaido.followUps.2.question'), answer: t('d24.kaido.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d24.kaido.wrongReason'),
      onWrong: { listSize: -8, burnout: 3 },
      reply: { kinnita: t('d24.kaido.reply.kinnita'), keeldu: t('d24.kaido.reply.keeldu') },
    },
    {
      id: 'd24-helve',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Helve Lambot',
      look: HELVE,
      wants: t('d24.helve.wants'),
      remote: { text: t('d24.helve.remote') },
      lines: [
        { text: t('d24.helve.lines.0.text') },
        { text: t('d24.helve.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Helve Lambot', sex: 'N', born: '1951-05-30', expires: '22.01.2029', photo: photoOf(HELVE) }),
        { kind: 'muu', title: t('d24.helve.documents.1.title'), fields: [{ label: t('d24.helve.documents.1.fields.0.label'), value: t('d24.helve.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d24.helve.documents.1.fields.1.label'), value: t('d24.helve.documents.1.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d24.helve.documents.1.fields.2.label'), value: t('d24.helve.documents.1.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d24.helve.documents.1.fields.3.label'), value: t('d24.helve.documents.1.fields.3.value') }] },
        { kind: 'avaldus', title: t('d24.helve.documents.2.title'), fields: [{ label: t('d24.helve.documents.2.fields.0.label'), value: t('d24.helve.documents.2.fields.0.value') }, { label: t('d24.helve.documents.2.fields.1.label'), value: t('d24.helve.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d24.helve.documents.2.fields.2.label'), value: t('d24.helve.documents.2.fields.2.value'), fact: 'avaldus.allkiri' }, { label: t('d24.helve.documents.2.fields.3.label'), value: t('d24.helve.documents.2.fields.3.value') }, { label: t('d24.helve.documents.2.fields.4.label'), value: t('d24.helve.documents.2.fields.4.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d24.helve.exam.kraadiklaas.result') },
        vererohk: { result: t('d24.helve.exam.vererohk.result') },
        pulsoks: { result: t('d24.helve.exam.pulsoks.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d24.helve.followUps.0.question'), answer: t('d24.helve.followUps.0.answer'), value: 'tühi' },
        { question: t('d24.helve.followUps.1.question'), answer: t('d24.helve.followUps.1.answer'), value: 'tühi' },
        { question: t('d24.helve.followUps.2.question'), answer: t('d24.helve.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d24.helve.wrongReason'),
      onCorrect: { listSize: 1 },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d24.helve.reply.kinnita'), keeldu: t('d24.helve.reply.keeldu') },
    },
    {
      id: 'd24-helmut',
      name: 'Helmut Reinsalu',
      look: HELMUT,
      wants: t('d24.helmut.wants'),
      lines: [
        { text: t('d24.helmut.lines.0.text') },
        { text: t('d24.helmut.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Helmut Reinsalu', sex: 'M', born: '1955-03-21', expires: '08.08.2029', photo: photoOf(HELMUT) }),
        rxRequest('Helmut Reinsalu', t('d24.helmut.drug'), t('d24.helmut.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d24.helmut.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d24.helmut.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d24.helmut.exam.stetoskoop.result') },
        pulsoks: { result: t('d24.helmut.exam.pulsoks.result'), fact: 'exam.spo2' },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d24.helmut.followUps.0.question'), answer: t('d24.helmut.followUps.0.answer'), value: 'abi' },
        { question: t('d24.helmut.followUps.1.question'), answer: t('d24.helmut.followUps.1.answer'), value: 'abi' },
        { question: t('d24.helmut.followUps.2.question'), answer: t('d24.helmut.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d24.helmut.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('d24.helmut.reply.kinnita'), keeldu: t('d24.helmut.reply.keeldu'), kiirabi: t('d24.helmut.reply.kiirabi') },
    },
    {
      id: 'd24-andres',
      name: 'Andres Lepik',
      look: ANDRES,
      wants: t('d24.andres.wants'),
      lines: [
        { text: t('d24.andres.lines.0.text') },
        { text: t('d24.andres.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Andres Lepik', sex: 'M', born: '1983-08-08', expires: '17.12.2030', photo: photoOf(ANDRES) }),
        { kind: 'avaldus', title: t('d24.andres.documents.1.title'), fields: [{ label: t('d24.andres.documents.1.fields.0.label'), value: t('d24.andres.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d24.andres.documents.1.fields.1.label'), value: t('d24.andres.documents.1.fields.1.value'), fact: 'avaldus.relv' }, { label: t('d24.andres.documents.1.fields.2.label'), value: t('d24.andres.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
        { kind: 'muu', title: t('d24.andres.documents.2.title'), fields: [{ label: t('d24.andres.documents.2.fields.0.label'), value: t('d24.andres.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d24.andres.documents.2.fields.1.label'), value: t('d24.andres.documents.2.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d24.andres.documents.2.fields.2.label'), value: t('d24.andres.documents.2.fields.2.value'), fact: 'nimistu.arst' }, { label: t('d24.andres.documents.2.fields.3.label'), value: t('d24.andres.documents.2.fields.3.value') }] },
      ],
      exam: {
        nagemine: { result: t('d24.andres.exam.nagemine.result') },
        vererohk: { result: t('d24.andres.exam.vererohk.result') },
        pulsoks: { result: t('d24.andres.exam.pulsoks.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d24.andres.followUps.0.question'), answer: t('d24.andres.followUps.0.answer'), value: 'tühi' },
        { question: t('d24.andres.followUps.1.question'), answer: t('d24.andres.followUps.1.answer'), value: 'tühi' },
        { question: t('d24.andres.followUps.2.question'), answer: t('d24.andres.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d24.andres.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d24.andres.reply.keeldu') },
    },
    {
      id: 'd24-sigrid',
      name: 'Sigrid Allik',
      look: SIGRID,
      wants: t('d24.sigrid.wants'),
      lines: [
        { text: t('d24.sigrid.lines.0.text') },
        { text: t('d24.sigrid.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Sigrid Allik', sex: 'N', born: '1991-11-11', expires: '09.02.2032', photo: photoOf(SIGRID) }),
        sickNote('Sigrid Allik', t('d24.sigrid.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d24.sigrid.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d24.sigrid.exam.stetoskoop.result') },
        pulsoks: { result: t('d24.sigrid.exam.pulsoks.result'), fact: 'exam.spo2' },
        vererohk: { result: t('d24.sigrid.exam.vererohk.result'), fact: 'exam.rr' },
      },
      correct: ['kiirabi'],
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d24.sigrid.followUps.0.question'), answer: t('d24.sigrid.followUps.0.answer'), value: 'abi', key: true },
        { question: t('d24.sigrid.followUps.1.question'), answer: t('d24.sigrid.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d24.sigrid.followUps.2.question'), answer: t('d24.sigrid.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d24.sigrid.wrongReason'),
      onCorrect: { listSize: 3 },
      onWrong: { listSize: -10, burnout: 8 },
      reply: { kiirabi: t('d24.sigrid.reply.kiirabi'), kinnita: t('d24.sigrid.reply.kinnita'), keeldu: t('d24.sigrid.reply.keeldu') },
    },
    {
      // C-kategooria piir (reegel päevast 15) on 160/100; vana B-kategooria tõend digiloos sai läbi 180/110 piiriga.
      id: 'd24-helle',
      name: 'Helle Kaasiku',
      look: HELLE,
      wants: t('d24.helle.wants'),
      lines: [
        { text: t('d24.helle.lines.0.text') },
        { text: t('d24.helle.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Helle Kaasiku', sex: 'N', born: '1970-08-19', expires: '22.05.2030', photo: photoOf(HELLE) }),
        { kind: 'avaldus', title: t('d24.helle.documents.1.title'), fields: [{ label: t('d24.helle.documents.1.fields.0.label'), value: 'Helle Kaasiku', fact: 'avaldus.nimi' }, { label: t('d24.helle.documents.1.fields.1.label'), value: t('d24.helle.documents.1.fields.1.value'), fact: 'avaldus.kategooria' }, { label: t('d24.helle.documents.1.fields.2.label'), value: t('d24.helle.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2022-02-08', text: t('d24.helle.digilugu.0') },
      ],
      exam: {
        nagemine: { result: t('d24.helle.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('d24.helle.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d24.helle.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d24.helle.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d24.helle.followUps.0.question'), answer: t('d24.helle.followUps.0.answer'), value: 'tühi' },
        { question: t('d24.helle.followUps.1.question'), answer: t('d24.helle.followUps.1.answer'), value: 'abi' },
        { question: t('d24.helle.followUps.2.question'), answer: t('d24.helle.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d24.helle.wrongReason'),
      onWrong: { auditRisk: 10, burnout: 2 },
      reply: { keeldu: t('d24.helle.reply.keeldu'), kinnita: t('d24.helle.reply.kinnita') },
    },
  ],
  calls: [
    {
      atMinute: 210,
      caller: t('d24.calls.0.caller'),
      topic: t('d24.calls.0.topic'),
      text: t('d24.calls.0.text'),
      options: [
        { label: t('d24.calls.0.options.0.label'), reply: t('d24.calls.0.options.0.reply'), effects: { flag: 'kart_keeldutud', burnout: 2 }, promise: 'agedad' },
        { label: t('d24.calls.0.options.1.label'), reply: t('d24.calls.0.options.1.reply'), effects: { flag: 'kart_keeldutud', burnout: 1 } },
        { label: t('d24.calls.0.options.2.label'), reply: t('d24.calls.0.options.2.reply'), effects: { flag: 'kart_ymbrik', money: 60, auditRisk: 20 } },
      ],
      ignore: { note: t('d24.calls.0.ignore.note') },
      cost: 8,
    },
  ],
  resistance: [
    {
      id: 'd24-tagasi',
      hours: 2,
      label: t('d24.resistance.tagasi.label'),
      desc: t('d24.resistance.tagasi.desc'),
      effects: { listSize: 15, burnout: 2 },
      ifFlag: 'selts_liige',
    },
  ],
  poaching: 15,
  epidemicPay: 40,
  eveningNote: t('d24.eveningNote'),
};

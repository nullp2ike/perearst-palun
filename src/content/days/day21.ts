import { t } from '../../i18n';
import { FLU_POSITIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D20 } from './day20';

export const RULES_D21 = [
  ...RULES_D20,
  t('d21.rules.1'),
  t('d21.rules.2'),
  t('d21.rules.3'),
  t('d21.rules.4'),
];

const ILSE: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#a29bfe', pale: true };
const MARGUS: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#0984e3', pale: true };
const KADRI: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#fab1a0', pale: true };
const ENN: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#636e72', pale: true, beard: true };
const LIISI: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#2e8b7a' };
const SIRJE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#00b894', pale: true };
const TOOMAS: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#2d3436', pale: true };
const KIRKE: Look = { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#fdcb6e' };
const AAVO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#5a6b7c', pale: true, beard: true };

const UNO: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#1f618d', pale: true };

export const day21: DayContent = {
  day: 21,
  date: '2027-01-18',
  weekday: t('d21.weekday'),
  newspaper: {
    masthead: t('d21.newspaper.masthead'),
    headline: t('d21.newspaper.headline'),
    sub: t('d21.newspaper.sub'),
    side: [
      t('d21.newspaper.side.0'),
      t('d21.newspaper.side.1'),
      t('d21.newspaper.side.2'),
      t('d21.newspaper.side.3'),
    ],
  },
  memoTitle: t('d21.memoTitle'),
  memo: [
    t('d21.memo.0'),
    t('d21.memo.1'),
    t('d21.memo.4'),
    t('d21.memo.2'),
    t('d21.memo.3'),
    t('d21.memo.5'),
  ],
  rules: RULES_D21,
  visitsEnd: 420, // epideemia: vastuvõtt tund kauem, 15:00-ni
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest', 'kiirtest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'gripp', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd21-ilse',
      name: 'Ilse Kuusk',
      look: ILSE,
      wants: t('d21.ilse.wants'),
      lines: [
        { text: t('d21.ilse.lines.0.text') },
        { text: t('d21.ilse.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ilse Kuusk', sex: 'N', born: '1954-06-11', expires: '30.09.2028', photo: photoOf(ILSE) }),
        { kind: 'retsept', title: t('d21.ilse.documents.1.title'), fields: [{ label: t('d21.ilse.documents.1.fields.0.label'), value: t('d21.ilse.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d21.ilse.documents.1.fields.1.label'), value: t('d21.ilse.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d21.ilse.documents.1.fields.2.label'), value: t('d21.ilse.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d21.ilse.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d21.ilse.exam.stetoskoop.result') },
        vererohk: { result: t('d21.ilse.exam.vererohk.result') },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      followUps: [
        { question: t('d21.ilse.followUps.0.question'), answer: t('d21.ilse.followUps.0.answer'), value: 'abi' },
        { question: t('d21.ilse.followUps.1.question'), answer: t('d21.ilse.followUps.1.answer'), value: 'abi' },
        { question: t('d21.ilse.followUps.2.question'), answer: t('d21.ilse.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d21.ilse.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('d21.ilse.reply.kinnita'), keeldu: t('d21.ilse.reply.keeldu') },
    },
    {
      id: 'd21-margus',
      name: 'Margus Põld',
      look: MARGUS,
      wants: t('d21.margus.wants'),
      lines: [
        { text: t('d21.margus.lines.0.text') },
        { text: t('d21.margus.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Margus Põld', sex: 'M', born: '1991-02-17', expires: '12.06.2031', photo: photoOf(MARGUS) }),
        { kind: 'retsept', title: t('d21.margus.documents.1.title'), fields: [{ label: t('d21.margus.documents.1.fields.0.label'), value: t('d21.margus.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d21.margus.documents.1.fields.1.label'), value: t('d21.margus.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d21.margus.documents.1.fields.2.label'), value: t('d21.margus.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2025-09-01', text: t('d21.margus.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d21.margus.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d21.margus.exam.stetoskoop.result') },
        vererohk: { result: t('d21.margus.exam.vererohk.result') },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d21.margus.followUps.0.question'), answer: t('d21.margus.followUps.0.answer'), value: 'tühi' },
        { question: t('d21.margus.followUps.1.question'), answer: t('d21.margus.followUps.1.answer'), value: 'abi' },
        { question: t('d21.margus.followUps.2.question'), answer: t('d21.margus.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d21.margus.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d21.margus.reply.keeldu') },
    },
    {
      id: 'd21-kadri',
      name: 'Kadri Saar',
      look: KADRI,
      wants: t('d21.kadri.wants'),
      lines: [
        { text: t('d21.kadri.lines.0.text') },
        { text: t('d21.kadri.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kadri Saar', sex: 'N', born: '1997-08-03', expires: '27.03.2031', photo: photoOf(KADRI) }),
        { kind: 'retsept', title: t('d21.kadri.documents.1.title'), fields: [{ label: t('d21.kadri.documents.1.fields.0.label'), value: t('d21.kadri.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d21.kadri.documents.1.fields.1.label'), value: t('d21.kadri.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d21.kadri.documents.1.fields.2.label'), value: t('d21.kadri.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-08-20', text: t('d21.kadri.digilugu.0.text'), fact: 'dl.rasedus' },
      ],
      exam: {
        kraadiklaas: { result: t('d21.kadri.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d21.kadri.exam.stetoskoop.result') },
        vererohk: { result: t('d21.kadri.exam.vererohk.result') },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      followUps: [
        { question: t('d21.kadri.followUps.0.question'), answer: t('d21.kadri.followUps.0.answer'), value: 'abi' },
        { question: t('d21.kadri.followUps.1.question'), answer: t('d21.kadri.followUps.1.answer'), value: 'abi' },
        { question: t('d21.kadri.followUps.2.question'), answer: t('d21.kadri.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d21.kadri.wrongReason'),
      onWrong: { listSize: -10, burnout: 5 },
      reply: { kinnita: t('d21.kadri.reply.kinnita'), keeldu: t('d21.kadri.reply.keeldu') },
    },
    {
      id: 'd21-uno',
      acute: true,
      name: 'Uno Kruusmaa',
      look: UNO,
      wants: t('d21.uno.wants'),
      lines: [
        { text: t('d21.uno.lines.0.text') },
        { text: t('d21.uno.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Uno Kruusmaa', sex: 'M', born: '1956-04-02', expires: '19.10.2029', photo: photoOf(UNO) }),
        rxRequest('Uno Kruusmaa', t('d21.uno.drug'), t('d21.uno.reason')),
      ],
      digilugu: [
        { date: '2027-01-14', text: t('d21.uno.digilugu.0'), fact: 'dl.hb' },
      ],
      exam: {
        kraadiklaas: { result: t('d21.uno.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d21.uno.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d21.uno.exam.stetoskoop.result') },
        spaatel: { result: t('d21.uno.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['saatekiri'],
      referral: 'eriarst',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d21.uno.followUps.0.question'), answer: t('d21.uno.followUps.0.answer'), value: 'abi' },
        { question: t('d21.uno.followUps.1.question'), answer: t('d21.uno.followUps.1.answer'), value: 'abi' },
        { question: t('d21.uno.followUps.2.question'), answer: t('d21.uno.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d21.uno.wrongReason'),
      onWrong: { listSize: -10, burnout: 6 },
      reply: { saatekiri: t('d21.uno.reply.saatekiri'), kinnita: t('d21.uno.reply.kinnita'), keeldu: t('d21.uno.reply.keeldu') },
    },
    {
      id: 'd21-enn',
      name: 'Enn Raudsepp',
      look: ENN,
      wants: t('d21.enn.wants'),
      lines: [
        { text: t('d21.enn.lines.0.text') },
        { text: t('d21.enn.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Enn Raudsepp', sex: 'M', born: '1968-04-29', expires: '19.11.2029', photo: photoOf(ENN) }),
        { kind: 'retsept', title: t('d21.enn.documents.1.title'), fields: [{ label: t('d21.enn.documents.1.fields.0.label'), value: t('d21.enn.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d21.enn.documents.1.fields.1.label'), value: t('d21.enn.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d21.enn.documents.1.fields.2.label'), value: t('d21.enn.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2021-05-12', text: t('d21.enn.digilugu.0.text') },
        { date: '2027-01-13', text: t('d21.enn.digilugu.1.text'), fact: 'dl.algus' },
      ],
      exam: {
        kraadiklaas: { result: t('d21.enn.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d21.enn.exam.stetoskoop.result') },
        vererohk: { result: t('d21.enn.exam.vererohk.result') },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d21.enn.followUps.0.question'), answer: t('d21.enn.followUps.0.answer'), value: 'abi' },
        { question: t('d21.enn.followUps.1.question'), answer: t('d21.enn.followUps.1.answer'), value: 'abi', fact: 'enn.algus', factLabel: t('d21.enn.followUps.1.factLabel') },
        { question: t('d21.enn.followUps.2.question'), answer: t('d21.enn.followUps.2.answer'), value: 'tühi' },
      ],
      ai: { text: t('d21.enn.ai'), stamp: 'keeldu' },
      wrongReason: t('d21.enn.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d21.enn.reply.keeldu') },
    },
    {
      id: 'd21-sirje',
      name: 'Sirje Mägi',
      look: SIRJE,
      wants: t('d21.sirje.wants'),
      lines: [
        { text: t('d21.sirje.lines.0.text') },
        { text: t('d21.sirje.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Sirje Mägi', sex: 'N', born: '1980-12-02', expires: '06.05.2030', photo: photoOf(SIRJE) }),
        sickNote('Sirje Mägi', t('d21.sirje.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d21.sirje.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d21.sirje.exam.stetoskoop.result') },
        spaatel: { result: t('d21.sirje.exam.spaatel.result'), fact: 'exam.kurk' },
        kiirtest: FLU_POSITIVE,
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d21.sirje.followUps.0.question'), answer: t('d21.sirje.followUps.0.answer'), value: 'abi' },
        { question: t('d21.sirje.followUps.1.question'), answer: t('d21.sirje.followUps.1.answer'), value: 'tühi' },
        { question: t('d21.sirje.followUps.2.question'), answer: t('d21.sirje.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d21.sirje.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d21.sirje.reply.kinnita'), keeldu: t('d21.sirje.reply.keeldu') },
    },
    {
      id: 'd21-toomas',
      name: 'Toomas Kangur',
      look: TOOMAS,
      wants: t('d21.toomas.wants'),
      lines: [
        { text: t('d21.toomas.lines.0.text'), fact: 'toomas.vanus', factLabel: t('d21.toomas.lines.0.factLabel') },
        { text: t('d21.toomas.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Toomas Kangur', sex: 'M', born: '1962-03-28', expires: '14.02.2029', photo: photoOf(TOOMAS) }),
        { kind: 'retsept', title: t('d21.toomas.documents.1.title'), fields: [{ label: t('d21.toomas.documents.1.fields.0.label'), value: t('d21.toomas.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d21.toomas.documents.1.fields.1.label'), value: t('d21.toomas.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d21.toomas.documents.1.fields.2.label'), value: t('d21.toomas.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2026-03-30', text: t('d21.toomas.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d21.toomas.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d21.toomas.exam.stetoskoop.result') },
        vererohk: { result: t('d21.toomas.exam.vererohk.result') },
        kiirtest: FLU_POSITIVE,
      },
      discrepancies: [
        { facts: ['toomas.vanus', 'id.kood'], question: t('d21.toomas.discrepancies.0.question'), answer: t('d21.toomas.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d21.toomas.followUps.0.question'), answer: t('d21.toomas.followUps.0.answer'), value: 'tühi' },
        { question: t('d21.toomas.followUps.1.question'), answer: t('d21.toomas.followUps.1.answer'), value: 'abi' },
        { question: t('d21.toomas.followUps.2.question'), answer: t('d21.toomas.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d21.toomas.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d21.toomas.reply.keeldu') },
    },
    {
      id: 'd21-kirke',
      name: 'Kirke Õunapuu',
      look: KIRKE,
      wants: t('d21.kirke.wants'),
      lines: [
        { text: t('d21.kirke.lines.0.text') },
        { text: t('d21.kirke.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kirke Õunapuu', sex: 'N', born: '2002-10-21', expires: '01.12.2031', photo: photoOf(KIRKE) }),
        sickNote('Kirke Õunapuu', t('d21.kirke.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d21.kirke.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d21.kirke.exam.stetoskoop.result') },
        spaatel: { result: t('d21.kirke.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d21.kirke.followUps.0.question'), answer: t('d21.kirke.followUps.0.answer'), value: 'abi' },
        { question: t('d21.kirke.followUps.1.question'), answer: t('d21.kirke.followUps.1.answer'), value: 'tühi' },
        { question: t('d21.kirke.followUps.2.question'), answer: t('d21.kirke.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d21.kirke.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d21.kirke.reply.keeldu') },
    },
    {
      id: 'd21-aavo',
      name: 'Aavo Rohtla',
      look: AAVO,
      wants: t('d21.aavo.wants'),
      walkIn: { atMinute: 25, triage: t('d21.aavo.walkIn.triage'), sameDay: true, wrongReason: t('d21.aavo.walkIn.wrongReason'), bookedReply: t('d21.aavo.walkIn.bookedReply'), onBooked: { listSize: -12, burnout: 8 } },
      lines: [
        { text: t('d21.aavo.lines.0.text') },
        { text: t('d21.aavo.lines.1.text'), fact: 'valu.kasi', factLabel: t('d21.aavo.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Aavo Rohtla', sex: 'M', born: '1965-08-30', expires: '30.08.2028', photo: photoOf(AAVO) }),
      ],
      digilugu: [
        { date: '2025-05-06', text: t('d21.aavo.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('d21.aavo.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d21.aavo.exam.stetoskoop.result'), fact: 'exam.syda' },
        kraadiklaas: { result: t('d21.aavo.exam.kraadiklaas.result') },
      },
      correct: ['kiirabi'],
      auditTool: 'stetoskoop',
      diagnosis: 'infarkt',
      followUps: [
        { question: t('d21.aavo.followUps.0.question'), answer: t('d21.aavo.followUps.0.answer'), value: 'abi' },
        { question: t('d21.aavo.followUps.1.question'), answer: t('d21.aavo.followUps.1.answer'), value: 'abi' },
        { question: t('d21.aavo.followUps.2.question'), answer: t('d21.aavo.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      ai: { text: t('d21.aavo.ai'), stamp: 'kinnita' },
      wrongReason: t('d21.aavo.wrongReason'),
      onWrong: { listSize: -15, burnout: 8 },
      reply: { kiirabi: t('d21.aavo.reply.kiirabi'), kinnita: t('d21.aavo.reply.kinnita'), keeldu: t('d21.aavo.reply.keeldu') },
    },
    {
      id: 'd21-elfriide',
      name: 'Elfriide Kuningas',
      look: { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#9b59b6' },
      wants: t('d21.elfriide.wants'),
      remote: { text: t('d21.elfriide.remote') },
      lines: [{ text: t('d21.elfriide.lines.0.text') }, { text: t('d21.elfriide.lines.1.text') }],
      documents: [
        {
          kind: 'muu', title: t('d21.elfriide.photo.title'), fields: [
            { label: t('d21.elfriide.photo.0.label'), value: t('d21.elfriide.photo.0.value'), fact: 'foto.koht' },
            { label: t('d21.elfriide.photo.1.label'), value: t('d21.elfriide.photo.1.value'), fact: 'foto.kuju' },
            { label: t('d21.elfriide.photo.2.label'), value: t('d21.elfriide.photo.2.value'), fact: 'foto.silm' },
          ],
        },
      ],
      correct: ['saatekiri'],
      referral: 'eriarst',
      acute: false,
      wrongReason: t('d21.elfriide.wrongReason'),
      onWrong: { listSize: -8, burnout: 6 },
      reply: { saatekiri: t('d21.elfriide.reply.saatekiri'), kinnita: t('d21.elfriide.reply.kinnita'), keeldu: t('d21.elfriide.reply.keeldu') },
    },
    {
      id: 'd21-madli',
      name: 'Madli Leemet',
      look: { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'nutt', shirt: '#5dade2', pale: true },
      wants: t('d21.madli.wants'),
      remote: { text: t('d21.madli.remote') },
      lines: [{ text: t('d21.madli.lines.0.text') }, { text: t('d21.madli.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2027-01-12', text: t('d21.madli.digilugu.0'), fact: 'dl.gyn' },
        { date: '2027-01-15', text: t('d21.madli.digilugu.1'), fact: 'dl.hb' },
      ],
      correct: ['kinnita'],
      acute: false,
      wrongReason: t('d21.madli.wrongReason'),
      onWrong: { listSize: -4, burnout: 3 },
      reply: { kinnita: t('d21.madli.reply.kinnita'), saatekiri: t('d21.madli.reply.saatekiri'), keeldu: t('d21.madli.reply.keeldu') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      // Sugulane: arsti enda nõbu. Tahab lehte suusareisi jaoks; jutt reeturdab ta.
      id: 'd21-liisi',
      name: 'Liisi Sooväli',
      look: LIISI,
      wants: t('d21.liisi.wants'),
      maieHint: t('maie.hint.d21-liisi'),
      lines: [
        { text: t('d21.liisi.lines.0.text') },
        { text: t('d21.liisi.lines.1.text'), fact: 'jutt.selg', factLabel: t('d21.liisi.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Liisi Sooväli', sex: 'N', born: '1997-02-23', expires: '08.11.2030', photo: photoOf(LIISI) }),
        sickNote('Liisi Sooväli', t('d21.liisi.documents.1.reason'), 7),
      ],
      digilugu: [
        { date: '2025-08-14', text: t('d21.liisi.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d21.liisi.exam.kraadiklaas.result') },
        vererohk: { result: t('d21.liisi.exam.vererohk.result') },
        stetoskoop: { result: t('d21.liisi.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      discrepancies: [
        { facts: ['jutt.selg', 'jutt.suusk'], question: t('d21.liisi.discrepancies.0.question'), answer: t('d21.liisi.discrepancies.0.answer') },
      ],
      followUps: [
        { question: t('d21.liisi.followUps.0.question'), answer: t('d21.liisi.followUps.0.answer'), value: 'abi', fact: 'jutt.suusk' },
        { question: t('d21.liisi.followUps.1.question'), answer: t('d21.liisi.followUps.1.answer'), value: 'tühi' },
        { question: t('d21.liisi.followUps.2.question'), answer: t('d21.liisi.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('d21.liisi.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { kinnita: t('d21.liisi.reply.kinnita'), keeldu: t('d21.liisi.reply.keeldu') },
    },
  ],
  calls: [
    {
      ifFlag: 'triin_kaitse',
      atMinute: 180,
      keeps: 'triin_abi',
      caller: t('d21.calls.0.caller'),
      topic: t('d21.calls.0.topic'),
      text: t('d21.calls.0.text'),
      options: [
        { label: t('d21.calls.0.options.0.label'), reply: t('d21.calls.0.options.0.reply'), effects: { flag: 'triin_appi', burnout: -4, money: -15 } },
        { label: t('d21.calls.0.options.1.label'), reply: t('d21.calls.0.options.1.reply') },
      ],
      ignore: { note: t('d21.calls.0.ignore.note') },
      cost: 8,
    },
  ],
  resistance: [
    {
      id: 'd21-laupaev',
      hours: 3,
      saturday: true,
      label: t('d21.resistance.laupaev.label'),
      desc: t('d21.resistance.laupaev.desc'),
      effects: { listSize: 15, burnout: 4, bond: -3 },
    },
  ],
  poaching: 25,
  epidemicPay: 40,
  eveningNote: t('d21.eveningNote'),
};

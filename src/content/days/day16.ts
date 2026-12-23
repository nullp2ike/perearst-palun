import { t } from '../../i18n';
import { STREP_NEGATIVE, STREP_POSITIVE } from '../reference';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D15 } from './day15';
import { NURSE } from '../../rules/economy';
import { TRUST_EARLY } from '../../rules/maie';

export const RULES_D16 = [
  ...RULES_D15,
  t('d16.rules.1'),
  t('d16.rules.2'),
  t('d16.rules.3'),
  t('d16.rules.4'),
];

const RANDO: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#2d3436' };
const TIINA: Look = { sex: 'N', age: 'noor', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#e17055', pale: true };
const PEEP: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#636e72', pale: true, beard: true };
const KERLI: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'nutt', shirt: '#fd79a8' };
const HUGO: Look = { sex: 'M', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'salk', shirt: '#0984e3' };
const SIGNE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#00b894' };
const HELIN: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#6c5ce7' };


const ARVI: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#4b6584', beard: true };

export const day16: DayContent = {
  day: 16,
  date: '2027-01-11',
  weekday: t('d16.weekday'),
  newspaper: {
    masthead: t('d16.newspaper.masthead'),
    headline: t('d16.newspaper.headline'),
    sub: t('d16.newspaper.sub'),
    side: [
      t('d16.newspaper.side.0'),
      t('d16.newspaper.side.1'),
      t('d16.newspaper.side.2'),
      t('d16.newspaper.side.3'),
    ],
  },
  memoTitle: t('d16.memoTitle'),
  memo: [
    t('d16.memo.0'),
    t('d16.memo.1'),
    t('d16.memo.2'),
    t('d16.memo.3'),
  ],
  rules: RULES_D16,
  vaccineDelivery: 4,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd16-rando',
      acute: true,
      name: 'Rando Tamme',
      look: RANDO,
      wants: t('d16.rando.wants'),
      lines: [
        { text: t('d16.rando.lines.0.text') },
        { text: t('d16.rando.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rando Tamme', sex: 'M', born: '1986-02-03', expires: '14.10.2030', photo: photoOf(RANDO) }),
        { kind: 'retsept', title: t('d16.rando.documents.1.title'), fields: [{ label: t('d16.rando.documents.1.fields.0.label'), value: t('d16.rando.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d16.rando.documents.1.fields.1.label'), value: t('d16.rando.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d16.rando.documents.1.fields.2.label'), value: t('d16.rando.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d16.rando.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d16.rando.exam.stetoskoop.result') },
        spaatel: { result: t('d16.rando.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d16.rando.followUps.0.question'), answer: t('d16.rando.followUps.0.answer'), value: 'tühi' },
        { question: t('d16.rando.followUps.1.question'), answer: t('d16.rando.followUps.1.answer'), value: 'tühi' },
        { question: t('d16.rando.followUps.2.question'), answer: t('d16.rando.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d16.rando.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d16.rando.reply.keeldu') },
    },
    {
      id: 'd16-tiina',
      name: 'Tiina Leht',
      look: TIINA,
      wants: t('d16.tiina.wants'),
      lines: [
        { text: t('d16.tiina.lines.0.text') },
        { text: t('d16.tiina.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tiina Leht', sex: 'N', born: '1990-07-08', expires: '22.05.2031', photo: photoOf(TIINA) }),
        { kind: 'retsept', title: t('d16.tiina.documents.1.title'), fields: [{ label: t('d16.tiina.documents.1.fields.0.label'), value: t('d16.tiina.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d16.tiina.documents.1.fields.1.label'), value: t('d16.tiina.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d16.tiina.documents.1.fields.2.label'), value: t('d16.tiina.documents.1.fields.2.value') }] },
        sickNote('Tiina Leht', t('d16.tiina.documents.2.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d16.tiina.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d16.tiina.exam.stetoskoop.result') },
        spaatel: { result: t('d16.tiina.exam.spaatel.result'), fact: 'exam.kurk' },
        streptotest: STREP_POSITIVE,
      },
      correct: ['kinnita'],
      auditTool: 'spaatel',
      diagnosis: 'angiin',
      followUps: [
        { question: t('d16.tiina.followUps.0.question'), answer: t('d16.tiina.followUps.0.answer'), value: 'abi' },
        { question: t('d16.tiina.followUps.1.question'), answer: t('d16.tiina.followUps.1.answer'), value: 'abi' },
        { question: t('d16.tiina.followUps.2.question'), answer: t('d16.tiina.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d16.tiina.wrongReason'),
      onWrong: { listSize: -10, burnout: 4 },
      reply: { kinnita: t('d16.tiina.reply.kinnita'), keeldu: t('d16.tiina.reply.keeldu') },
    },
    {
      id: 'd16-peep',
      name: 'Peep Saul',
      look: PEEP,
      wants: t('d16.peep.wants'),
      lines: [
        { text: t('d16.peep.lines.0.text') },
        { text: t('d16.peep.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Peep Saul', sex: 'M', born: '1973-12-14', expires: '08.08.2029', photo: photoOf(PEEP) }),
        { kind: 'retsept', title: t('d16.peep.documents.1.title'), fields: [{ label: t('d16.peep.documents.1.fields.0.label'), value: t('d16.peep.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d16.peep.documents.1.fields.1.label'), value: t('d16.peep.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d16.peep.documents.1.fields.2.label'), value: t('d16.peep.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d16.peep.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d16.peep.exam.stetoskoop.result') },
        spaatel: { result: t('d16.peep.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d16.peep.followUps.0.question'), answer: t('d16.peep.followUps.0.answer'), value: 'abi' },
        { question: t('d16.peep.followUps.1.question'), answer: t('d16.peep.followUps.1.answer'), value: 'tühi' },
        { question: t('d16.peep.followUps.2.question'), answer: t('d16.peep.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d16.peep.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d16.peep.reply.keeldu') },
    },
    {
      id: 'd16-helin',
      acute: true,
      name: 'Helin Vaher',
      look: HELIN,
      wants: t('d16.helin.wants'),
      lines: [
        { text: t('d16.helin.lines.0.text') },
        { text: t('d16.helin.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Helin Vaher', sex: 'N', born: '1995-04-04', expires: '30.03.2029', photo: photoOf(HELIN) }),
        rxRequest('Helin Vaher', t('d16.helin.drug'), t('d16.helin.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d16.helin.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d16.helin.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d16.helin.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d16.helin.followUps.0.question'), answer: t('d16.helin.followUps.0.answer'), value: 'abi' },
        { question: t('d16.helin.followUps.1.question'), answer: t('d16.helin.followUps.1.answer'), value: 'abi' },
        { question: t('d16.helin.followUps.2.question'), answer: t('d16.helin.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d16.helin.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d16.helin.reply.kinnita'), keeldu: t('d16.helin.reply.keeldu'), saatekiri: t('d16.helin.reply.saatekiri') },
    },
    {
      id: 'd16-arvi',
      acute: true,
      name: 'Arvi Kolk',
      look: ARVI,
      wants: t('d16.arvi.wants'),
      lines: [
        { text: t('d16.arvi.lines.0.text') },
        { text: t('d16.arvi.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Arvi Kolk', sex: 'M', born: '1964-09-12', expires: '18.06.2030', photo: photoOf(ARVI) }),
        rxRequest('Arvi Kolk', t('d16.arvi.drug'), t('d16.arvi.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d16.arvi.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d16.arvi.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d16.arvi.exam.stetoskoop.result') },
      },
      correct: ['saatekiri'],
      referral: 'uuring',
      diagnosis: 'pohjus_tundmatu',
      followUps: [
        { question: t('d16.arvi.followUps.0.question'), answer: t('d16.arvi.followUps.0.answer'), value: 'abi' },
        { question: t('d16.arvi.followUps.1.question'), answer: t('d16.arvi.followUps.1.answer'), value: 'abi' },
        { question: t('d16.arvi.followUps.2.question'), answer: t('d16.arvi.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d16.arvi.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { saatekiri: t('d16.arvi.reply.saatekiri'), kinnita: t('d16.arvi.reply.kinnita'), keeldu: t('d16.arvi.reply.keeldu') },
    },
    {
      id: 'd16-kerli',
      acute: false,
      name: 'Kerli Pajusalu',
      look: KERLI,
      wants: t('d16.kerli.wants'),
      lines: [
        { text: t('d16.kerli.lines.0.text') },
        { text: t('d16.kerli.lines.1.text'), fact: 'kerli.kuur', factLabel: t('d16.kerli.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Kerli Pajusalu', sex: 'N', born: '1998-03-26', expires: '01.09.2031', photo: photoOf(KERLI) }),
        { kind: 'retsept', title: t('d16.kerli.documents.1.title'), fields: [{ label: t('d16.kerli.documents.1.fields.0.label'), value: t('d16.kerli.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d16.kerli.documents.1.fields.1.label'), value: t('d16.kerli.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d16.kerli.documents.1.fields.2.label'), value: t('d16.kerli.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2027-01-04', text: t('d16.kerli.digilugu.0.text'), fact: 'dl.kuur' },
      ],
      exam: {
        kraadiklaas: { result: t('d16.kerli.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d16.kerli.exam.stetoskoop.result') },
        spaatel: { result: t('d16.kerli.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d16.kerli.followUps.0.question'), answer: t('d16.kerli.followUps.0.answer'), value: 'tühi' },
        { question: t('d16.kerli.followUps.1.question'), answer: t('d16.kerli.followUps.1.answer'), value: 'tühi' },
        { question: t('d16.kerli.followUps.2.question'), answer: t('d16.kerli.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d16.kerli.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d16.kerli.reply.keeldu') },
    },
    {
      id: 'd16-hugo',
      name: 'Hugo Saks',
      look: HUGO,
      wants: t('d16.hugo.wants'),
      lines: [
        { text: t('d16.hugo.lines.0.text') },
        { text: t('d16.hugo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Hugo Saks', sex: 'M', born: '2005-09-17', expires: '17.09.2030', photo: photoOf(HUGO) }),
        sickNote('Hugo Saks', t('d16.hugo.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d16.hugo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d16.hugo.exam.stetoskoop.result') },
        spaatel: { result: t('d16.hugo.exam.spaatel.result'), fact: 'exam.kurk' },
        streptotest: STREP_NEGATIVE,
      },
      correct: ['kinnita'],
      auditTool: 'spaatel',
      diagnosis: 'viirus',
      followUps: [
        { question: t('d16.hugo.followUps.0.question'), answer: t('d16.hugo.followUps.0.answer'), value: 'abi' },
        { question: t('d16.hugo.followUps.1.question'), answer: t('d16.hugo.followUps.1.answer'), value: 'abi' },
        { question: t('d16.hugo.followUps.2.question'), answer: t('d16.hugo.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d16.hugo.wrongReason'),
      onWrong: { listSize: -8, burnout: 3 },
      reply: { kinnita: t('d16.hugo.reply.kinnita'), keeldu: t('d16.hugo.reply.keeldu') },
    },
    {
      id: 'd16-signe',
      name: 'Signe Kaev',
      look: { ...SIGNE, pale: true },
      wants: t('d16.signe.wants'),
      lines: [
        { text: t('d16.signe.lines.0.text') },
        { text: t('d16.signe.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Signe Kaev', sex: 'N', born: '1981-10-30', expires: '25.11.2029', photo: photoOf(SIGNE) }),
        sickNote('Signe Kaev', t('d16.signe.documents.1.reason'), 5),
        { kind: 'retsept', title: t('d16.signe.documents.2.title'), fields: [{ label: t('d16.signe.documents.2.fields.0.label'), value: t('d16.signe.documents.2.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d16.signe.documents.2.fields.1.label'), value: t('d16.signe.documents.2.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d16.signe.documents.2.fields.2.label'), value: t('d16.signe.documents.2.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d16.signe.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d16.signe.exam.stetoskoop.result') },
        spaatel: { result: t('d16.signe.exam.spaatel.result'), fact: 'exam.kurk' },
        vererohk: { result: t('d16.signe.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d16.signe.followUps.0.question'), answer: t('d16.signe.followUps.0.answer'), value: 'abi' },
        { question: t('d16.signe.followUps.1.question'), answer: t('d16.signe.followUps.1.answer'), value: 'tühi' },
        { question: t('d16.signe.followUps.2.question'), answer: t('d16.signe.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d16.signe.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d16.signe.reply.keeldu') },
    },
    {
      id: 'd16-ines',
      name: 'Ines Kuslap',
      look: { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'nutt', shirt: '#5b8c5a', glasses: true },
      wants: t('d16.ines.wants'),
      remote: { text: t('d16.ines.remote') },
      lines: [{ text: t('d16.ines.lines.0.text') }, { text: t('d16.ines.lines.1.text') }],
      documents: [],
      digilugu: [{ date: '2027-01-05', text: t('d16.ines.digilugu.0'), fact: 'dl.tsh' }],
      correct: ['saatekiri'],
      referral: 'uuring',
      acute: false,
      wrongReason: t('d16.ines.wrongReason'),
      onWrong: { listSize: -2 },
      reply: { saatekiri: t('d16.ines.reply.saatekiri'), ekonsult: t('d16.ines.reply.ekonsult'), keeldu: t('d16.ines.reply.keeldu') },
    },
    {
      id: 'd16-ahti',
      name: 'Ahti Lubi',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#2ecc71', beard: true },
      wants: t('d16.ahti.wants'),
      remote: { text: t('d16.ahti.remote') },
      lines: [{ text: t('d16.ahti.lines.0.text') }, { text: t('d16.ahti.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2027-01-08', text: t('d16.ahti.digilugu.0'), fact: 'dl.ekg' },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d16.ahti.wrongReason'),
      onWrong: { listSize: -4, auditRisk: 6 },
      reply: { keeldu: t('d16.ahti.reply.keeldu'), kinnita: t('d16.ahti.reply.kinnita') },
    },
    {
      id: 'd16-eliise',
      name: 'Eliise Raudkats',
      look: { sex: 'N', age: 'noor', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#9c6644' },
      wants: t('d18.teele.wants'),
      remote: { text: t('d16.eliise.remote') },
      lines: [{ text: t('d16.eliise.lines.0.text') }, { text: t('d16.eliise.lines.1.text') }],
      documents: [],
      digilugu: [
        { date: '2027-01-05', text: t('d16.eliise.digilugu.0.text'), fact: 'dl.soltuvus' },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d16.eliise.wrongReason'),
      onWrong: { listSize: -3, auditRisk: 5 },
      reply: { keeldu: t('d16.eliise.reply.keeldu'), kinnita: t('d16.eliise.reply.kinnita') },
    },
  ],
  calls: [
    {
      atMinute: 30,
      caller: t('d16.calls.0.caller'),
      topic: t('d16.calls.0.topic'),
      text: t('d16.calls.0.text'),
      options: [
        { label: t('d16.calls.0.options.0.label'), reply: t('d16.calls.0.options.0.reply'), effects: { burnout: -2 } },
      ],
      ignore: { note: t('d16.calls.0.ignore.note') },
      cost: 3,
    },
    {
      ifFlag: 'artikkel_ilmus',
      atMinute: 200,
      caller: t('d16.calls.1.caller'),
      topic: t('d16.calls.1.topic'),
      text: t('d16.calls.1.text'),
      options: [
        { label: t('d16.calls.1.options.0.label'), reply: t('d16.calls.1.options.0.reply'), effects: { flag: 'kertu_toetatud', allies: 1, auditRisk: 5 }, promise: 'kertu_utlus' },
        { label: t('d16.calls.1.options.1.label'), reply: t('d16.calls.1.options.1.reply'), effects: { burnout: -2 } },
      ],
      ignore: { note: t('d16.calls.1.ignore.note') },
      cost: 6,
    },
    {
      // Kui Maie arsti usaldab, räägib ta pakkumisest enne kui otsustab ja küsib vähem. Muidu tuleb jutt homme (päev 17).
      minTrust: TRUST_EARLY,
      atMinute: 330,
      caller: t('d16.calls.maie.caller'),
      topic: t('d16.calls.maie.topic'),
      text: t('d16.calls.maie.text'),
      options: [
        { label: t('d16.calls.maie.options.0.label'), reply: t('d16.calls.maie.options.0.reply'), effects: { flag: 'maie_palk', nurseWage: NURSE.raisedFriend, burnout: -4, trust: 6 } },
        { label: t('d16.calls.maie.options.1.label'), reply: t('d16.calls.maie.options.1.reply') },
      ],
      ignore: { note: t('d16.calls.maie.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd16-selts',
      hours: 1,
      label: t('d16.resistance.selts.label'),
      desc: t('d16.resistance.selts.desc'),
      effects: { allies: 1, flag: 'kiirretsept_teatatud' },
      ifFlag: 'selts_liige',
    },
    {
      id: 'd16-plakat',
      hours: 1,
      label: t('d16.resistance.plakat.label'),
      desc: t('d16.resistance.plakat.desc'),
      cost: 5,
      effects: { listSize: 5, burnout: -1 },
    },
  ],
  poaching: 30,
  eveningNote: t('d16.eveningNote'),
};

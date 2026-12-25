import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { STREP_POSITIVE } from '../reference';
import { RULES_D19 } from './day19';

export const RULES_D20 = [
  ...RULES_D19,
  t('d20.rules.1'),
  t('d20.rules.2'),
];

const AINO: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#fdcb6e' };
const JOHANNA: Look = { sex: 'N', age: 'laps', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#55efc4', pale: true };
const PRIIDU: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#6d214f' };
const RAUL: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'salk', shirt: '#3d3d3d', beard: true };
const EVE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#b2bec3' };
const KERTU: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#2f2f2f', glasses: true };

const MATTIAS: Look = { sex: 'M', age: 'teismeline', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'salk', shirt: '#2d3436', pale: true };

const JOONAS: Look = { sex: 'M', age: 'laps', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#0fb9b1' };

export const day20: DayContent = {
  day: 20,
  date: '2027-01-15',
  weekday: t('d20.weekday'),
  newspaper: {
    masthead: t('d20.newspaper.masthead'),
    headline: t('d20.newspaper.headline'),
    sub: t('d20.newspaper.sub'),
    side: [
      t('d20.newspaper.side.0'),
      t('d20.newspaper.side.1'),
      t('d20.newspaper.side.2'),
      t('d20.newspaper.side.3'),
    ],
  },
  memoTitle: t('d20.memoTitle'),
  memo: [
    t('d20.memo.0'),
    t('d20.memo.1'),
    t('d20.memo.2'),
  ],
  rules: RULES_D20,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine', 'streptotest'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus', 'angiin'],
  budget: true,
  patients: [
    {
      id: 'd20-aino',
      vaccine: true,
      name: 'Aino Lepp',
      look: AINO,
      wants: t('d20.aino.wants'),
      lines: [
        { text: t('d20.aino.lines.0.text') },
        { text: t('d20.aino.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Aino Lepp', sex: 'N', born: '1967-01-02', expires: '01.08.2028', photo: photoOf(AINO) }),
        { kind: 'avaldus', title: t('d20.aino.documents.1.title'), fields: [{ label: t('d20.aino.documents.1.fields.0.label'), value: t('d20.aino.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d20.aino.documents.1.fields.1.label'), value: t('d20.aino.documents.1.fields.1.value') }, { label: t('d20.aino.documents.1.fields.2.label'), value: t('d20.aino.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      digilugu: [
        { date: '2025-05-05', text: t('d20.aino.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d20.aino.exam.kraadiklaas.result') },
        vererohk: { result: t('d20.aino.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'ennetus',
      followUps: [
        { question: t('d20.aino.followUps.0.question'), answer: t('d20.aino.followUps.0.answer'), value: 'tühi' },
        { question: t('d20.aino.followUps.1.question'), answer: t('d20.aino.followUps.1.answer'), value: 'tühi' },
        { question: t('d20.aino.followUps.2.question'), answer: t('d20.aino.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d20.aino.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d20.aino.reply.kinnita'), keeldu: t('d20.aino.reply.keeldu') },
    },
    {
      id: 'd20-johanna',
      name: 'Johanna Kask',
      look: JOHANNA,
      companion: t('d20.johanna.companion'),
      wants: t('d20.johanna.wants'),
      lines: [
        { text: t('d20.johanna.lines.0.text') },
        { text: t('d20.johanna.lines.1.text') },
        { text: t('d20.johanna.lines.2.text'), byPatient: true },
      ],
      documents: [
        idCard({ name: 'Johanna Kask', sex: 'N', born: '2016-12-20', expires: '20.12.2030', photo: photoOf(JOHANNA) }),
        { kind: 'avaldus', title: t('d20.johanna.documents.1.title'), fields: [{ label: t('d20.johanna.documents.1.fields.0.label'), value: t('d20.johanna.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d20.johanna.documents.1.fields.1.label'), value: t('d20.johanna.documents.1.fields.1.value'), fact: 'avaldus.taotleja' }, { label: t('d20.johanna.documents.1.fields.2.label'), value: t('d20.johanna.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d20.johanna.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d20.johanna.exam.stetoskoop.result') },
        spaatel: { result: t('d20.johanna.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d20.johanna.followUps.0.question'), answer: t('d20.johanna.followUps.0.answer'), value: 'abi' },
        { question: t('d20.johanna.followUps.1.question'), answer: t('d20.johanna.followUps.1.answer'), value: 'abi' },
        { question: t('d20.johanna.followUps.2.question'), answer: t('d20.johanna.followUps.2.answer'), value: 'abi', byPatient: true },
      ],
      wrongReason: t('d20.johanna.wrongReason'),
      onWrong: { listSize: -8, burnout: 3 },
      reply: { kinnita: t('d20.johanna.reply.kinnita'), keeldu: t('d20.johanna.reply.keeldu') },
    },
    {
      id: 'd20-priidu',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Priidu Kangro',
      look: PRIIDU,
      wants: t('d20.priidu.wants'),
      remote: { text: t('d20.priidu.remote') },
      lines: [
        { text: t('d20.priidu.lines.0.text'), fact: 'priidu.soov', factLabel: t('d20.priidu.lines.0.factLabel') },
        { text: t('d20.priidu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Priidu Kangro', sex: 'M', born: '1980-05-15', expires: '22.11.2029', photo: photoOf(PRIIDU) }),
        { kind: 'avaldus', title: t('d20.priidu.documents.1.title'), fields: [{ label: t('d20.priidu.documents.1.fields.0.label'), value: t('d20.priidu.documents.1.fields.0.value') }, { label: t('d20.priidu.documents.1.fields.1.label'), value: t('d20.priidu.documents.1.fields.1.value'), fact: 'avaldus.kood' }, { label: t('d20.priidu.documents.1.fields.2.label'), value: t('d20.priidu.documents.1.fields.2.value'), fact: 'avaldus.allkiri' }, { label: t('d20.priidu.documents.1.fields.3.label'), value: t('d20.priidu.documents.1.fields.3.value') }, { label: t('d20.priidu.documents.1.fields.4.label'), value: t('d20.priidu.documents.1.fields.4.value') }] },
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('d20.priidu.followUps.0.question'), answer: t('d20.priidu.followUps.0.answer'), value: 'tühi' },
        { question: t('d20.priidu.followUps.1.question'), answer: t('d20.priidu.followUps.1.answer'), value: 'tühi' },
        { question: t('d20.priidu.followUps.2.question'), answer: t('d20.priidu.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d20.priidu.wrongReason'),
      onCorrect: { listSize: -1 },
      onWrong: { auditRisk: 8 },
      reply: { kinnita: t('d20.priidu.reply.kinnita'), keeldu: t('d20.priidu.reply.keeldu') },
    },
    {
      id: 'd20-joonas',
      name: 'Joonas Pärtel',
      look: JOONAS,
      companion: t('d20.joonas.companion'),
      wants: t('d20.joonas.wants'),
      lines: [
        { text: t('d20.joonas.lines.0.text') },
        { text: t('d20.joonas.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Joonas Pärtel', sex: 'M', born: '2022-08-21', expires: '14.09.2031', photo: photoOf(JOONAS) }),
        rxRequest('Joonas Pärtel', t('d20.joonas.drug'), t('d20.joonas.reason')),
      ],
      exam: {
        kraadiklaas: { result: t('d20.joonas.exam.kraadiklaas.result'), fact: 'exam.temp' },
        spaatel: { result: t('d20.joonas.exam.spaatel.result'), fact: 'exam.kurk' },
        stetoskoop: { result: t('d20.joonas.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d20.joonas.followUps.0.question'), answer: t('d20.joonas.followUps.0.answer'), value: 'tühi' },
        { question: t('d20.joonas.followUps.1.question'), answer: t('d20.joonas.followUps.1.answer'), value: 'abi', key: true },
        { question: t('d20.joonas.followUps.2.question'), answer: t('d20.joonas.followUps.2.answer'), value: 'abi', key: true },
      ],
      wrongReason: t('d20.joonas.wrongReason'),
      onCorrect: { listSize: 3 },
      onWrong: { listSize: -8, burnout: 4 },
      reply: { kinnita: t('d20.joonas.reply.kinnita'), keeldu: t('d20.joonas.reply.keeldu') },
    },
    {
      id: 'd20-raul',
      name: 'Raul Tamm',
      look: RAUL,
      wants: t('d20.raul.wants'),
      maieHint: t('maie.hint.d20-raul'),
      lines: [
        { text: t('d20.raul.lines.0.text') },
        { text: t('d20.raul.lines.1.text'), fact: 'raul.krambid', factLabel: t('d20.raul.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Raul Tamm', sex: 'M', born: '1968-09-09', expires: '13.03.2029', photo: photoOf(RAUL) }),
        { kind: 'avaldus', title: t('d20.raul.documents.1.title'), fields: [{ label: t('d20.raul.documents.1.fields.0.label'), value: t('d20.raul.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d20.raul.documents.1.fields.1.label'), value: t('d20.raul.documents.1.fields.1.value'), fact: 'avaldus.relv' }, { label: t('d20.raul.documents.1.fields.2.label'), value: t('d20.raul.documents.1.fields.2.value'), fact: 'avaldus.krambid' }] },
      ],
      digilugu: [
        { date: '2026-08-19', text: t('d20.raul.digilugu.0.text'), fact: 'dl.krambid' },
        { date: '2026-10-02', text: t('d20.raul.digilugu.1.text') },
      ],
      exam: {
        nagemine: { result: t('d20.raul.exam.nagemine.result') },
        vererohk: { result: t('d20.raul.exam.vererohk.result') },
        kraadiklaas: { result: t('d20.raul.exam.kraadiklaas.result') },
      },
      discrepancies: [
        { facts: ['raul.krambid', 'dl.krambid'], question: t('d20.raul.discrepancies.0.question'), answer: t('d20.raul.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d20.raul.followUps.0.question'), answer: t('d20.raul.followUps.0.answer'), value: 'abi' },
        { question: t('d20.raul.followUps.1.question'), answer: t('d20.raul.followUps.1.answer'), value: 'abi' },
        { question: t('d20.raul.followUps.2.question'), answer: t('d20.raul.followUps.2.answer'), value: 'abi' },
      ],
      ai: { text: t('d20.raul.ai'), stamp: 'keeldu' },
      wrongReason: t('d20.raul.wrongReason'),
      onCorrect: { money: 15 },
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d20.raul.reply.keeldu') },
    },
    {
      id: 'd20-eve',
      name: 'Eve Raag',
      look: EVE,
      wants: t('d20.eve.wants'),
      lines: [
        { text: t('d20.eve.lines.0.text') },
        { text: t('d20.eve.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Eve Raag', sex: 'N', born: '1971-02-25', expires: '04.10.2029', photo: photoOf(EVE) }),
        { kind: 'retsept', title: t('d20.eve.documents.1.title'), fields: [{ label: t('d20.eve.documents.1.fields.0.label'), value: t('d20.eve.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d20.eve.documents.1.fields.1.label'), value: t('d20.eve.documents.1.fields.1.value'), fact: 'retsept.ravim' }, { label: t('d20.eve.documents.1.fields.2.label'), value: t('d20.eve.documents.1.fields.2.value') }] },
      ],
      exam: {
        kraadiklaas: { result: t('d20.eve.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d20.eve.exam.stetoskoop.result') },
        spaatel: { result: t('d20.eve.exam.spaatel.result'), fact: 'exam.kurk' },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d20.eve.followUps.0.question'), answer: t('d20.eve.followUps.0.answer'), value: 'abi' },
        { question: t('d20.eve.followUps.1.question'), answer: t('d20.eve.followUps.1.answer'), value: 'tühi' },
        { question: t('d20.eve.followUps.2.question'), answer: t('d20.eve.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d20.eve.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d20.eve.reply.keeldu') },
    },
    {
      id: 'd20-kertu',
      name: 'Kertu Ploom',
      recurring: true,
      look: KERTU,
      ifFlag: 'ajakirjanik_tuttav',
      maieNote: t('d20.kertu.maie'),
      wants: t('d20.kertu.wants'),
      lines: [
        { text: t('d20.kertu.lines.0.text') },
        { text: t('d20.kertu.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kertu Ploom', sex: 'N', born: '1994-11-23', expires: '03.03.2032', photo: photoOf(KERTU) }),
        sickNote('Kertu Ploom', t('d20.kertu.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d20.kertu.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d20.kertu.exam.stetoskoop.result') },
        spaatel: { result: t('d20.kertu.exam.spaatel.result'), fact: 'exam.kurk' },
        vererohk: { result: t('d20.kertu.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d20.kertu.followUps.0.question'), answer: t('d20.kertu.followUps.0.answer'), value: 'abi' },
        { question: t('d20.kertu.followUps.1.question'), answer: t('d20.kertu.followUps.1.answer'), value: 'abi' },
        { question: t('d20.kertu.followUps.2.question'), answer: t('d20.kertu.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d20.kertu.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d20.kertu.reply.kinnita'), keeldu: t('d20.kertu.reply.keeldu') },
    },
    {
      id: 'd20-mattias',
      name: 'Mattias Raag',
      look: MATTIAS,
      wants: t('d20.mattias.wants'),
      lines: [{ text: t('d20.mattias.lines.0.text') }, { text: t('d20.mattias.lines.1.text') }],
      documents: [
        idCard({ name: 'Mattias Raag', sex: 'M', born: '2010-09-03', expires: '03.09.2030', photo: photoOf(MATTIAS) }),
        { kind: 'retsept', title: t('d20.mattias.documents.1.title'), fields: [{ label: t('doc.patient'), value: 'Mattias Raag', fact: 'avaldus.nimi' }, { label: t('doc.drug'), value: t('d20.mattias.documents.1.drug'), fact: 'retsept.ravim' }] },
      ],
      exam: {
        kraadiklaas: { result: t('d20.mattias.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d20.mattias.exam.stetoskoop.result') },
        spaatel: { result: t('d20.mattias.exam.spaatel.result'), fact: 'exam.kurk' },
        streptotest: STREP_POSITIVE,
      },
      correct: ['kinnita'],
      auditTool: 'spaatel',
      diagnosis: 'angiin',
      followUps: [
        { question: t('d20.mattias.followUps.0.question'), answer: t('d20.mattias.followUps.0.answer'), value: 'abi' },
        { question: t('d20.mattias.followUps.1.question'), answer: t('d20.mattias.followUps.1.answer'), value: 'abi' },
        { question: t('d20.mattias.followUps.2.question'), answer: t('d20.mattias.followUps.2.answer'), value: 'tühi' },
      ],
      hesitant: {
        topic: 'suitsetamine',
        worry: t('d20.mattias.counsel.worry'),
        flag: 'noustatud_mattias',
        options: [
          { text: t('d20.mattias.counsel.0.text'), reply: t('d20.mattias.counsel.0.reply'), result: 'neutraalne' },
          { text: t('d20.mattias.counsel.1.text'), reply: t('d20.mattias.counsel.1.reply'), result: 'arritatud', effects: { listSize: -3 } },
          { text: t('d20.mattias.counsel.2.text'), reply: t('d20.mattias.counsel.2.reply'), result: 'veendunud' },
        ],
      },
      wrongReason: t('d20.mattias.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d20.mattias.reply.kinnita'), keeldu: t('d20.mattias.reply.keeldu') },
    },
    {
      id: 'd20-lotte',
      name: 'Lotte Liivak',
      look: { sex: 'N', age: 'laps', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#f6b93b', pale: true },
      wants: t('d20.lotte.wants'),
      remote: { text: t('d20.lotte.remote'), atMinute: 120 },
      lines: [],
      documents: [],
      correct: ['kiirabi'],
      wrongReason: t('d20.lotte.wrongReason'),
      onWrong: { listSize: -20, burnout: 10, auditRisk: 10 },
      reply: { kiirabi: t('d20.lotte.reply.kiirabi'), kinnita: t('d20.lotte.reply.kinnita'), keeldu: t('d20.lotte.reply.keeldu') },
    },
    {
      id: 'd20-rita',
      name: 'Rita Kuresoo',
      look: { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#2e8b57' },
      wants: t('d20.rita.wants'),
      remote: { text: t('d20.rita.remote') },
      lines: [{ text: t('d20.rita.lines.0.text') }, { text: t('d20.rita.lines.1.text') }],
      documents: [
        {
          kind: 'muu', title: t('d20.rita.photo.title'), fields: [
            { label: t('d20.rita.photo.0.label'), value: t('d20.rita.photo.0.value'), fact: 'foto.koht' },
            { label: t('d20.rita.photo.1.label'), value: t('d20.rita.photo.1.value'), fact: 'foto.suurus' },
            { label: t('d20.rita.photo.2.label'), value: t('d20.rita.photo.2.value'), fact: 'foto.kuju' },
          ],
        },
      ],
      correct: ['kinnita'],
      acute: false,
      wrongReason: t('d20.rita.wrongReason'),
      onWrong: { listSize: -4, burnout: 3 },
      reply: { kinnita: t('d20.rita.reply.kinnita'), saatekiri: t('d20.rita.reply.saatekiri'), keeldu: t('d20.rita.reply.keeldu') },
    },
    {
      id: 'd20-heiti',
      name: 'Heiti Kopli',
      look: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#7d4f50' },
      wants: t('d19.veiko.wants'),
      remote: { text: t('d20.heiti.remote') },
      lines: [{ text: t('d20.heiti.lines.0.text') }, { text: t('d20.heiti.lines.1.text') }],
      documents: [
        {
          kind: 'muu', title: t('d21.elfriide.photo.title'), fields: [
            { label: t('d21.elfriide.photo.0.label'), value: t('d20.heiti.photo.place'), fact: 'foto.koht' },
            { label: t('d21.elfriide.photo.1.label'), value: t('d20.heiti.photo.shape'), fact: 'foto.kuju' },
          ],
        },
      ],
      correct: ['keeldu'],
      acute: false,
      wrongReason: t('d20.heiti.wrongReason'),
      onWrong: { auditRisk: 5 },
      reply: { keeldu: t('d20.heiti.reply.keeldu'), kinnita: t('d20.heiti.reply.kinnita') },
    },
  ],
  calls: [
    {
      atMinute: 150,
      caller: t('d20.calls.0.caller'),
      topic: t('d20.calls.0.topic'),
      text: t('d20.calls.0.text'),
      options: [
        { label: t('d20.calls.0.options.0.label'), reply: t('d20.calls.0.options.0.reply'), effects: { burnout: 2 } },
        { label: t('d20.calls.0.options.1.label'), reply: t('d20.calls.0.options.1.reply') },
      ],
      ignore: { note: t('d20.calls.0.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd20-gripp',
      hours: 2,
      label: t('d20.resistance.gripp.label'),
      desc: t('d20.resistance.gripp.desc'),
      effects: { listSize: 10, burnout: 4 },
    },
    {
      id: 'd20-pere',
      hours: 3,
      label: t('d20.resistance.pere.label'),
      desc: t('d20.resistance.pere.desc'),
      cost: 20,
      effects: { burnout: -6, bond: 6 },
    },
  ],
  poaching: 40,
  eveningNote: t('d20.eveningNote'),
};

import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, referralRequest, rxRenewal, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { HILDA } from './day02';
import { RULES_D4 } from './day04';

export const RULES_D5 = [
  ...RULES_D4,
  t('d5.rules.1'),
  t('d5.rules.2'),
  t('d5.rules.3'),
];

const MART: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#3c5a99' };
const URMAS: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#7a3b2e', beard: true, pale: true };
const HELJU: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#b5495b', glasses: true, pale: true };
const KERTU: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'pikk', shirt: '#2f2f2f', glasses: true };
const OSKAR: Look = { sex: 'M', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'salk', shirt: '#4b6b4b', pale: true };
const SIIRI: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.blond, hairStyle: 'nutt', shirt: '#9a5fb0' };

export const day05: DayContent = {
  day: 5,
  date: '2026-12-18',
  weekday: t('d5.weekday'),
  newspaper: {
    masthead: t('d5.newspaper.masthead'),
    headline: t('d5.newspaper.headline'),
    sub: t('d5.newspaper.sub'),
    side: [
      t('d5.newspaper.side.0'),
      t('d5.newspaper.side.1'),
      t('d5.newspaper.side.2'),
      t('d5.newspaper.side.3'),
    ],
  },
  memoTitle: t('d5.memoTitle'),
  memo: [
    t('d5.memo.0'),
    t('d5.memo.1'),
    t('d5.memo.2'),
  ],
  rules: RULES_D5,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'kulmetus', 'gripp', 'kopsupoletik', 'infarkt', 'pohjus_tundmatu'],
  budget: true,
  patients: [
    {
      id: 'd5-mart',
      name: 'Mart Õunap',
      look: MART,
      wants: t('d5.mart.wants'),
      lines: [
        { text: t('d5.mart.lines.0.text'), fact: 'mart.suda', factLabel: t('d5.mart.lines.0.factLabel') },
        { text: t('d5.mart.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Mart Õunap', sex: 'M', born: '1984-04-04', expires: '04.04.2029', photo: MART }),
        sickNote('Mart Õunap', t('d5.mart.documents.1.reason'), 3),
      ],
      digilugu: [{ date: '2026-12-11', text: t('d5.mart.digilugu.0.text'), fact: 'dl.mart' }],
      exam: {
        kraadiklaas: { result: t('d5.mart.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.mart.exam.stetoskoop.result'), fact: 'exam.suda' },
        vererohk: { result: t('d5.mart.exam.vererohk.result') },
      },
      discrepancies: [
        { facts: ['mart.suda', 'exam.suda'], question: t('d5.mart.discrepancies.0.question'), answer: t('d5.mart.discrepancies.0.answer') },
        { facts: ['mart.suda', 'dl.mart'], question: t('d5.mart.discrepancies.1.question'), answer: t('d5.mart.discrepancies.1.answer') },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      wrongReason: t('d5.mart.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d5.mart.reply.keeldu'), kiirabi: t('d5.mart.reply.kiirabi') },
    },
    {
      id: 'd5-urmas',
      name: 'Urmas Kivi',
      look: URMAS,
      wants: t('d5.urmas.wants'),
      lines: [
        { text: t('d5.urmas.lines.0.text') },
        { text: t('d5.urmas.lines.1.text') },
        { text: t('d5.urmas.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Urmas Kivi', sex: 'M', born: '1968-01-11', expires: '22.06.2028', photo: { ...URMAS, pale: false } }),
        sickNote('Urmas Kivi', t('d5.urmas.documents.1.reason'), 1),
      ],
      digilugu: [
        { date: '2025-10-03', text: t('d5.urmas.digilugu.0.text') },
        { date: '2024-05-19', text: t('d5.urmas.digilugu.1.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d5.urmas.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.urmas.exam.stetoskoop.result') },
        vererohk: { result: t('d5.urmas.exam.vererohk.result'), fact: 'exam.rr' },
        spaatel: { result: t('d5.urmas.exam.spaatel.result') },
      },
      correct: ['kiirabi'],
      diagnosis: 'infarkt',
      wrongReason: t('d5.urmas.wrongReason'),
      onWrong: { listSize: -30, burnout: 20, flag: 'urmas_suri' },
      onCorrect: { listSize: 10, burnout: -5, flag: 'urmas_paastetud' },
      reply: {
        kiirabi: t('d5.urmas.reply.kiirabi'),
        kinnita: t('d5.urmas.reply.kinnita'),
      },
    },
    {
      id: 'd5-helju',
      name: 'Helju Rebane',
      look: HELJU,
      wants: t('d5.helju.wants'),
      recurring: true,
      lines: [
        { text: t('d5.helju.lines.0.text') },
        { text: t('d5.helju.lines.1.text') },
        { text: t('d5.helju.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Helju Rebane', sex: 'N', born: '1961-10-09', expires: '23.01.2028', photo: { ...HELJU, pale: false } }),
        sickNote('Helju Rebane', t('d5.helju.documents.1.reason'), 5),
      ],
      digilugu: [{ date: '2026-12-14', text: t('d5.helju.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.helju.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.helju.exam.stetoskoop.result') },
        vererohk: { result: t('d5.helju.exam.vererohk.result') },
        spaatel: { result: t('d5.helju.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      wrongReason: t('d5.helju.wrongReason'),
      onCorrect: { listSize: 10 },
      onWrong: { listSize: -25 },
      reply: { kinnita: t('d5.helju.reply.kinnita') },
    },
    {
      id: 'd5-kertu',
      name: 'Kertu Ploom',
      look: KERTU,
      wants: t('d5.kertu.wants'),
      lines: [
        { text: t('d5.kertu.lines.0.text') },
        { text: t('d5.kertu.lines.1.text') },
        { text: t('d5.kertu.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Kertu Ploom', sex: 'N', born: '1994-11-23', expires: '03.03.2032', photo: KERTU }),
        sickNote('Kertu Ploom', t('d5.kertu.documents.1.reason'), 2),
      ],
      digilugu: [{ date: '2026-04-02', text: t('d5.kertu.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.kertu.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.kertu.exam.stetoskoop.result') },
        spaatel: { result: t('d5.kertu.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'kulmetus',
      wrongReason: t('d5.kertu.wrongReason'),
      onCorrect: { flag: 'ajakirjanik_tuttav' },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d5.kertu.reply.kinnita') },
    },
    {
      id: 'd5-oskar',
      name: 'Oskar Parts',
      look: OSKAR,
      wants: t('d5.oskar.wants'),
      lines: [
        { text: t('d5.oskar.lines.0.text') },
        { text: t('d5.oskar.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Oskar Parts', sex: 'M', born: '1959-02-26', expires: '05.10.2027', photo: { ...OSKAR, pale: false } }),
        sickNote('Oskar Parts', t('d5.oskar.documents.1.reason'), 7),
      ],
      digilugu: [{ date: '2026-12-02', text: t('d5.oskar.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.oskar.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.oskar.exam.stetoskoop.result') },
        vererohk: { result: t('d5.oskar.exam.vererohk.result') },
        spaatel: { result: t('d5.oskar.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      wrongReason: t('d5.oskar.wrongReason'),
      onWrong: { listSize: -15, burnout: 6 },
      reply: { saatekiri: t('d5.oskar.reply.saatekiri') },
    },
    {
      id: 'd5-siiri',
      name: 'Siiri Kuldkepp',
      look: SIIRI,
      wants: t('d5.siiri.wants'),
      lines: [
        { text: t('d5.siiri.lines.0.text') },
        { text: t('d5.siiri.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Siiri Kuldkepp', sex: 'N', born: '1987-08-30', expires: '12.12.2030', photo: SIIRI }),
        rxRenewal(t('d5.siiri.documents.1.name'), t('d5.siiri.documents.1.drug')),
      ],
      digilugu: [{ date: '2026-02-14', text: t('d5.siiri.digilugu.0.text') }],
      correct: ['keeldu'],
      wrongReason: t('d5.siiri.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('d5.siiri.reply.keeldu') },
    },
    {
      id: 'd5-hilda-hadaolukord',
      name: 'Hilda Tamm',
      look: { ...HILDA, pale: true },
      wants: t('d5.hilda-hadaolukord.wants'),
      recurring: true,
      ifFlag: 'hilda_suunamata',
      maieNote: t('d5.hilda-hadaolukord.maieNote'),
      lines: [
        { text: t('d5.hilda-hadaolukord.lines.0.text') },
        { text: t('d5.hilda-hadaolukord.lines.1.text') },
        { text: t('d5.hilda-hadaolukord.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Hilda Tamm', sex: 'N', born: '1944-04-12', expires: '01.02.2029', photo: { ...HILDA, hat: undefined } }),
        rxRenewal('Hilda Tamm', t('d5.hilda-hadaolukord.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-12-17', text: t('d5.hilda-hadaolukord.digilugu.0.text') },
        { date: '2026-03-11', text: t('d5.hilda-hadaolukord.digilugu.1.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d5.hilda-hadaolukord.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.hilda-hadaolukord.exam.stetoskoop.result') },
        vererohk: { result: t('d5.hilda-hadaolukord.exam.vererohk.result') },
      },
      correct: ['kiirabi'],
      diagnosis: 'infarkt',
      wrongReason: t('d5.hilda-hadaolukord.wrongReason'),
      onCorrect: { flag: 'hilda_paastetud', burnout: 5 },
      onWrong: { flag: 'hilda_suri', listSize: -40, burnout: 25 },
      reply: {
        kiirabi: t('d5.hilda-hadaolukord.reply.kiirabi'),
        kinnita: t('d5.hilda-hadaolukord.reply.kinnita'),
      },
    },
    {
      id: 'd5-kevin-haige',
      name: 'Kevin Raud',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#c43b3b', pale: true },
      wants: t('d5.kevin-haige.wants'),
      recurring: true,
      ifFlag: 'kevin_keelatud',
      maieNote: t('d5.kevin-haige.maieNote'),
      lines: [
        { text: t('d5.kevin-haige.lines.0.text') },
        { text: t('d5.kevin-haige.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kevin Raud', sex: 'M', born: '2002-12-20', expires: '20.12.2031', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#c43b3b' } }),
        sickNote('Kevin Raud', t('d5.kevin-haige.documents.1.reason'), 5),
      ],
      digilugu: [{ date: '2026-12-16', text: t('d5.kevin-haige.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.kevin-haige.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.kevin-haige.exam.stetoskoop.result') },
        vererohk: { result: t('d5.kevin-haige.exam.vererohk.result') },
        spaatel: { result: t('d5.kevin-haige.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'gripp',
      wrongReason: t('d5.kevin-haige.wrongReason'),
      onCorrect: { flag: 'kevin_ravitud' },
      onWrong: { flag: 'kevin_umbusk', listSize: -10 },
      reply: {
        kinnita: t('d5.kevin-haige.reply.kinnita'),
        keeldu: t('d5.kevin-haige.reply.keeldu'),
      },
    },
    {
      id: 'd5-kevin-jalle',
      name: 'Kevin Raud',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#1c1c1c' },
      wants: t('d5.kevin-jalle.wants'),
      recurring: true,
      ifFlag: 'kevin_leht',
      onArrive: { auditRisk: 10 },
      maieNote: t('d5.kevin-jalle.maieNote'),
      lines: [
        { text: t('d5.kevin-jalle.lines.0.text') },
        { text: t('d5.kevin-jalle.lines.1.text'), fact: 'kevin.palavik2', factLabel: t('d5.kevin-jalle.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Kevin Raud', sex: 'M', born: '2002-12-20', expires: '20.12.2031', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#c43b3b' } }),
        sickNote('Kevin Raud', t('d5.kevin-jalle.documents.1.reason'), 3),
        {
          kind: 'muu',
          title: t('d5.kevin-jalle.documents.2.title'),
          fields: [
            { label: t('d5.kevin-jalle.documents.2.fields.0.label'), value: t('d5.kevin-jalle.documents.2.fields.0.value') },
            { label: t('d5.kevin-jalle.documents.2.fields.1.label'), value: t('d5.kevin-jalle.documents.2.fields.1.value'), fact: 'insta' },
          ],
        },
      ],
      digilugu: [{ date: '2026-12-16', text: t('d5.kevin-jalle.digilugu.0.text'), fact: 'dl.kevin' }],
      exam: {
        kraadiklaas: { result: t('d5.kevin-jalle.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d5.kevin-jalle.exam.stetoskoop.result') },
        vererohk: { result: t('d5.kevin-jalle.exam.vererohk.result') },
      },
      discrepancies: [
        { facts: ['kevin.palavik2', 'exam.temp'], question: t('d5.kevin-jalle.discrepancies.0.question'), answer: t('d5.kevin-jalle.discrepancies.0.answer') },
        { facts: ['dl.kevin', 'insta'], question: t('d5.kevin-jalle.discrepancies.1.question'), answer: t('d5.kevin-jalle.discrepancies.1.answer'), onFound: { flag: 'kevin_paljastatud' } },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      wrongReason: t('d5.kevin-jalle.wrongReason'),
      onWrong: { auditRisk: 15, flag: 'kevin_leht2' },
      onCorrect: { flag: 'kevin_lopuks_ei' },
      reply: {
        keeldu: t('d5.kevin-jalle.reply.keeldu'),
        kinnita: t('d5.kevin-jalle.reply.kinnita'),
      },
    },
    {
      id: 'd5-ants-kopsud',
      name: 'Ants Kägu',
      look: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#5b6e3a', beard: true, hat: '#3b4a2a', pale: true },
      wants: t('d5.ants-kopsud.wants'),
      recurring: true,
      ifFlag: 'ants_haige',
      maieNote: t('d5.ants-kopsud.maieNote'),
      lines: [
        { text: t('d5.ants-kopsud.lines.0.text') },
        { text: t('d5.ants-kopsud.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ants Kägu', sex: 'M', born: '1952-07-30', expires: '15.06.2027', photo: { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#5b6e3a', beard: true } }),
        sickNote('Ants Kägu', t('d5.ants-kopsud.documents.1.reason'), 7),
      ],
      digilugu: [{ date: '2026-12-16', text: t('d5.ants-kopsud.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('d5.ants-kopsud.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d5.ants-kopsud.exam.stetoskoop.result') },
        vererohk: { result: t('d5.ants-kopsud.exam.vererohk.result') },
        spaatel: { result: t('d5.ants-kopsud.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      wrongReason: t('d5.ants-kopsud.wrongReason'),
      onCorrect: { flag: 'ants_kopsud_ravitud' },
      onWrong: { flag: 'ants_kopsud_ravimata', listSize: -15, burnout: 8 },
      reply: {
        saatekiri: t('d5.ants-kopsud.reply.saatekiri'),
        kinnita: t('d5.ants-kopsud.reply.kinnita'),
      },
    },
    {
      id: 'd5-kristjan',
      name: 'Kristjan (MegaKliinik)',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#e0218a', glasses: true },
      wants: t('d5.kristjan.wants'),
      lines: [
        { text: t('d5.kristjan.lines.0.text') },
        { text: t('d5.kristjan.lines.1.text') },
        { text: t('d5.kristjan.lines.2.text') },
      ],
      documents: [
        idCard({ name: 'Kristjan Kask-Kuld', sex: 'M', born: '1996-03-03', expires: '03.03.2031', photo: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#e0218a', glasses: true } }),
        referralRequest('Kristjan Kask-Kuld', t('d5.kristjan.documents.1.to'), t('d5.kristjan.documents.1.reason')),
      ],
      digilugu: [{ date: '2026-12-17', text: t('d5.kristjan.digilugu.0.text') }],
      exam: {
        vererohk: { result: t('d5.kristjan.exam.vererohk.result') },
        stetoskoop: { result: t('d5.kristjan.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      wrongReason: t('d5.kristjan.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d5.kristjan.reply.keeldu') },
    },
  ],
  calls: [
    {
      atMinute: 260,
      caller: t('d5.calls.0.caller'),
      text: t('d5.calls.0.text'),
      options: [
        { label: t('d5.calls.0.options.0.label'), reply: t('d5.calls.0.options.0.reply'), ending: 'loobusid' },
        { label: t('d5.calls.0.options.1.label'), reply: t('d5.calls.0.options.1.reply'), effects: { flag: 'loobumine_kaalumisel', auditRisk: 5 } },
        { label: t('d5.calls.0.options.2.label'), reply: t('d5.calls.0.options.2.reply'), effects: { flag: 'keeldus_loobumast', burnout: -5 } },
      ],
      ignore: { note: t('d5.calls.0.ignore.note'), effects: { flag: 'loobumine_kaalumisel' } },
      cost: 10,
    },
    {
      atMinute: 380,
      caller: t('d5.calls.1.caller'),
      text: t('d5.calls.1.text'),
      options: [
        { label: t('d5.calls.1.options.0.label'), reply: t('d5.calls.1.options.0.reply'), effects: { allies: 1, flag: 'leida_liitlane' } },
        { label: t('d5.calls.1.options.1.label'), reply: t('d5.calls.1.options.1.reply') },
      ],
      ignore: { note: t('d5.calls.1.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd5-ajakirjanik',
      label: t('d5.resistance.ajakirjanik.label'),
      desc: t('d5.resistance.ajakirjanik.desc'),
      effects: { allies: 1, auditRisk: 5, flag: 'toendid_ajakirjanikule' },
    },
    {
      id: 'd5-leida',
      label: t('d5.resistance.leida.label'),
      desc: t('d5.resistance.leida.desc'),
      effects: { allies: 1, burnout: 12 },
    },
  ],
  eveningNote: t('d5.eveningNote'),
};

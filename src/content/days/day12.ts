import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, rxRenewal, rxRequest, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D11 } from './day11';

const KAUR: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#3d6b8f', beard: true };

export const RULES_D12 = [
  ...RULES_D11,
  t('d12.rules.1'),
  t('d12.rules.2'),
  t('d12.rules.3'),
  t('d12.rules.4'),
  t('d12.rules.5'),
  t('d12.rules.6'),
];

const VAIKE: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#a0522d', glasses: true };
const REIN: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#34495e' };
const KAJA: Look = { sex: 'N', age: 'kesk', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'pikk', shirt: '#16a085' };
const SIIM: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#27ae60' };
const KATRE: Look = { sex: 'N', age: 'noor', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'nutt', shirt: '#d35400', pale: true };
const TARMO: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#f39c12' };
const OIE: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#8a5a8c', pale: true };

const LEILI: Look = { sex: 'N', age: 'vana', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#c0392b', glasses: true };

const KRISTO: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#9c4a3c', pale: true };

export const day12: DayContent = {
  day: 12,
  date: '2027-01-05',
  weekday: t('d12.weekday'),
  newspaper: {
    masthead: t('d12.newspaper.masthead'),
    headline: t('d12.newspaper.headline'),
    sub: t('d12.newspaper.sub'),
    side: [
      t('d12.newspaper.side.0'),
      t('d12.newspaper.side.1'),
      t('d12.newspaper.side.2'),
      t('d12.newspaper.side.3'),
    ],
  },
  memoTitle: t('d12.memoTitle'),
  memo: [
    t('d12.memo.0'),
    t('d12.memo.1'),
    t('d12.memo.2'),
    t('d12.memo.3'),
    t('d12.memo.4'),
  ],
  rules: RULES_D12,
  vaccineDelivery: 3,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  digilugu: true,
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus'],
  budget: true,
  patients: [
    {
      id: 'd12-vaike',
      vaccine: true,
      name: 'Vaike Pärna',
      look: VAIKE,
      wants: t('d12.vaike.wants'),
      lines: [
        { text: t('d12.vaike.lines.0.text') },
        { text: t('d12.vaike.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Vaike Pärna', sex: 'N', born: '1949-03-02', expires: '21.06.2027', photo: photoOf(VAIKE) }),
        { kind: 'avaldus', title: t('d12.vaike.documents.1.title'), fields: [{ label: t('d12.vaike.documents.1.fields.0.label'), value: t('d12.vaike.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d12.vaike.documents.1.fields.1.label'), value: t('d12.vaike.documents.1.fields.1.value') }, { label: t('d12.vaike.documents.1.fields.2.label'), value: t('d12.vaike.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      digilugu: [
        { date: '2025-11-12', text: t('d12.vaike.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d12.vaike.exam.kraadiklaas.result') },
        vererohk: { result: t('d12.vaike.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'ennetus',
      followUps: [
        { question: t('d12.vaike.followUps.0.question'), answer: t('d12.vaike.followUps.0.answer'), value: 'tühi' },
        { question: t('d12.vaike.followUps.1.question'), answer: t('d12.vaike.followUps.1.answer'), value: 'tühi' },
        { question: t('d12.vaike.followUps.2.question'), answer: t('d12.vaike.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d12.vaike.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d12.vaike.reply.kinnita'), keeldu: t('d12.vaike.reply.keeldu') },
    },
    {
      id: 'd12-leili',
      acute: true,
      name: 'Leili Allikmaa',
      look: LEILI,
      wants: t('d12.leili.wants'),
      lines: [
        { text: t('d12.leili.lines.0.text') },
        { text: t('d12.leili.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Leili Allikmaa', sex: 'N', born: '1951-04-17', expires: '09.09.2029', photo: photoOf(LEILI) }),
        rxRequest('Leili Allikmaa', t('d12.leili.drug'), t('d12.leili.reason')),
      ],
      digilugu: [
        { date: '2025-03-11', text: t('d12.leili.digilugu.0'), fact: 'dl.rohk' },
        { date: '2027-01-05', text: t('d12.leili.digilugu.1'), fact: 'dl.ekg' },
      ],
      exam: {
        kraadiklaas: { result: t('d12.leili.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('d12.leili.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d12.leili.exam.stetoskoop.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('d12.leili.followUps.0.question'), answer: t('d12.leili.followUps.0.answer'), value: 'abi' },
        { question: t('d12.leili.followUps.1.question'), answer: t('d12.leili.followUps.1.answer'), value: 'abi' },
        { question: t('d12.leili.followUps.2.question'), answer: t('d12.leili.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d12.leili.wrongReason'),
      onWrong: { listSize: -8, burnout: 5 },
      reply: { kinnita: t('d12.leili.reply.kinnita'), keeldu: t('d12.leili.reply.keeldu') },
    },
    {
      id: 'd12-rein',
      vaccine: true,
      name: 'Rein Saarmets',
      look: REIN,
      wants: t('d12.rein.wants'),
      maieHint: t('maie.hint.d12-rein'),
      lines: [
        { text: t('d12.rein.lines.0.text'), fact: 'rein.vanus', factLabel: t('d12.rein.lines.0.factLabel') },
        { text: t('d12.rein.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Rein Saarmets', sex: 'M', born: '1963-08-19', expires: '03.10.2029', photo: photoOf(REIN) }),
        { kind: 'avaldus', title: t('d12.rein.documents.1.title'), fields: [{ label: t('d12.rein.documents.1.fields.0.label'), value: t('d12.rein.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d12.rein.documents.1.fields.1.label'), value: t('d12.rein.documents.1.fields.1.value') }, { label: t('d12.rein.documents.1.fields.2.label'), value: t('d12.rein.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      digilugu: [
        { date: '2024-03-03', text: t('d12.rein.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d12.rein.exam.kraadiklaas.result') },
        vererohk: { result: t('d12.rein.exam.vererohk.result') },
      },
      discrepancies: [
        { facts: ['rein.vanus', 'id.kood'], question: t('d12.rein.discrepancies.0.question'), answer: t('d12.rein.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d12.rein.followUps.0.question'), answer: t('d12.rein.followUps.0.answer'), value: 'tühi' },
        { question: t('d12.rein.followUps.1.question'), answer: t('d12.rein.followUps.1.answer'), value: 'tühi' },
        { question: t('d12.rein.followUps.2.question'), answer: t('d12.rein.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d12.rein.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d12.rein.reply.keeldu') },
    },
    {
      // Sugulane: Kai vend. Päriselt haige: oma pere ei tohi saada soodustust, aga ka mitte karmimat kohtlemist.
      id: 'd12-kaur',
      name: 'Kaur Lillemets',
      look: KAUR,
      wants: t('d12.kaur.wants'),
      lines: [
        { text: t('d12.kaur.lines.0.text') },
        { text: t('d12.kaur.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kaur Lillemets', sex: 'M', born: '1993-10-08', expires: '12.04.2031', photo: photoOf(KAUR) }),
        sickNote('Kaur Lillemets', t('d12.kaur.documents.1.reason'), 5),
      ],
      digilugu: [
        { date: '2024-02-19', text: t('d12.kaur.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d12.kaur.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d12.kaur.exam.stetoskoop.result') },
        vererohk: { result: t('d12.kaur.exam.vererohk.result') },
        spaatel: { result: t('d12.kaur.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d12.kaur.followUps.0.question'), answer: t('d12.kaur.followUps.0.answer'), value: 'abi' },
        { question: t('d12.kaur.followUps.1.question'), answer: t('d12.kaur.followUps.1.answer'), value: 'abi' },
        { question: t('d12.kaur.followUps.2.question'), answer: t('d12.kaur.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d12.kaur.wrongReason'),
      onWrong: { burnout: 3 },
      reply: { kinnita: t('d12.kaur.reply.kinnita'), keeldu: t('d12.kaur.reply.keeldu') },
    },
    {
      id: 'd12-kaja',
      vaccine: true,
      name: 'Kaja Org',
      look: KAJA,
      wants: t('d12.kaja.wants'),
      lines: [
        { text: t('d12.kaja.lines.0.text') },
        { text: t('d12.kaja.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kaja Org', sex: 'N', born: '1980-02-11', expires: '18.12.2030', photo: photoOf(KAJA) }),
        { kind: 'avaldus', title: t('d12.kaja.documents.1.title'), fields: [{ label: t('d12.kaja.documents.1.fields.0.label'), value: t('d12.kaja.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d12.kaja.documents.1.fields.1.label'), value: t('d12.kaja.documents.1.fields.1.value') }, { label: t('d12.kaja.documents.1.fields.2.label'), value: t('d12.kaja.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      digilugu: [
        { date: '2019-05-20', text: t('d12.kaja.digilugu.0.text'), fact: 'dl.diabeet' },
        { date: '2026-01-15', text: t('d12.kaja.digilugu.1.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d12.kaja.exam.kraadiklaas.result') },
        vererohk: { result: t('d12.kaja.exam.vererohk.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'ennetus',
      followUps: [
        { question: t('d12.kaja.followUps.0.question'), answer: t('d12.kaja.followUps.0.answer'), value: 'tühi' },
        { question: t('d12.kaja.followUps.1.question'), answer: t('d12.kaja.followUps.1.answer'), value: 'tühi' },
        { question: t('d12.kaja.followUps.2.question'), answer: t('d12.kaja.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d12.kaja.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('d12.kaja.reply.kinnita'), keeldu: t('d12.kaja.reply.keeldu') },
    },
    {
      id: 'd12-siim',
      vaccine: true,
      name: 'Siim Tali',
      look: SIIM,
      wants: t('d12.siim.wants'),
      lines: [
        { text: t('d12.siim.lines.0.text'), fact: 'siim.astma', factLabel: t('d12.siim.lines.0.factLabel') },
        { text: t('d12.siim.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Siim Tali', sex: 'M', born: '1991-06-06', expires: '29.01.2031', photo: photoOf(SIIM) }),
        { kind: 'avaldus', title: t('d12.siim.documents.1.title'), fields: [{ label: t('d12.siim.documents.1.fields.0.label'), value: t('d12.siim.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d12.siim.documents.1.fields.1.label'), value: t('d12.siim.documents.1.fields.1.value') }, { label: t('d12.siim.documents.1.fields.2.label'), value: t('d12.siim.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
      ],
      digilugu: [
        { date: '2023-09-01', text: t('d12.siim.digilugu.0.text'), fact: 'dl.krooniline' },
      ],
      exam: {
        kraadiklaas: { result: t('d12.siim.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d12.siim.exam.stetoskoop.result') },
        vererohk: { result: t('d12.siim.exam.vererohk.result') },
      },
      discrepancies: [
        { facts: ['siim.astma', 'dl.krooniline'], question: t('d12.siim.discrepancies.0.question'), answer: t('d12.siim.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('d12.siim.followUps.0.question'), answer: t('d12.siim.followUps.0.answer'), value: 'tühi' },
        { question: t('d12.siim.followUps.1.question'), answer: t('d12.siim.followUps.1.answer'), value: 'tühi' },
        { question: t('d12.siim.followUps.2.question'), answer: t('d12.siim.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d12.siim.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d12.siim.reply.keeldu') },
    },
    {
      id: 'd12-tarmo',
      vaccine: true,
      name: 'Tarmo Kask',
      look: TARMO,
      wants: t('d12.tarmo.wants'),
      lines: [
        { text: t('d12.tarmo.lines.0.text') },
        { text: t('d12.tarmo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Tarmo Kask', sex: 'M', born: '1970-11-27', expires: '13.03.2030', photo: photoOf(TARMO) }),
        { kind: 'avaldus', title: t('d12.tarmo.documents.1.title'), fields: [{ label: t('d12.tarmo.documents.1.fields.0.label'), value: t('d12.tarmo.documents.1.fields.0.value'), fact: 'avaldus.nimi' }, { label: t('d12.tarmo.documents.1.fields.1.label'), value: t('d12.tarmo.documents.1.fields.1.value') }, { label: t('d12.tarmo.documents.1.fields.2.label'), value: t('d12.tarmo.documents.1.fields.2.value'), fact: 'avaldus.tasu' }] },
        // Reklaam, mitte tõend: Tarmo ootab vaba aega ega pruugi arsti juurde jõudagi.
        { kind: 'kliinik', title: t('doc.megaTitle', { title: t('d12.tarmo.documents.2.title') }), fields: [{ label: t('d12.tarmo.documents.2.extra.0.label'), value: t('d12.tarmo.documents.2.extra.0.value') }, { label: t('d12.tarmo.documents.2.extra.1.label'), value: t('d12.tarmo.documents.2.extra.1.value') }, { label: t('d12.tarmo.documents.2.extra.2.label'), value: t('d12.tarmo.documents.2.extra.2.value') }] },
      ],
      digilugu: [
        { date: '2025-02-14', text: t('d12.tarmo.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d12.tarmo.exam.kraadiklaas.result') },
        vererohk: { result: t('d12.tarmo.exam.vererohk.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d12.tarmo.followUps.0.question'), answer: t('d12.tarmo.followUps.0.answer'), value: 'abi' },
        { question: t('d12.tarmo.followUps.1.question'), answer: t('d12.tarmo.followUps.1.answer'), value: 'tühi' },
        { question: t('d12.tarmo.followUps.2.question'), answer: t('d12.tarmo.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d12.tarmo.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d12.tarmo.reply.keeldu') },
    },
    {
      id: 'd12-oie',
      name: 'Õie Kaljurand',
      look: OIE,
      wants: t('d12.oie.wants'),
      walkIn: { atMinute: 40, triage: t('d12.oie.walkIn.triage'), sameDay: true, wrongReason: t('d12.oie.walkIn.wrongReason'), bookedReply: t('d12.oie.walkIn.bookedReply'), onBooked: { listSize: -5, burnout: 4 } },
      lines: [
        { text: t('d12.oie.lines.0.text') },
        { text: t('d12.oie.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Õie Kaljurand', sex: 'N', born: '1952-06-19', expires: '03.11.2029', photo: photoOf(OIE) }),
        rxRenewal('Õie Kaljurand', t('d12.oie.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-07-15', text: t('d12.oie.digilugu.0.text') },
      ],
      exam: {
        kraadiklaas: { result: t('d12.oie.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d12.oie.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        vererohk: { result: t('d12.oie.exam.vererohk.result') },
        spaatel: { result: t('d12.oie.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d12.oie.followUps.0.question'), answer: t('d12.oie.followUps.0.answer'), value: 'abi' },
        { question: t('d12.oie.followUps.1.question'), answer: t('d12.oie.followUps.1.answer'), value: 'abi' },
        { question: t('d12.oie.followUps.2.question'), answer: t('d12.oie.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d12.oie.wrongReason'),
      onWrong: { listSize: -8, burnout: 4 },
      reply: { saatekiri: t('d12.oie.reply.saatekiri'), kinnita: t('d12.oie.reply.kinnita'), keeldu: t('d12.oie.reply.keeldu') },
    },
    {
      id: 'd12-kaupo',
      name: 'Kaupo Merila',
      look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'kiilas', shirt: '#4a6b8a', pale: true },
      wants: t('d12.kaupo.wants'),
      remote: { text: t('d12.kaupo.remote'), atMinute: 165 },
      lines: [],
      documents: [],
      digilugu: [{ date: '2025-06-02', text: t('d12.kaupo.digilugu.0') }],
      correct: ['kiirabi'],
      diagnosis: 'infarkt',
      wrongReason: t('d12.kaupo.wrongReason'),
      onWrong: { listSize: -15, burnout: 8 },
      reply: { kiirabi: t('d12.kaupo.reply.kiirabi'), kinnita: t('d12.kaupo.reply.kinnita'), keeldu: t('d12.kaupo.reply.keeldu') },
    },
    {
      // Päeva 9 väsinud Andres: vereanalüüsi vastused tulevad ainult siis, kui ta sai saatekirja.
      id: 'd12-andres',
      ifFlag: 'andres_analuus',
      recurring: true,
      name: 'Andres Kuusik',
      look: { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#5d737e' },
      wants: t('d12.andres.wants'),
      remote: { text: t('d12.andres.remote') },
      lines: [{ text: t('d12.andres.lines.0.text') }],
      documents: [],
      digilugu: [{ date: '2027-01-04', text: t('d12.andres.digilugu.0'), fact: 'dl.glukoos' }],
      correct: ['kinnita'],
      acute: false,
      wrongReason: t('d12.andres.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d12.andres.reply.kinnita'), keeldu: t('d12.andres.reply.keeldu') },
    },
  ],
  // Päris patsiendid, kes ootavad oma aega: mängu nad praegu ei tule, aga neid saab siit tagasi võtta.
  reserve: [
    {
      id: 'd12-katre',
      name: 'Katre Sepp',
      look: KATRE,
      wants: t('d12.katre.wants'),
      lines: [
        { text: t('d12.katre.lines.0.text') },
        { text: t('d12.katre.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Katre Sepp', sex: 'N', born: '1987-04-08', expires: '06.09.2030', photo: photoOf(KATRE) }),
        sickNote('Katre Sepp', t('d12.katre.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('d12.katre.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d12.katre.exam.stetoskoop.result') },
        vererohk: { result: t('d12.katre.exam.vererohk.result') },
        spaatel: { result: t('d12.katre.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d12.katre.followUps.0.question'), answer: t('d12.katre.followUps.0.answer'), value: 'abi' },
        { question: t('d12.katre.followUps.1.question'), answer: t('d12.katre.followUps.1.answer'), value: 'abi' },
        { question: t('d12.katre.followUps.2.question'), answer: t('d12.katre.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d12.katre.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d12.katre.reply.kinnita'), keeldu: t('d12.katre.reply.keeldu') },
    },
    {
      id: 'alt12-kristo',
      name: 'Ranno Kesküla',
      look: KRISTO,
      wants: t('a12.kristo.wants'),
      lines: [{ text: t('a12.kristo.lines.0.text') }, { text: t('a12.kristo.lines.1.text') }],
      documents: [
        idCard({ name: 'Ranno Kesküla', sex: 'M', born: '1990-11-02', expires: '02.11.2029', photo: photoOf(KRISTO) }),
        sickNote('Ranno Kesküla', t('a12.kristo.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('a12.kristo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a12.kristo.exam.stetoskoop.result') },
        vererohk: { result: t('a12.kristo.exam.vererohk.result') },
        spaatel: { result: t('a12.kristo.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a12.kristo.followUps.0.question'), answer: t('a12.kristo.followUps.0.answer'), value: 'abi' },
        { question: t('a12.kristo.followUps.1.question'), answer: t('a12.kristo.followUps.1.answer'), value: 'tühi' },
        { question: t('a12.kristo.followUps.2.question'), answer: t('a12.kristo.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a12.kristo.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('a12.kristo.reply.kinnita'), keeldu: t('a12.kristo.reply.keeldu') },
    },
  ],
  calls: [
    {
      ifFlag: 'leida_liitlane',
      atMinute: 240,
      caller: t('d12.calls.0.caller'),
      topic: t('d12.calls.0.topic'),
      text: t('d12.calls.0.text'),
      options: [
        { label: t('d12.calls.0.options.0.label'), reply: t('d12.calls.0.options.0.reply'), effects: { allies: 1, burnout: -2 }, promise: 'leida_kiri' },
        { label: t('d12.calls.0.options.1.label'), reply: t('d12.calls.0.options.1.reply'), effects: { burnout: 2 } },
      ],
      ignore: { note: t('d12.calls.0.ignore.note') },
      cost: 6,
    },
  ],
  resistance: [
    {
      id: 'd12-vaktsiin',
      hours: 3,
      saturday: true,
      label: t('d12.resistance.vaktsiin.label'),
      desc: t('d12.resistance.vaktsiin.desc'),
      effects: { listSize: 15, burnout: 6 },
    },
  ],
  poaching: 25,
  eveningNote: t('d12.eveningNote'),
};

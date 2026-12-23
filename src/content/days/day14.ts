import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, sickNote } from '../helpers';
import type { DayContent, Look } from '../types';
import { RULES_D13 } from './day13';

export const RULES_D14 = [
  ...RULES_D13,
  t('d14.rules.1'),
];

const LIIS: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#9b59b6' };
const URMO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#4a6fa5', pale: true };
const MILVI: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'nutt', shirt: '#c0392b', glasses: true };
const AHTO: Look = { sex: 'M', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#2c3e50', pale: true, beard: true };
const GRETE: Look = { sex: 'N', age: 'noor', skin: SKIN.keskmine, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#ff9ff3' };
const KAAREL: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#3d5a80' };
const KARMO: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'luhike', shirt: '#2e8b7a' };
const LEA: Look = { sex: 'N', age: 'noor', skin: SKIN.tume, hair: HAIR.must, hairStyle: 'nutt', shirt: '#4f8a8b' };
const OTT: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.punane, hairStyle: 'luhike', shirt: '#2a9d8f' };

export const day14: DayContent = {
  day: 14,
  date: '2027-01-07',
  weekday: t('d14.weekday'),
  newspaper: {
    masthead: t('d14.newspaper.masthead'),
    headline: t('d14.newspaper.headline'),
    sub: t('d14.newspaper.sub'),
    side: [
      t('d14.newspaper.side.0'),
      t('d14.newspaper.side.1'),
      t('d14.newspaper.side.2'),
      t('d14.newspaper.side.3'),
    ],
  },
  memoTitle: t('d14.memoTitle'),
  memo: [
    t('d14.memo.0'),
    t('d14.memo.1'),
  ],
  rules: RULES_D14,
  stamps: ['kinnita', 'keeldu', 'saatekiri', 'kiirabi', 'ekonsult'],
  tools: ['kraadiklaas', 'stetoskoop', 'vererohk', 'spaatel', 'nagemine'],
  digilugu: true,
  twist: 'ode_haige',
  diagnosis: true,
  diagnoses: ['terve', 'viirus', 'kopsupoletik', 'infarkt', 'kriis', 'pohjus_tundmatu', 'ennetus'],
  budget: true,
  patients: [
    {
      id: 'd14-liis',
      acute: true,
      name: 'Liis Kuusemaa',
      look: LIIS,
      wants: t('d14.liis.wants'),
      lines: [
        { text: t('d14.liis.lines.0.text') },
        { text: t('d14.liis.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Liis Kuusemaa', sex: 'N', born: '1995-10-21', expires: '15.05.2030', photo: photoOf(LIIS) }),
        { kind: 'kliinik', title: t('d14.liis.documents.1.title'), fields: [{ label: t('d14.liis.documents.1.fields.0.label'), value: t('d14.liis.documents.1.fields.0.value') }, { label: t('d14.liis.documents.1.fields.1.label'), value: t('d14.liis.documents.1.fields.1.value'), fact: 'app.dx' }, { label: t('d14.liis.documents.1.fields.2.label'), value: t('d14.liis.documents.1.fields.2.value') }, { label: t('d14.liis.documents.1.fields.3.label'), value: t('d14.liis.documents.1.fields.3.value') }], evidence: true, evidenceId: 'megaapp', proof: [1, 3] },
      ],
      exam: {
        vererohk: { result: t('d14.liis.exam.vererohk.result') },
        stetoskoop: { result: t('d14.liis.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d14.liis.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d14.liis.followUps.0.question'), answer: t('d14.liis.followUps.0.answer'), value: 'abi' },
        { question: t('d14.liis.followUps.1.question'), answer: t('d14.liis.followUps.1.answer'), value: 'abi' },
        { question: t('d14.liis.followUps.2.question'), answer: t('d14.liis.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d14.liis.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('d14.liis.reply.keeldu') },
    },
    {
      id: 'd14-urmo',
      name: 'Urmo Kask',
      look: URMO,
      wants: t('d14.urmo.wants'),
      lines: [
        { text: t('d14.urmo.lines.0.text') },
        { text: t('d14.urmo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Urmo Kask', sex: 'M', born: '1968-02-28', expires: '01.12.2029', photo: photoOf(URMO) }),
        sickNote('Urmo Kask', t('d14.urmo.documents.1.reason'), 3),
        { kind: 'kliinik', title: t('d14.urmo.documents.2.title'), fields: [{ label: t('d14.urmo.documents.2.fields.0.label'), value: t('d14.urmo.documents.2.fields.0.value') }, { label: t('d14.urmo.documents.2.fields.1.label'), value: t('d14.urmo.documents.2.fields.1.value'), fact: 'app.dx' }, { label: t('d14.urmo.documents.2.fields.2.label'), value: t('d14.urmo.documents.2.fields.2.value') }, { label: t('d14.urmo.documents.2.fields.3.label'), value: t('d14.urmo.documents.2.fields.3.value') }], evidence: true, evidenceId: 'megaapp', proof: [1, 3] },
      ],
      exam: {
        kraadiklaas: { result: t('d14.urmo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d14.urmo.exam.stetoskoop.result'), fact: 'exam.kopsud' },
        vererohk: { result: t('d14.urmo.exam.vererohk.result') },
        spaatel: { result: t('d14.urmo.exam.spaatel.result') },
      },
      correct: ['saatekiri'],
      auditTool: 'stetoskoop',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('d14.urmo.followUps.0.question'), answer: t('d14.urmo.followUps.0.answer'), value: 'abi' },
        { question: t('d14.urmo.followUps.1.question'), answer: t('d14.urmo.followUps.1.answer'), value: 'abi' },
        { question: t('d14.urmo.followUps.2.question'), answer: t('d14.urmo.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d14.urmo.wrongReason'),
      onWrong: { listSize: -10, burnout: 5 },
      reply: { saatekiri: t('d14.urmo.reply.saatekiri'), kinnita: t('d14.urmo.reply.kinnita') },
    },
    {
      id: 'd14-milvi',
      acute: true,
      name: 'Milvi Saarepuu',
      look: MILVI,
      wants: t('d14.milvi.wants'),
      lines: [
        { text: t('d14.milvi.lines.0.text') },
        { text: t('d14.milvi.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Milvi Saarepuu', sex: 'N', born: '1955-05-09', expires: '22.10.2027', photo: photoOf(MILVI) }),
        { kind: 'kliinik', title: t('d14.milvi.documents.1.title'), fields: [{ label: t('d14.milvi.documents.1.fields.0.label'), value: t('d14.milvi.documents.1.fields.0.value') }, { label: t('d14.milvi.documents.1.fields.1.label'), value: t('d14.milvi.documents.1.fields.1.value'), fact: 'app.dx' }, { label: t('d14.milvi.documents.1.fields.2.label'), value: t('d14.milvi.documents.1.fields.2.value') }, { label: t('d14.milvi.documents.1.fields.3.label'), value: t('d14.milvi.documents.1.fields.3.value') }], evidence: true, evidenceId: 'megaapp' },
      ],
      digilugu: [
        { date: '2025-08-20', text: t('d14.milvi.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('d14.milvi.exam.vererohk.result'), fact: 'exam.rr' },
        nagemine: { result: t('d14.milvi.exam.nagemine.result') },
        kraadiklaas: { result: t('d14.milvi.exam.kraadiklaas.result') },
        stetoskoop: { result: t('d14.milvi.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('d14.milvi.followUps.0.question'), answer: t('d14.milvi.followUps.0.answer'), value: 'abi' },
        { question: t('d14.milvi.followUps.1.question'), answer: t('d14.milvi.followUps.1.answer'), value: 'abi' },
        { question: t('d14.milvi.followUps.2.question'), answer: t('d14.milvi.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d14.milvi.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('d14.milvi.reply.keeldu') },
    },
    // Maie püsikülastaja: tavaline külmetus, mille ta muidu ise ära näeb (tänane õde on haige).
    {
      id: 'd14-lea',
      name: 'Lea Kont',
      look: LEA,
      wants: t('d14.lea.wants'),
      lines: [
        { text: t('d14.lea.lines.0.text') },
        { text: t('d14.lea.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Lea Kont', sex: 'N', born: '1990-07-17', expires: '28.02.2030', photo: photoOf(LEA) }),
        sickNote('Lea Kont', t('d14.lea.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d14.lea.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d14.lea.exam.stetoskoop.result') },
        vererohk: { result: t('d14.lea.exam.vererohk.result') },
        spaatel: { result: t('d14.lea.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d14.lea.followUps.0.question'), answer: t('d14.lea.followUps.0.answer'), value: 'tühi' },
        { question: t('d14.lea.followUps.1.question'), answer: t('d14.lea.followUps.1.answer'), value: 'tühi' },
        { question: t('d14.lea.followUps.2.question'), answer: t('d14.lea.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d14.lea.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d14.lea.reply.kinnita'), keeldu: t('d14.lea.reply.keeldu') },
    },
    {
      id: 'd14-ahto',
      name: 'Ahto Põldma',
      look: AHTO,
      wants: t('d14.ahto.wants'),
      lines: [
        { text: t('d14.ahto.lines.0.text') },
        { text: t('d14.ahto.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ahto Põldma', sex: 'M', born: '1960-09-13', expires: '26.02.2028', photo: photoOf(AHTO) }),
        { kind: 'kliinik', title: t('d14.ahto.documents.1.title'), fields: [{ label: t('d14.ahto.documents.1.fields.0.label'), value: t('d14.ahto.documents.1.fields.0.value') }, { label: t('d14.ahto.documents.1.fields.1.label'), value: t('d14.ahto.documents.1.fields.1.value'), fact: 'app.dx' }, { label: t('d14.ahto.documents.1.fields.2.label'), value: t('d14.ahto.documents.1.fields.2.value') }, { label: t('d14.ahto.documents.1.fields.3.label'), value: t('d14.ahto.documents.1.fields.3.value') }], evidence: true, evidenceId: 'megaapp', proof: [1, 3] },
      ],
      exam: {
        vererohk: { result: t('d14.ahto.exam.vererohk.result') },
        stetoskoop: { result: t('d14.ahto.exam.stetoskoop.result') },
        kraadiklaas: { result: t('d14.ahto.exam.kraadiklaas.result') },
      },
      correct: ['kiirabi'],
      auditTool: 'stetoskoop',
      diagnosis: 'infarkt',
      followUps: [
        { question: t('d14.ahto.followUps.0.question'), answer: t('d14.ahto.followUps.0.answer'), value: 'abi' },
        { question: t('d14.ahto.followUps.1.question'), answer: t('d14.ahto.followUps.1.answer'), value: 'abi' },
        { question: t('d14.ahto.followUps.2.question'), answer: t('d14.ahto.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d14.ahto.wrongReason'),
      onWrong: { listSize: -20, burnout: 10 },
      reply: { kiirabi: t('d14.ahto.reply.kiirabi'), keeldu: t('d14.ahto.reply.keeldu') },
    },
    {
      id: 'd14-grete',
      name: 'Grete Allik',
      look: { ...GRETE, pale: true },
      wants: t('d14.grete.wants'),
      lines: [
        { text: t('d14.grete.lines.0.text') },
        { text: t('d14.grete.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Grete Allik', sex: 'N', born: '2000-12-01', expires: '19.01.2031', photo: photoOf(GRETE) }),
        sickNote('Grete Allik', t('d14.grete.documents.1.reason'), 30),
        { kind: 'kliinik', title: t('d14.grete.documents.2.title'), fields: [{ label: t('d14.grete.documents.2.fields.0.label'), value: t('d14.grete.documents.2.fields.0.value') }, { label: t('d14.grete.documents.2.fields.1.label'), value: t('d14.grete.documents.2.fields.1.value'), fact: 'app.dx' }, { label: t('d14.grete.documents.2.fields.2.label'), value: t('d14.grete.documents.2.fields.2.value') }, { label: t('d14.grete.documents.2.fields.3.label'), value: t('d14.grete.documents.2.fields.3.value') }], evidence: true, evidenceId: 'megaapp', proof: [1, 3] },
      ],
      exam: {
        kraadiklaas: { result: t('d14.grete.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d14.grete.exam.stetoskoop.result') },
        vererohk: { result: t('d14.grete.exam.vererohk.result') },
        spaatel: { result: t('d14.grete.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d14.grete.followUps.0.question'), answer: t('d14.grete.followUps.0.answer'), value: 'tühi' },
        { question: t('d14.grete.followUps.1.question'), answer: t('d14.grete.followUps.1.answer'), value: 'tühi' },
        { question: t('d14.grete.followUps.2.question'), answer: t('d14.grete.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('d14.grete.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d14.grete.reply.keeldu') },
    },
    // Ka Ott käib muidu Maie juures (ootab vaba aega).
    {
      id: 'd14-ott',
      name: 'Ott Laan',
      look: OTT,
      wants: t('d14.ott.wants'),
      lines: [
        { text: t('d14.ott.lines.0.text') },
        { text: t('d14.ott.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Ott Laan', sex: 'M', born: '1992-05-14', expires: '27.09.2030', photo: photoOf(OTT) }),
        sickNote('Ott Laan', t('d14.ott.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('d14.ott.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d14.ott.exam.stetoskoop.result') },
        vererohk: { result: t('d14.ott.exam.vererohk.result') },
        spaatel: { result: t('d14.ott.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d14.ott.followUps.0.question'), answer: t('d14.ott.followUps.0.answer'), value: 'abi' },
        { question: t('d14.ott.followUps.1.question'), answer: t('d14.ott.followUps.1.answer'), value: 'abi' },
        { question: t('d14.ott.followUps.2.question'), answer: t('d14.ott.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d14.ott.wrongReason'),
      onWrong: { listSize: -5 },
      reply: { kinnita: t('d14.ott.reply.kinnita'), keeldu: t('d14.ott.reply.keeldu') },
    },
    {
      id: 'd14-kaarel',
      name: 'Kaarel Vaino',
      look: KAAREL,
      wants: t('d14.kaarel.wants'),
      lines: [
        { text: t('d14.kaarel.lines.0.text') },
        { text: t('d14.kaarel.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Kaarel Vaino', sex: 'M', born: '1985-03-03', expires: '04.07.2030', photo: photoOf(KAAREL) }),
        sickNote('Kaarel Vaino', t('d14.kaarel.documents.1.reason'), 5),
        { kind: 'kliinik', title: t('d14.kaarel.documents.2.title'), fields: [{ label: t('d14.kaarel.documents.2.fields.0.label'), value: t('d14.kaarel.documents.2.fields.0.value') }, { label: t('d14.kaarel.documents.2.fields.1.label'), value: t('d14.kaarel.documents.2.fields.1.value'), fact: 'app.dx' }, { label: t('d14.kaarel.documents.2.fields.2.label'), value: t('d14.kaarel.documents.2.fields.2.value') }, { label: t('d14.kaarel.documents.2.fields.3.label'), value: t('d14.kaarel.documents.2.fields.3.value') }], evidence: true, evidenceId: 'megaapp' },
      ],
      exam: {
        kraadiklaas: { result: t('d14.kaarel.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('d14.kaarel.exam.stetoskoop.result') },
        vererohk: { result: t('d14.kaarel.exam.vererohk.result') },
        spaatel: { result: t('d14.kaarel.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('d14.kaarel.followUps.0.question'), answer: t('d14.kaarel.followUps.0.answer'), value: 'abi' },
        { question: t('d14.kaarel.followUps.1.question'), answer: t('d14.kaarel.followUps.1.answer'), value: 'abi' },
        { question: t('d14.kaarel.followUps.2.question'), answer: t('d14.kaarel.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('d14.kaarel.wrongReason'),
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('d14.kaarel.reply.kinnita'), keeldu: t('d14.kaarel.reply.keeldu') },
    },
    {
      id: 'd14-karmo',
      name: 'Karmo Vellet',
      look: KARMO,
      wants: t('d14.karmo.wants'),
      walkIn: { atMinute: 130, triage: t('d14.karmo.walkIn.triage'), sameDay: false, bookedReply: t('d14.karmo.walkIn.bookedReply') },
      lines: [
        { text: t('d14.karmo.lines.0.text') },
        { text: t('d14.karmo.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Karmo Vellet', sex: 'M', born: '1997-03-28', expires: '28.03.2031', photo: photoOf(KARMO) }),
        { kind: 'kliinik', title: t('d14.karmo.documents.1.title'), fields: [{ label: t('d14.karmo.documents.1.fields.0.label'), value: 'Karmo Vellet', fact: 'avaldus.nimi' }, { label: t('d14.karmo.documents.1.fields.1.label'), value: t('d14.karmo.documents.1.fields.1.value'), fact: 'kliinik.tulemus' }, { label: t('d14.karmo.documents.1.fields.2.label'), value: t('d14.karmo.documents.1.fields.2.value') }] },
      ],
      digilugu: [
        { date: '2025-09-14', text: t('d14.karmo.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('d14.karmo.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('d14.karmo.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('d14.karmo.followUps.0.question'), answer: t('d14.karmo.followUps.0.answer'), value: 'tühi' },
        { question: t('d14.karmo.followUps.1.question'), answer: t('d14.karmo.followUps.1.answer'), value: 'abi' },
        { question: t('d14.karmo.followUps.2.question'), answer: t('d14.karmo.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('d14.karmo.wrongReason'),
      onWrong: { auditRisk: 4 },
      reply: { keeldu: t('d14.karmo.reply.keeldu'), kinnita: t('d14.karmo.reply.kinnita') },
    },
    {
      id: 'd14-raido',
      name: 'Raido Siimer',
      look: { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'salk', shirt: '#3d7a6e' },
      wants: t('d14.raido.wants'),
      remote: { text: t('d14.raido.remote') },
      lines: [{ text: t('d14.raido.lines.0.text') }, { text: t('d14.raido.lines.1.text') }],
      documents: [
        {
          kind: 'muu', title: t('d14.raido.photo.title'), fields: [
            { label: t('d14.raido.photo.whereLabel'), value: t('d14.raido.photo.where') },
            { label: t('d14.raido.photo.sizeLabel'), value: t('d14.raido.photo.size'), fact: 'foto.suurus' },
            { label: t('d14.raido.photo.edgeLabel'), value: t('d14.raido.photo.edge'), fact: 'foto.serv' },
          ],
        },
      ],
      correct: ['ekonsult'],
      referral: 'eriarst',
      acute: false,
      wrongReason: t('d14.raido.wrongReason'),
      onCorrect: { flag: 'ekons_raido' },
      onWrong: { listSize: -5 },
      reply: { ekonsult: t('d14.raido.reply.ekonsult'), saatekiri: t('d14.raido.reply.saatekiri'), keeldu: t('d14.raido.reply.keeldu') },
    },
    {
      id: 'd14-reelika',
      name: 'Reelika Viljas',
      look: { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#b5523b' },
      wants: t('d14.reelika.wants'),
      remote: { text: t('d14.reelika.remote'), channel: 'epost', noInvite: true },
      lines: [{ text: t('d14.reelika.lines.0.text') }, { text: t('d14.reelika.lines.1.text') }],
      documents: [],
      correct: ['keeldu'],
      wrongReason: t('d14.reelika.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('d14.reelika.reply.keeldu'), kinnita: t('d14.reelika.reply.kinnita') },
    },
  ],
  calls: [
    {
      // Vaktsiinipuudus: MegaApteek pakub MegaKliiniku laost doose juurdehindlusega.
      atMinute: 60,
      caller: t('d14.calls.vaktsiin.caller'),
      topic: t('d14.calls.vaktsiin.topic'),
      text: t('d14.calls.vaktsiin.text'),
      options: [
        { label: t('d14.calls.vaktsiin.options.0.label'), reply: t('d14.calls.vaktsiin.options.0.reply') },
        { label: t('d14.calls.vaktsiin.options.1.label'), reply: t('d14.calls.vaktsiin.options.1.reply'), effects: { money: -100, vaccines: 5, flag: 'vaktsiin_megalt' } },
        { label: t('d14.calls.vaktsiin.options.2.label'), reply: t('d14.calls.vaktsiin.options.2.reply'), effects: { evidence: 1, flag: 'toend:vaktsiiniladu' } },
      ],
      ignore: { note: t('d14.calls.vaktsiin.ignore.note') },
      cost: 6,
    },
    {
      ifFlag: 'keeldus_loobumast',
      atMinute: 160,
      caller: t('d14.calls.0.caller'),
      topic: t('d14.calls.0.topic'),
      text: t('d14.calls.0.text'),
      options: [
        { label: t('d14.calls.0.options.0.label'), reply: t('d14.calls.0.options.0.reply'), ending: 'loobusid', effects: { money: 110000 } },
        { label: t('d14.calls.0.options.1.label'), reply: t('d14.calls.0.options.1.reply'), effects: { flag: 'keeldus_teist_korda', burnout: -3 } },
      ],
      ignore: { note: t('d14.calls.0.ignore.note') },
      cost: 8,
    },
  ],
  resistance: [
    {
      id: 'd14-apiblogi',
      hours: 1,
      label: t('d14.resistance.apiblogi.label'),
      desc: t('d14.resistance.apiblogi.desc'),
      effects: { allies: 1, listSize: 15, auditRisk: 3, flag: 'apiblogi' },
      ifFlag: 'toend:megaapp',
    },
    {
      id: 'd14-mia',
      hours: 1,
      label: t('d14.resistance.mia.label'),
      desc: t('d14.resistance.mia.desc'),
      effects: { burnout: -5, listSize: 5, bond: 4 },
    },
  ],
  poaching: 25,
  eveningNote: t('d14.eveningNote'),
};

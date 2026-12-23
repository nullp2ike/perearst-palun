import { HAIR, SKIN } from '../../../art/patient';
import { t } from '../../../i18n';
import { idCard, photoOf, rxRenewal, sickNote } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('raivo', ['insult', 'leht', 'paastetud', 'rehvid', 'toompeal', 'viidud'] as const);

const RAIVO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#3b3b3b', beard: true };
const RAIVO_HAIGE: Look = { ...RAIVO, pale: true };

export const raivo: Arc = {
  id: 'raivo',
  who: 'Raivo Saar',
  look: { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#3b3b3b', beard: true },
  visits: [
    {
      day: 6, slot: 1,
      id: 'd6-raivo',
      name: 'Raivo Saar',
      look: RAIVO,
      wants: t('raivo.d6.wants'),
      lines: [
        { text: t('raivo.d6.lines.0.text') },
        { text: t('raivo.d6.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Raivo Saar', sex: 'M', born: '1974-08-08', expires: '19.05.2029', photo: photoOf(RAIVO) }),
        sickNote('Raivo Saar', t('raivo.d6.documents.1.reason'), 5),
      ],
      exam: {
        kraadiklaas: { result: t('raivo.d6.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('raivo.d6.exam.stetoskoop.result') },
        vererohk: { result: t('raivo.d6.exam.vererohk.result'), fact: 'exam.rr' },
        spaatel: { result: t('raivo.d6.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('raivo.d6.followUps.0.question'), answer: t('raivo.d6.followUps.0.answer'), value: 'tühi' },
        { question: t('raivo.d6.followUps.1.question'), answer: t('raivo.d6.followUps.1.answer'), value: 'tühi' },
        { question: t('raivo.d6.followUps.2.question'), answer: t('raivo.d6.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('raivo.d6.wrongReason'),
      onWrong: { auditRisk: 8 },
      onStamp: { kinnita: { flag: F.leht } },
      bribe: { item: t('raivo.d6.bribe.item'), icon: '🛞', remark: t('raivo.d6.bribe.remark'), text: t('raivo.d6.bribe.text'), accept: { auditRisk: 12, money: 80, flag: F.rehvid } },
      reply: { keeldu: t('raivo.d6.reply.keeldu'), kinnita: t('raivo.d6.reply.kinnita') },
    },
    {
      day: 9, slot: 0,
      id: 'd9-raivo',
      name: 'Raivo Saar',
      look: RAIVO_HAIGE,
      recurring: true,
      maieNote: t('raivo.d9.maie'),
      wants: t('raivo.d9.wants'),
      lines: [
        { text: t('raivo.d9.lines.0.text') },
        { text: t('raivo.d9.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Raivo Saar', sex: 'M', born: '1974-08-08', expires: '19.05.2029', photo: photoOf(RAIVO) }),
      ],
      digilugu: [
        { date: '2026-12-21', text: t('raivo.d9.digilugu.0.text') },
      ],
      exam: {
        vererohk: { result: t('raivo.d9.exam.vererohk.result'), fact: 'exam.rr' },
        nagemine: { result: t('raivo.d9.exam.nagemine.result'), fact: 'exam.nagemine' },
        kraadiklaas: { result: t('raivo.d9.exam.kraadiklaas.result') },
        stetoskoop: { result: t('raivo.d9.exam.stetoskoop.result') },
      },
      correct: ['kiirabi'],
      auditTool: 'vererohk',
      diagnosis: 'kriis',
      followUps: [
        { question: t('raivo.d9.followUps.0.question'), answer: t('raivo.d9.followUps.0.answer'), value: 'abi' },
        { question: t('raivo.d9.followUps.1.question'), answer: t('raivo.d9.followUps.1.answer'), value: 'abi' },
        { question: t('raivo.d9.followUps.2.question'), answer: t('raivo.d9.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('raivo.d9.wrongReason'),
      onCorrect: { flag: F.paastetud, listSize: 5 },
      onWrong: { flag: F.insult, listSize: -20, burnout: 10 },
      reply: { kiirabi: t('raivo.d9.reply.kiirabi'), keeldu: t('raivo.d9.reply.keeldu') },
    },
    {
      day: 13, slot: 2,
      id: 'd13-raivo',
      // Paberiasi: kuupäev paberil ei tee muret ägedaks, uus aeg on lubatud.
      acute: false,
      name: 'Raivo Saar',
      look: RAIVO,
      ifFlag: F.paastetud,
      recurring: true,
      maieNote: t('raivo.d13.maie'),
      wants: t('raivo.d13.wants'),
      lines: [
        { text: t('raivo.d13.lines.0.text'), fact: 'raivo.haiglas', factLabel: t('raivo.d13.lines.0.factLabel') },
        { text: t('raivo.d13.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Raivo Saar', sex: 'M', born: '1974-08-08', expires: '19.05.2029', photo: photoOf(RAIVO) }),
        { kind: 'avaldus', title: t('raivo.d13.documents.1.title'), fields: [{ label: t('raivo.d13.documents.1.fields.0.label'), value: t('raivo.d13.documents.1.fields.0.value') }, { label: t('raivo.d13.documents.1.fields.1.label'), value: t('raivo.d13.documents.1.fields.1.value'), fact: 'avaldus.kood' }, { label: t('raivo.d13.documents.1.fields.2.label'), value: t('raivo.d13.documents.1.fields.2.value'), fact: 'avaldus.allkiri' }, { label: t('raivo.d13.documents.1.fields.3.label'), value: t('raivo.d13.documents.1.fields.3.value') }, { label: t('raivo.d13.documents.1.fields.4.label'), value: t('raivo.d13.documents.1.fields.4.value') }], evidence: true, evidenceId: 'voltsavaldus', proof: [1, 2, 3] },
      ],
      digilugu: [
        { date: '2026-12-28', text: t('raivo.d13.digilugu.0.text'), fact: 'dl.haigla' },
        { date: '2027-01-04', text: t('raivo.d13.digilugu.1.text') },
      ],
      discrepancies: [
        { facts: ['avaldus.kood', 'id.kood'], question: t('raivo.d13.discrepancies.0.question'), answer: t('raivo.d13.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('raivo.d13.followUps.0.question'), answer: t('raivo.d13.followUps.0.answer'), value: 'abi' },
        { question: t('raivo.d13.followUps.1.question'), answer: t('raivo.d13.followUps.1.answer'), value: 'tühi' },
        { question: t('raivo.d13.followUps.2.question'), answer: t('raivo.d13.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('raivo.d13.wrongReason'),
      onWrong: { listSize: -5, auditRisk: 6, flag: F.viidud },
      reply: { keeldu: t('raivo.d13.reply.keeldu'), kinnita: t('raivo.d13.reply.kinnita') },
    },
    {
      day: 30, slot: 1,
      id: 'd30-raivo',
      name: 'Raivo Saar',
      look: RAIVO,
      ifFlag: F.paastetud,
      ifNotFlag: F.viidud,
      recurring: true,
      maieNote: t('raivo.d30.maie'),
      wants: t('raivo.d30.wants'),
      lines: [
        { text: t('raivo.d30.lines.0.text') },
        { text: t('raivo.d30.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Raivo Saar', sex: 'M', born: '1974-08-08', expires: '19.05.2029', photo: photoOf(RAIVO) }),
        rxRenewal('Raivo Saar', t('raivo.d30.documents.1.drug')),
      ],
      digilugu: [
        { date: '2026-12-28', text: t('raivo.d30.digilugu.0.text') },
        { date: '2027-01-04', text: t('raivo.d30.digilugu.1.text'), fact: 'dl.amlodipiin' },
      ],
      exam: {
        vererohk: { result: t('raivo.d30.exam.vererohk.result'), fact: 'exam.rr' },
        kraadiklaas: { result: t('raivo.d30.exam.kraadiklaas.result') },
        pulsoks: { result: t('raivo.d30.exam.pulsoks.result') },
      },
      correct: ['kinnita'],
      followUps: [
        { question: t('raivo.d30.followUps.0.question'), answer: t('raivo.d30.followUps.0.answer'), value: 'tühi' },
        { question: t('raivo.d30.followUps.1.question'), answer: t('raivo.d30.followUps.1.answer'), value: 'tühi' },
        { question: t('raivo.d30.followUps.2.question'), answer: t('raivo.d30.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('raivo.d30.wrongReason'),
      onCorrect: { flag: F.toompeal },
      onWrong: { listSize: -5 },
      reply: { kinnita: t('raivo.d30.reply.kinnita'), keeldu: t('raivo.d30.reply.keeldu') },
    },
  ],
  notes: [
    { flag: F.insult, text: t('raivo.note_insult') },
    { flag: F.paastetud, text: t('raivo.note_paastetud') },
  ],
  fates: [
    { when: [F.insult], tone: 'bad', text: t('raivo.fate1') },
    { when: [F.paastetud, F.viidud], tone: 'neutral', text: t('raivo.fate_viidud') },
    { when: [F.paastetud, F.toompeal], tone: 'good', text: t('raivo.fate_toompea') },
    { when: [F.paastetud, F.rehvid], tone: 'neutral', text: t('raivo.fate2') },
    { when: [F.paastetud, F.leht], tone: 'neutral', text: t('raivo.fate3') },
    { when: [F.paastetud], tone: 'good', text: t('raivo.fate4') },
  ],
};

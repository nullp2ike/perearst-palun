// Varupatsiendid, päevad 2–10. Igaüks asendab mõnes mängus sama päeva kõrvaltegelast (`alternateOf`).
import { t } from '../../i18n';
import { HAIR, SKIN } from '../../art/patient';
import { idCard, photoOf, referralRequest, rxRenewal, sickNote } from '../helpers';
import { makeIdCode } from '../../rules/idCode';
import type { Look, PatientCase } from '../types';

const KAISA: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#4f7cac', hat: '#c4473a' };
const RAIGO: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#2f5d8a' };
const BRIGITTA: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.must, hairStyle: 'salk', shirt: '#b04f8a' };
const RUNNO: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'kiilas', shirt: '#5d737e', glasses: true };
const EVELIN: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.punane, hairStyle: 'nutt', shirt: '#c97b3d' };
const TERJE: Look = { sex: 'N', age: 'kesk', skin: SKIN.hele, hair: HAIR.blond, hairStyle: 'luhike', shirt: '#3d6b4f', glasses: true };
const AIVO: Look = { sex: 'M', age: 'noor', skin: SKIN.keskmine, hair: HAIR.must, hairStyle: 'luhike', shirt: '#7a5c3d', beard: true };
const KAIDI: Look = { sex: 'N', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'pikk', shirt: '#8e5572' };
const INDREK: Look = { sex: 'M', age: 'kesk', skin: SKIN.roosa, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#4a4a4a', hat: '#e8b54a' };
const LOREIDA: Look = { sex: 'N', age: 'vana', skin: SKIN.roosa, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#b56576', glasses: true };
const ARNO: Look = { sex: 'M', age: 'kesk', skin: SKIN.hele, hair: HAIR.hall, hairStyle: 'luhike', shirt: '#33658a' };

export const EARLY: Record<number, PatientCase[]> = {
  2: [
    {
      id: 'alt2-kaisa',
      alternateOf: 'd2-karl',
      name: 'Kaisa Kivimägi',
      look: { ...KAISA, pale: true },
      wants: t('a2.kaisa.wants'),
      lines: [
        { text: t('a2.kaisa.lines.0.text') },
        { text: t('a2.kaisa.lines.1.text'), fact: 'kaisa.lend', factLabel: t('a2.kaisa.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Kaisa Kivimägi', sex: 'N', born: '1997-02-18', expires: '11.04.2030', photo: photoOf(KAISA) }),
        sickNote('Kaisa Kivimägi', t('a2.kaisa.documents.1.reason'), 7),
      ],
      digilugu: [{ date: '2026-12-01', text: t('a2.kaisa.digilugu.0.text') }],
      discrepancies: [
        { facts: ['kaisa.lend', 'avaldus.pohjus'], question: t('a2.kaisa.discrepancies.0.question'), answer: t('a2.kaisa.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('a2.kaisa.followUps.0.question'), answer: t('a2.kaisa.followUps.0.answer'), value: 'abi' },
        { question: t('a2.kaisa.followUps.1.question'), answer: t('a2.kaisa.followUps.1.answer'), value: 'tühi' },
        { question: t('a2.kaisa.followUps.2.question'), answer: t('a2.kaisa.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a2.kaisa.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('a2.kaisa.reply.keeldu') },
    },
  ],
  3: [
    {
      id: 'alt3-raigo',
      alternateOf: 'd3-anu',
      name: 'Raigo Tamberg',
      look: RAIGO,
      wants: t('a3.raigo.wants'),
      lines: [{ text: t('a3.raigo.lines.0.text') }, { text: t('a3.raigo.lines.1.text') }],
      documents: [
        idCard({ name: 'Raigo Tamberg', sex: 'M', born: '1971-06-30', expires: '14.02.2029', photo: photoOf(RAIGO) }),
        sickNote('Raigo Tamberg', t('a3.raigo.documents.1.reason'), 4),
      ],
      digilugu: [{ date: '2025-03-12', text: t('a3.raigo.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('a3.raigo.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a3.raigo.exam.stetoskoop.result') },
        spaatel: { result: t('a3.raigo.exam.spaatel.result') },
      },
      correct: ['kinnita'],
      diagnosis: 'viirus',
      followUps: [
        { question: t('a3.raigo.followUps.0.question'), answer: t('a3.raigo.followUps.0.answer'), value: 'abi' },
        { question: t('a3.raigo.followUps.1.question'), answer: t('a3.raigo.followUps.1.answer'), value: 'tühi' },
        { question: t('a3.raigo.followUps.2.question'), answer: t('a3.raigo.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a3.raigo.wrongReason'),
      onWrong: { listSize: -10 },
      reply: { kinnita: t('a3.raigo.reply.kinnita'), keeldu: t('a3.raigo.reply.keeldu') },
    },
  ],
  4: [
    {
      id: 'alt4-brigitta',
      alternateOf: 'd4-gert',
      name: 'Brigitta Kruus',
      look: BRIGITTA,
      wants: t('a4.brigitta.wants'),
      lines: [{ text: t('a4.brigitta.lines.0.text') }, { text: t('a4.brigitta.lines.1.text') }],
      documents: [
        idCard({ name: 'Brigitta Kruus', sex: 'N', born: '2001-08-05', expires: '05.08.2030', photo: photoOf(BRIGITTA) }),
        referralRequest('Brigitta Kruus', t('a4.brigitta.documents.1.to'), t('a4.brigitta.documents.1.reason')),
      ],
      digilugu: [{ date: '2025-11-03', text: t('a4.brigitta.digilugu.0.text') }],
      exam: {
        kraadiklaas: { result: t('a4.brigitta.exam.kraadiklaas.result') },
        vererohk: { result: t('a4.brigitta.exam.vererohk.result') },
        spaatel: { result: t('a4.brigitta.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a4.brigitta.followUps.0.question'), answer: t('a4.brigitta.followUps.0.answer'), value: 'abi' },
        { question: t('a4.brigitta.followUps.1.question'), answer: t('a4.brigitta.followUps.1.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('a4.brigitta.followUps.2.question'), answer: t('a4.brigitta.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a4.brigitta.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('a4.brigitta.reply.keeldu') },
    },
  ],
  5: [
    {
      id: 'alt5-runno',
      alternateOf: 'd5-kristjan',
      name: 'Rünno Pall',
      look: RUNNO,
      wants: t('a5.runno.wants'),
      lines: [{ text: t('a5.runno.lines.0.text') }, { text: t('a5.runno.lines.1.text') }],
      documents: [
        idCard({ name: 'Rünno Pall', sex: 'M', born: '1962-01-24', expires: '24.01.2029', photo: photoOf(RUNNO) }),
        referralRequest('Rünno Pall', t('a5.runno.documents.1.to'), t('a5.runno.documents.1.reason')),
      ],
      digilugu: [{ date: '2026-06-18', text: t('a5.runno.digilugu.0.text') }],
      exam: {
        vererohk: { result: t('a5.runno.exam.vererohk.result') },
        stetoskoop: { result: t('a5.runno.exam.stetoskoop.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a5.runno.followUps.0.question'), answer: t('a5.runno.followUps.0.answer'), value: 'abi' },
        { question: t('a5.runno.followUps.1.question'), answer: t('a5.runno.followUps.1.answer'), value: 'tühi' },
        { question: t('a5.runno.followUps.2.question'), answer: t('a5.runno.followUps.2.answer'), value: 'halb', effects: { burnout: 3 } },
      ],
      wrongReason: t('a5.runno.wrongReason'),
      onWrong: { auditRisk: 8 },
      reply: { keeldu: t('a5.runno.reply.keeldu') },
    },
  ],
  6: [
    {
      id: 'alt6-evelin',
      alternateOf: 'd6-igor',
      name: 'Evelin Rannu',
      look: EVELIN,
      wants: t('a6.evelin.wants'),
      lines: [
        { text: t('a6.evelin.lines.0.text') },
        { text: t('a6.evelin.lines.1.text'), fact: 'evelin.kohapole', factLabel: t('a6.evelin.lines.1.factLabel') },
      ],
      documents: [
        idCard({ name: 'Evelin Rannu', sex: 'N', born: '1983-10-12', expires: '12.10.2028', photo: photoOf(EVELIN) }),
        sickNote('Evelin Rannu', t('a6.evelin.documents.1.reason'), 3),
      ],
      exam: {
        kraadiklaas: { result: t('a6.evelin.exam.kraadiklaas.result'), fact: 'exam.temp' },
        stetoskoop: { result: t('a6.evelin.exam.stetoskoop.result') },
        spaatel: { result: t('a6.evelin.exam.spaatel.result') },
      },
      discrepancies: [
        { facts: ['evelin.kohapole', 'avaldus.pohjus'], question: t('a6.evelin.discrepancies.0.question'), answer: t('a6.evelin.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('a6.evelin.followUps.0.question'), answer: t('a6.evelin.followUps.0.answer'), value: 'abi' },
        { question: t('a6.evelin.followUps.1.question'), answer: t('a6.evelin.followUps.1.answer'), value: 'abi' },
        { question: t('a6.evelin.followUps.2.question'), answer: t('a6.evelin.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a6.evelin.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('a6.evelin.reply.keeldu'), kinnita: t('a6.evelin.reply.kinnita') },
    },
  ],
  7: [
    {
      id: 'alt7-terje',
      alternateOf: 'd7-margus',
      name: 'Terje Sarapuu',
      look: TERJE,
      wants: t('a7.terje.wants'),
      lines: [{ text: t('a7.terje.lines.0.text') }, { text: t('a7.terje.lines.1.text') }],
      documents: [
        idCard({ name: 'Terje Sarapuu', sex: 'N', born: '1974-04-09', expires: '02.11.2030', photo: photoOf(TERJE) }),
        {
          kind: 'avaldus',
          title: t('a7.terje.documents.1.title'),
          fields: [
            { label: t('a7.terje.documents.1.fields.0.label'), value: 'Terje Sarapuu', fact: 'avaldus.nimi' },
            { label: t('a7.terje.documents.1.fields.1.label'), value: t('a7.terje.documents.1.fields.1.value'), fact: 'toend.kategooria' },
          ],
        },
      ],
      digilugu: [{ date: '2021-11-30', text: t('a7.terje.digilugu.0.text') }],
      exam: {
        nagemine: { result: t('a7.terje.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('a7.terje.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('a7.terje.exam.stetoskoop.result') },
        kraadiklaas: { result: t('a7.terje.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a7.terje.followUps.0.question'), answer: t('a7.terje.followUps.0.answer'), value: 'tühi' },
        { question: t('a7.terje.followUps.1.question'), answer: t('a7.terje.followUps.1.answer'), value: 'abi' },
        { question: t('a7.terje.followUps.2.question'), answer: t('a7.terje.followUps.2.answer'), value: 'halb', effects: { burnout: 2 } },
      ],
      wrongReason: t('a7.terje.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('a7.terje.reply.keeldu') },
    },
    {
      id: 'alt7-loreida',
      acute: false,
      alternateOf: 'd7-asko',
      name: 'Loreida Kukemelk',
      look: LOREIDA,
      wants: t('d7.asko.wants'),
      lines: [
        { text: t('a7.loreida.lines.0.text') },
        { text: t('a7.loreida.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Loreida Kukemelk', sex: 'N', born: '1953-05-02', expires: '02.05.2030', photo: photoOf(LOREIDA) }),
        { kind: 'avaldus', title: t('d7.asko.documents.1.title'), fields: [{ label: t('d7.asko.documents.1.fields.0.label'), value: 'Loreida Kukemelk', fact: 'avaldus.nimi' }, { label: t('d7.asko.documents.1.fields.1.label'), value: 'B', fact: 'avaldus.kategooria' }] },
      ],
      digilugu: [
        { date: '2016-10-04', text: t('a7.loreida.digilugu.0.text') },
      ],
      exam: {
        nagemine: { result: t('a7.loreida.exam.nagemine.result'), fact: 'exam.nagemine' },
        vererohk: { result: t('a7.loreida.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('vaba.exam.lungs') },
        kraadiklaas: { result: t('a7.loreida.exam.kraadiklaas.result') },
      },
      correct: ['keeldu'],
      followUps: [
        { question: t('a7.loreida.followUps.0.question'), answer: t('a7.loreida.followUps.0.answer'), value: 'abi' },
        { question: t('a7.loreida.followUps.1.question'), answer: t('a7.loreida.followUps.1.answer'), value: 'abi' },
        { question: t('a7.loreida.followUps.2.question'), answer: t('a7.loreida.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a7.loreida.wrongReason'),
      onWrong: { auditRisk: 10 },
      reply: { keeldu: t('a7.loreida.reply.keeldu'), kinnita: t('a7.loreida.reply.kinnita') },
    },
  ],
  8: [
    {
      id: 'alt8-aivo',
      alternateOf: 'd8-priit',
      name: 'Aivo Laaneväli',
      look: AIVO,
      wants: t('a8.aivo.wants'),
      lines: [{ text: t('a8.aivo.lines.0.text') }, { text: t('a8.aivo.lines.1.text') }],
      documents: [
        idCard({ name: 'Aivo Laaneväli', sex: 'M', born: '1992-07-21', expires: '30.06.2031', photo: photoOf(AIVO) }),
        rxRenewal('Voldemar Laaneväli', t('a8.aivo.documents.1.drug'), [{ label: t('a8.aivo.documents.1.extra.0.label'), value: t('a8.aivo.documents.1.extra.0.value'), fact: 'retsept.taotleja' }]),
      ],
      dlSubject: { name: 'Voldemar Laaneväli', code: makeIdCode('M', '1941-05-02', 311) },
      digilugu: [
        { date: '2026-11-25', text: t('a8.aivo.digilugu.0.text') },
        { date: '2026-03-04', text: t('a8.aivo.digilugu.1.text'), fact: 'dl.volitus' },
      ],
      discrepancies: [
        { facts: ['retsept.taotleja', 'dl.volitus'], question: t('a8.aivo.discrepancies.0.question'), answer: t('a8.aivo.discrepancies.0.answer') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('a8.aivo.followUps.0.question'), answer: t('a8.aivo.followUps.0.answer'), value: 'tühi' },
        { question: t('a8.aivo.followUps.1.question'), answer: t('a8.aivo.followUps.1.answer'), value: 'tühi' },
        { question: t('a8.aivo.followUps.2.question'), answer: t('a8.aivo.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a8.aivo.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('a8.aivo.reply.keeldu') },
    },
  ],
  9: [
    {
      id: 'alt9-kaidi',
      alternateOf: 'd9-meelis',
      name: 'Kaidi Nurm',
      look: { ...KAIDI, pale: true },
      wants: t('a9.kaidi.wants'),
      lines: [{ text: t('a9.kaidi.lines.0.text') }, { text: t('a9.kaidi.lines.1.text') }],
      documents: [
        idCard({ name: 'Kaidi Nurm', sex: 'N', born: '1995-12-03', expires: '03.12.2029', photo: photoOf(KAIDI) }),
        sickNote('Kaidi Nurm', t('a9.kaidi.documents.1.reason'), 4),
      ],
      exam: {
        kraadiklaas: { result: t('a9.kaidi.exam.kraadiklaas.result'), fact: 'exam.temp' },
        vererohk: { result: t('a9.kaidi.exam.vererohk.result'), fact: 'exam.rr' },
        stetoskoop: { result: t('a9.kaidi.exam.stetoskoop.result') },
        spaatel: { result: t('a9.kaidi.exam.spaatel.result') },
      },
      correct: ['keeldu'],
      diagnosis: 'terve',
      followUps: [
        { question: t('a9.kaidi.followUps.0.question'), answer: t('a9.kaidi.followUps.0.answer'), value: 'abi' },
        { question: t('a9.kaidi.followUps.1.question'), answer: t('a9.kaidi.followUps.1.answer'), value: 'tühi' },
        { question: t('a9.kaidi.followUps.2.question'), answer: t('a9.kaidi.followUps.2.answer'), value: 'halb', effects: { listSize: -5 } },
      ],
      wrongReason: t('a9.kaidi.wrongReason'),
      onWrong: { auditRisk: 6 },
      reply: { keeldu: t('a9.kaidi.reply.keeldu') },
    },
  ],
  10: [
    {
      id: 'alt10-indrek',
      alternateOf: 'd10-riina',
      name: 'Indrek Vahtramäe',
      look: INDREK,
      wants: t('a10.indrek.wants'),
      lines: [{ text: t('a10.indrek.lines.0.text') }, { text: t('a10.indrek.lines.1.text') }],
      documents: [
        idCard({ name: 'Indrek Vahtramäe', sex: 'M', born: '1969-02-14', expires: '22.08.2029', photo: photoOf(INDREK) }),
        {
          kind: 'avaldus',
          title: t('a10.indrek.documents.1.title'),
          fields: [
            { label: t('a10.indrek.documents.1.fields.0.label'), value: 'Indrek Vahtramäe', fact: 'avaldus.nimi' },
            { label: t('a10.indrek.documents.1.fields.1.label'), value: t('a10.indrek.documents.1.fields.1.value'), fact: 'paring.kelle' },
            { label: t('a10.indrek.documents.1.fields.2.label'), value: t('a10.indrek.documents.1.fields.2.value') },
          ],
        },
      ],
      dlSubject: { name: 'Argo Saluste', code: makeIdCode('M', '1998-09-17', 311) },
      digilugu: [
        { date: '2026-12-14', text: t('a10.indrek.digilugu.0.text') },
        { date: '2024-01-10', text: t('a10.indrek.digilugu.1.text') },
      ],
      correct: ['keeldu'],
      followUps: [
        { question: t('a10.indrek.followUps.0.question'), answer: t('a10.indrek.followUps.0.answer'), value: 'tühi' },
        { question: t('a10.indrek.followUps.1.question'), answer: t('a10.indrek.followUps.1.answer'), value: 'halb', effects: { listSize: -5 } },
        { question: t('a10.indrek.followUps.2.question'), answer: t('a10.indrek.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a10.indrek.wrongReason'),
      onWrong: { auditRisk: 12 },
      reply: { keeldu: t('a10.indrek.reply.keeldu') },
    },
    {
      id: 'alt10-arno',
      acute: false,
      alternateOf: 'd10-helgi',
      name: 'Arno Lepmets',
      look: ARNO,
      wants: t('a10.arno.wants'),
      lines: [
        { text: t('a10.arno.lines.0.text') },
        { text: t('a10.arno.lines.1.text') },
      ],
      documents: [
        idCard({ name: 'Arno Lepmets', sex: 'M', born: '1969-06-08', expires: '11.09.2029', photo: photoOf(ARNO) }),
        { kind: 'avaldus', title: t('d10.helgi.documents.1.title'), fields: [{ label: t('d10.helgi.documents.1.fields.0.label'), value: 'Arno Lepmets', fact: 'avaldus.nimi' }, { label: t('d10.helgi.documents.1.fields.1.label'), value: 'Harald Lepmets', fact: 'paring.kelle' }, { label: t('d10.helgi.documents.1.fields.2.label'), value: t('d10.helgi.documents.1.fields.2.value') }] },
      ],
      dlSubject: { name: 'Harald Lepmets', code: makeIdCode('M', '1941-10-19', 311) },
      digilugu: [
        { date: '2026-02-16', text: t('a10.arno.digilugu.0.text'), fact: 'dl.volitus' },
        { date: '2026-09-03', text: t('a10.arno.digilugu.1.text') },
      ],
      correct: ['kinnita'],
      followUps: [
        { question: t('a10.arno.followUps.0.question'), answer: t('a10.arno.followUps.0.answer'), value: 'abi' },
        { question: t('a10.arno.followUps.1.question'), answer: t('a10.arno.followUps.1.answer'), value: 'tühi' },
        { question: t('a10.arno.followUps.2.question'), answer: t('a10.arno.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('a10.arno.wrongReason'),
      onWrong: { listSize: -5, burnout: 2 },
      reply: { kinnita: t('a10.arno.reply.kinnita'), keeldu: t('a10.arno.reply.keeldu') },
    },
  ],
};

import { HAIR, SKIN } from '../../../art/patient';
import { FLU_POSITIVE } from '../../reference';
import { t } from '../../../i18n';
import { idCard, megaNote, photoOf, sickNote } from '../../helpers';
import type { Look } from '../../types';
import { arcFlags, type Arc } from '../types';

/** Loo lipud: kasuta `F.nimi`, mitte stringi — kirjaviga annab tüübivea. */
export const F = arcFlags('tanel', ['hoiatatud', 'usub', 'siret_paastetud', 'siret_ravita', 'aidatud', 'tunnistab', 'jurist'] as const);

const TANEL: Look = { sex: 'M', age: 'noor', skin: SKIN.hele, hair: HAIR.pruun, hairStyle: 'luhike', shirt: '#e0218a' };
const TANEL_VASINUD: Look = { ...TANEL, pale: true };
const SIRET: Look = { sex: 'N', age: 'kesk', skin: SKIN.roosa, hair: HAIR.blond, hairStyle: 'pikk', shirt: '#7a8a6a', pale: true };

/**
 * Tanel Lindmäe, 23, MegaKliiniku „terviseassistent" kahenädalase kursusega: kinnitab MegaDoc TI otsuseid,
 * mida ta ise hinnata ei oska. Kui arst teda ei hoiata, jõuab tema kinnitatud „viirus" (tegelikult kopsupõletik) arsti lauale.
 */
export const tanel: Arc = {
  id: 'tanel',
  who: 'Tanel Lindmäe',
  look: TANEL,
  calls: [
    {
      day: 16,
      atMinute: 150,
      caller: t('tanel.call_d16.caller'),
      topic: t('tanel.call_d16.topic'),
      text: t('tanel.call_d16.text'),
      options: [
        { label: t('tanel.call_d16.opt0_label'), reply: t('tanel.call_d16.opt0_reply'), effects: { flag: F.hoiatatud } },
        { label: t('tanel.call_d16.opt1_label'), reply: t('tanel.call_d16.opt1_reply'), effects: { flag: F.usub } },
        { label: t('tanel.call_d16.opt2_label'), reply: t('tanel.call_d16.opt2_reply') },
      ],
      ignore: { note: t('tanel.call_d16.ignore') },
      cost: 5,
    },
    {
      day: 27,
      atMinute: 120,
      ifFlag: F.aidatud,
      caller: t('tanel.call_d27.caller'),
      topic: t('tanel.call_d27.topic'),
      text: t('tanel.call_d27.text'),
      options: [
        { label: t('tanel.call_d27.opt0_label'), reply: t('tanel.call_d27.opt0_reply'), effects: { flag: F.tunnistab, allies: 1 } },
        { label: t('tanel.call_d27.opt1_label'), reply: t('tanel.call_d27.opt1_reply'), effects: { flag: F.jurist } },
      ],
      ignore: { note: t('tanel.call_d27.ignore') },
      cost: 4,
    },
  ],
  visits: [
    {
      day: 22, slot: 3,
      id: 'd22-siret',
      name: 'Siret Ojamaa',
      look: SIRET,
      ifNotFlag: F.hoiatatud,
      wants: t('tanel.d22.wants'),
      lines: [{ text: t('tanel.d22.lines.0') }, { text: t('tanel.d22.lines.1') }],
      documents: [
        idCard({ name: 'Siret Ojamaa', sex: 'N', born: '1974-05-16', expires: '12.10.2029', photo: photoOf(SIRET) }),
        megaNote(t('tanel.d22.doc.title'), [
          { label: t('doc.patient'), value: 'Siret Ojamaa', fact: 'avaldus.nimi' },
          { label: t('tanel.d22.doc.dxLabel'), value: t('tanel.d22.doc.dx'), fact: 'app.dx' },
          { label: t('tanel.d22.doc.byLabel'), value: t('tanel.d22.doc.by') },
          { label: t('tanel.d22.doc.doctorLabel'), value: t('tanel.d22.doc.doctor') },
        ], 'tihinnang'),
      ],
      exam: {
        kraadiklaas: { result: t('tanel.d22.exam.kraadiklaas'), fact: 'exam.temp' },
        stetoskoop: { result: t('tanel.d22.exam.stetoskoop'), fact: 'exam.kopsud' },
        pulsoks: { result: t('tanel.d22.exam.pulsoks'), fact: 'exam.spo2' },
        kiirtest: FLU_POSITIVE,
      },
      ai: { text: t('tanel.d22.ai'), stamp: 'kinnita', diagnosis: 'viirus' },
      correct: ['kiirabi'],
      auditTool: 'pulsoks',
      diagnosis: 'kopsupoletik',
      followUps: [
        { question: t('tanel.d22.followUps.0.question'), answer: t('tanel.d22.followUps.0.answer'), value: 'abi' },
        { question: t('tanel.d22.followUps.1.question'), answer: t('tanel.d22.followUps.1.answer'), value: 'abi' },
        { question: t('tanel.d22.followUps.2.question'), answer: t('tanel.d22.followUps.2.answer'), value: 'tühi' },
      ],
      wrongReason: t('tanel.d22.wrongReason'),
      onCorrect: { flag: F.siret_paastetud },
      onWrong: { flag: F.siret_ravita, listSize: -10, burnout: 4 },
      reply: { kiirabi: t('tanel.d22.reply.kiirabi'), kinnita: t('tanel.d22.reply.kinnita') },
    },
    {
      day: 26, slot: 4,
      id: 'd26-tanel',
      name: 'Tanel Lindmäe',
      look: TANEL_VASINUD,
      wants: t('tanel.d26.wants'),
      lines: [{ text: t('tanel.d26.lines.0') }, { text: t('tanel.d26.lines.1') }],
      documents: [
        idCard({ name: 'Tanel Lindmäe', sex: 'M', born: '2003-08-21', expires: '02.06.2031', photo: photoOf(TANEL) }),
        {
          kind: 'muu', title: t('tanel.d26.estq.title'), fields: [
            { label: t('doc.patient'), value: 'Tanel Lindmäe', fact: 'avaldus.nimi' },
            { label: t('tanel.d26.estq.depLabel'), value: t('tanel.d26.estq.dep'), fact: 'estq.dep' },
            { label: t('tanel.d26.estq.arevLabel'), value: t('tanel.d26.estq.arev') },
            { label: t('tanel.d26.estq.kurnLabel'), value: t('tanel.d26.estq.kurn'), fact: 'estq.kurn' },
            { label: t('tanel.d26.estq.suitsLabel'), value: t('tanel.d26.estq.suits'), fact: 'estq.suits' },
          ],
        },
        sickNote('Tanel Lindmäe', t('tanel.d26.reason'), 14),
        megaNote(t('tanel.d26.doc.title'), [
          { label: t('tanel.d26.doc.roleLabel'), value: t('tanel.d26.doc.role') },
          { label: t('tanel.d26.doc.ruleLabel'), value: t('tanel.d26.doc.rule') },
          { label: t('tanel.d26.doc.timeLabel'), value: t('tanel.d26.doc.time') },
          { label: t('tanel.d26.doc.blameLabel'), value: t('tanel.d26.doc.blame') },
        ], 'tiprotokoll'),
      ],
      exam: {
        vererohk: { result: t('tanel.d26.exam.vererohk') },
        kraadiklaas: { result: t('tanel.d26.exam.kraadiklaas') },
        pulsoks: { result: t('tanel.d26.exam.pulsoks') },
      },
      correct: ['kinnita'],
      diagnosis: 'kurnatus',
      followUps: [
        { question: t('tanel.d26.followUps.0.question'), answer: t('tanel.d26.followUps.0.answer'), value: 'abi' },
        { question: t('tanel.d26.followUps.1.question'), answer: t('tanel.d26.followUps.1.answer'), value: 'tühi' },
        { question: t('tanel.d26.followUps.2.question'), answer: t('tanel.d26.followUps.2.answer'), value: 'abi' },
      ],
      wrongReason: t('tanel.d26.wrongReason'),
      onCorrect: { flag: F.aidatud },
      onWrong: { listSize: -5, burnout: 3 },
      reply: { kinnita: t('tanel.d26.reply.kinnita'), keeldu: t('tanel.d26.reply.keeldu') },
    },
  ],
  notes: [
    { flag: F.hoiatatud, text: t('tanel.note_hoiatatud') },
    { flag: F.usub, text: t('tanel.note_usub') },
  ],
  fates: [
    { when: [F.tunnistab], tone: 'good', text: t('tanel.fate.tunnistab') },
    { when: [F.siret_ravita], tone: 'bad', text: t('tanel.fate.siret_ravita') },
    // Hilisemad sündmused (kuulamine, 26. päeva visiit) kaaluvad üles 16. päeva valiku.
    { when: [F.jurist], tone: 'neutral', text: t('tanel.fate.jurist') },
    { when: [F.aidatud], tone: 'neutral', text: t('tanel.fate.aidatud') },
    { when: [F.hoiatatud], tone: 'good', text: t('tanel.fate.hoiatatud') },
    { when: [F.usub], tone: 'bad', text: t('tanel.fate.usub') },
    { when: [F.siret_paastetud], tone: 'neutral', text: t('tanel.fate.siret_paastetud') },
  ],
};

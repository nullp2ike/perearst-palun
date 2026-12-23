import { t } from '../i18n';
import type { Diagnosis, Stamp, Tool } from './types';

export const STAMP_LABEL: Record<Stamp, string> = {
  kinnita: t('ref.stamp.kinnita'),
  keeldu: t('ref.stamp.keeldu'),
  saatekiri: t('ref.stamp.saatekiri'),
  kiirabi: t('ref.stamp.kiirabi'),
  ekonsult: t('ref.stamp.ekonsult'),
  vastuvott: t('ref.stamp.vastuvott'),
};

export const STAMP_MARK: Record<Stamp, string> = {
  kinnita: t('ref.stampMark.kinnita'),
  keeldu: t('ref.stampMark.keeldu'),
  saatekiri: t('ref.stampMark.saatekiri'),
  kiirabi: t('ref.stampMark.kiirabi'),
  ekonsult: t('ref.stampMark.ekonsult'),
  vastuvott: t('ref.stampMark.vastuvott'),
};

export const TOOL_LABEL: Record<Tool, { icon: string; name: string }> = {
  kraadiklaas: { icon: '🌡️', name: t('ref.tool.kraadiklaas.name') },
  stetoskoop: { icon: '🩺', name: t('ref.tool.stetoskoop.name') },
  vererohk: { icon: '⏱️', name: t('ref.tool.vererohk.name') },
  spaatel: { icon: '🥄', name: t('ref.tool.spaatel.name') },
  nagemine: { icon: '👁️', name: t('ref.tool.nagemine.name') },
  pulsoks: { icon: '☝️', name: t('ref.tool.pulsoks.name') },
  streptotest: { icon: '🧫', name: t('ref.tool.streptotest.name') },
  kiirtest: { icon: '🧪', name: t('ref.tool.kiirtest.name') },
};

/** Gripi kiirtesti tulemused (alates päevast 21). Juhtumid, kus tulemust pole märgitud, on negatiivsed. */
export const FLU_POSITIVE = { result: t('ref.flu.positive'), fact: 'exam.gripp' };
export const FLU_NEGATIVE = { result: t('ref.flu.negative'), fact: 'exam.gripp_neg' };

/** Streptokoki kiirtesti tulemused (alates päevast 16). Märkimata tulemus on samuti negatiivne. */
export const STREP_POSITIVE = { result: t('ref.strep.positive'), fact: 'exam.strept' };
export const STREP_NEGATIVE = { result: t('ref.strep.negative'), fact: 'exam.strept_neg' };

export const DIAGNOSIS_LABEL: Record<Diagnosis, string> = {
  terve: t('ref.dx.terve'),
  viirus: t('ref.dx.viirus'),
  gripp: t('ref.dx.gripp'),
  kopsupoletik: t('ref.dx.kopsupoletik'),
  infarkt: t('ref.dx.infarkt'),
  pohjus_tundmatu: t('ref.dx.pohjus_tundmatu'),
  kriis: t('ref.dx.kriis'),
  ennetus: t('ref.dx.ennetus'),
  angiin: t('ref.dx.angiin'),
  kurnatus: t('ref.dx.kurnatus'),
  arevus: t('ref.dx.arevus'),
  psyyhika: t('ref.dx.psyyhika'),
};

/** Ministeeriumi „lihtsustatud diagnostikatabel" (memo, päev 3). */
type ChartRow = { dx: Diagnosis; signs: string; action: string };
export const DIAGNOSIS_CHART: ChartRow[] = [
  { dx: 'terve', signs: t('ref.dxChart.0.signs'), action: t('ref.dxChart.0.action') },
  { dx: 'viirus', signs: t('ref.dxChart.1.signs'), action: t('ref.dxChart.1.action') },
  { dx: 'gripp', signs: t('ref.dxChart.2.signs'), action: t('ref.dxChart.2.action') },
  { dx: 'kopsupoletik', signs: t('ref.dxChart.3.signs'), action: t('ref.dxChart.3.action') },
  { dx: 'infarkt', signs: t('ref.dxChart.4.signs'), action: t('ref.dxChart.4.action') },
  { dx: 'pohjus_tundmatu', signs: t('ref.dxChart.5.signs'), action: t('ref.dxChart.5.action') },
  { dx: 'kriis', signs: t('ref.dxChart.6.signs'), action: t('ref.dxChart.6.action') },
  { dx: 'ennetus', signs: t('ref.dxChart.8.signs'), action: t('ref.dxChart.8.action') },
  { dx: 'angiin', signs: t('ref.dxChart.9.signs'), action: t('ref.dxChart.9.action') },
  { dx: 'kurnatus', signs: t('ref.dxChart.10.signs'), action: t('ref.dxChart.10.action') },
  { dx: 'arevus', signs: t('ref.dxChart.11.signs'), action: t('ref.dxChart.11.action') },
  { dx: 'psyyhika', signs: t('ref.dxChart.12.signs'), action: t('ref.dxChart.12.action') },
];

/** Read, mida hilisem reegel täiendab: sellest päevast kehtib uus tekst. */
const CHART_LATER: (ChartRow & { from: number })[] = [
  { from: 7, dx: 'pohjus_tundmatu', signs: t('ref.dxChart.later.pohjus_tundmatu.signs'), action: t('ref.dxChart.later.pohjus_tundmatu.action') },
  { from: 22, dx: 'kopsupoletik', signs: t('ref.dxChart.later.kopsupoletik.signs'), action: t('ref.dxChart.later.kopsupoletik.action') },
  { from: 25, dx: 'gripp', signs: t('ref.dxChart.later.gripp.signs'), action: t('ref.dxChart.2.action') },
];

/** Diagnostikatabel sellel päeval: ainult päeva diagnoosid ja kehtiv tekst. */
export function chartOn(day: { day: number; diagnosis?: boolean; diagnoses?: Diagnosis[] }): ChartRow[] {
  if (!day.diagnosis) return [];
  return DIAGNOSIS_CHART.filter((r) => !day.diagnoses || day.diagnoses.includes(r.dx)).map((r) => CHART_LATER.find((x) => x.dx === r.dx && x.from <= day.day) ?? r);
}

export const ID_CODE_HELP = [
  t('ref.idHelp.0'),
  t('ref.idHelp.1'),
  t('ref.idHelp.2'),
];

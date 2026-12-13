import { t } from '../i18n';
import type { Diagnosis, Stamp, Tool } from './types';

export const STAMP_LABEL: Record<Stamp, string> = {
  kinnita: t('ref.stamp.kinnita'),
  keeldu: t('ref.stamp.keeldu'),
  saatekiri: t('ref.stamp.saatekiri'),
  kiirabi: t('ref.stamp.kiirabi'),
};

export const STAMP_MARK: Record<Stamp, string> = {
  kinnita: t('ref.stampMark.kinnita'),
  keeldu: t('ref.stampMark.keeldu'),
  saatekiri: t('ref.stampMark.saatekiri'),
  kiirabi: t('ref.stampMark.kiirabi'),
};

export const TOOL_LABEL: Record<Tool, { icon: string; name: string }> = {
  kraadiklaas: { icon: '🌡️', name: t('ref.tool.kraadiklaas.name') },
  stetoskoop: { icon: '🩺', name: t('ref.tool.stetoskoop.name') },
  vererohk: { icon: '⏱️', name: t('ref.tool.vererohk.name') },
  spaatel: { icon: '🥄', name: t('ref.tool.spaatel.name') },
};

export const DIAGNOSIS_LABEL: Record<Diagnosis, string> = {
  terve: t('ref.dx.terve'),
  kulmetus: t('ref.dx.kulmetus'),
  gripp: t('ref.dx.gripp'),
  kopsupoletik: t('ref.dx.kopsupoletik'),
  infarkt: t('ref.dx.infarkt'),
  pohjus_tundmatu: t('ref.dx.pohjus_tundmatu'),
};

/** Ministeeriumi „lihtsustatud diagnostikatabel" (memo, päev 3). */
export const DIAGNOSIS_CHART: { dx: Diagnosis; signs: string; action: string }[] = [
  { dx: 'terve', signs: t('ref.dxChart.0.signs'), action: t('ref.dxChart.0.action') },
  { dx: 'kulmetus', signs: t('ref.dxChart.1.signs'), action: t('ref.dxChart.1.action') },
  { dx: 'gripp', signs: t('ref.dxChart.2.signs'), action: t('ref.dxChart.2.action') },
  { dx: 'kopsupoletik', signs: t('ref.dxChart.3.signs'), action: t('ref.dxChart.3.action') },
  { dx: 'infarkt', signs: t('ref.dxChart.4.signs'), action: t('ref.dxChart.4.action') },
  { dx: 'pohjus_tundmatu', signs: t('ref.dxChart.5.signs'), action: t('ref.dxChart.5.action') },
];

export const ID_CODE_HELP = [
  t('ref.idHelp.0'),
  t('ref.idHelp.1'),
  t('ref.idHelp.2'),
];

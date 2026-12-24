// Ilm kabineti akna taga. Igal päeval oma: kus ajaleht ilma ennustab, käib aken sellega kokku (tests/weather.test.ts),
// ülejäänud päevad sobivad patsientide jutuga (lume lükkamine, libedus, tuisk). Puhtalt vaade: mängu see ei mõjuta.
// Joonis: src/art/weather.ts. Päikese kõrgus (hämarus, öö) tuleb kuupäevast ja kellast: src/rules/sun.ts.

export interface Weather {
  sky: 'selge' | 'pilves' | 'udu';
  /** Mis sajab. */
  fall?: 'lumi' | 'tuisk' | 'lörts' | 'vihm';
  /** Tuul ajab pilvi, suitsu ja puid. */
  wind?: true;
  /** Õhuke lumi: maa paistab läbi (enne pühi ja sulaga). Muidu on lund palju. */
  thin?: true;
  /** Külm: aknanurkades jäälilled. */
  frost?: true;
  /** Sula: räästast tilgub. */
  drip?: true;
}

interface DayWeather extends Weather {
  /** Päeva jooksul ilm muutub: `at` on minut kella 8-st. */
  later?: Weather & { at: number };
}

const H = 60;
export const WEATHER: Record<number, DayWeather> = {
  1: { sky: 'pilves', fall: 'lörts', thin: true },
  2: { sky: 'pilves', thin: true },
  3: { sky: 'pilves', thin: true, later: { at: 2 * H, sky: 'pilves', fall: 'lumi', thin: true } },
  4: { sky: 'selge', frost: true },
  5: { sky: 'pilves', fall: 'lumi', later: { at: 5 * H, sky: 'pilves' } },
  6: { sky: 'udu', later: { at: 4 * H, sky: 'pilves' } },
  7: { sky: 'pilves', fall: 'lumi' },
  // Jõuludeks lund ei tule: sula ja vihm viivad vana lumegi õhukeseks.
  8: { sky: 'pilves', thin: true, drip: true, later: { at: 4 * H, sky: 'pilves', fall: 'vihm', thin: true, drip: true } },
  // Öine torm murdis liini; tuisk vaibub, kui elekter on tagasi.
  9: { sky: 'pilves', fall: 'tuisk', wind: true, later: { at: 4.5 * H, sky: 'pilves', fall: 'lumi' } },
  10: { sky: 'pilves', wind: true, later: { at: 3 * H, sky: 'pilves', fall: 'lumi' } },
  11: { sky: 'selge', frost: true },
  12: { sky: 'pilves', later: { at: 5 * H, sky: 'pilves', fall: 'lumi' } },
  13: { sky: 'pilves', wind: true },
  14: { sky: 'pilves', fall: 'tuisk', wind: true, later: { at: 3 * H, sky: 'pilves', fall: 'lumi' } },
  15: { sky: 'pilves', later: { at: 4 * H, sky: 'selge' } },
  16: { sky: 'pilves', fall: 'lumi' },
  17: { sky: 'udu', frost: true },
  18: { sky: 'pilves', fall: 'lumi' },
  19: { sky: 'pilves' },
  20: { sky: 'pilves', later: { at: 4 * H, sky: 'pilves', wind: true } },
  21: { sky: 'udu' },
  22: { sky: 'pilves', later: { at: 3 * H, sky: 'pilves', fall: 'lumi' } },
  23: { sky: 'pilves', fall: 'vihm', thin: true, drip: true },
  24: { sky: 'pilves', fall: 'lörts', thin: true, later: { at: 4 * H, sky: 'pilves', fall: 'lumi' } },
  25: { sky: 'pilves', later: { at: 5 * H, sky: 'selge' } },
  26: { sky: 'pilves', fall: 'lumi' },
  27: { sky: 'selge', frost: true },
  28: { sky: 'pilves', fall: 'lumi' },
  29: { sky: 'pilves', later: { at: 5 * H, sky: 'selge', frost: true } },
  30: { sky: 'selge', wind: true, frost: true },
};

/** Ilm antud päeval ja minutil (kella 8-st). Sama ilm on alati sama objekt. */
export function weatherAt(day: number, minute: number): Weather {
  const w = WEATHER[day] ?? WEATHER[2];
  return w.later && minute >= w.later.at ? w.later : w;
}

// Päikese asukoht Lõuna-Eesti taevas talveajal: selle järgi läheb kabineti akna taga valgeks ja pimedaks.
const LAT = 58.1;
const LON = 26.5;
const rad = (d: number) => (d * Math.PI) / 180;

/** `minute` on minutid kella 8-st, `elevation` kraadides silmapiirist, `hour` tunninurk (0 = lõuna, miinus = hommik). */
export function sunAt(date: string, minute: number): { elevation: number; hour: number } {
  const n = Math.round((Date.parse(date) - Date.parse(`${date.slice(0, 4)}-01-01`)) / 86_400_000) + 1;
  const b = rad((360 / 365) * (n - 81));
  const equation = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  // Talveaeg on 30° idapikkuse päikeseaeg.
  const solar = 8 * 60 + minute + 4 * (LON - 30) + equation;
  const hour = (solar / 60 - 12) * 15;
  const tilt = rad(-23.44 * Math.cos(rad((360 / 365) * (n + 10))));
  const sin = Math.sin(rad(LAT)) * Math.sin(tilt) + Math.cos(rad(LAT)) * Math.cos(tilt) * Math.cos(rad(hour));
  return { elevation: (Math.asin(sin) * 180) / Math.PI, hour };
}

const clamp = (x: number) => Math.max(0, Math.min(1, x));

/** `night`: 0 päev … 1 öö; `glow`: koidu- või ehapuna tugevus. */
export function lightAt(date: string, minute: number): { night: number; glow: number; elevation: number; hour: number } {
  const { elevation, hour } = sunAt(date, minute);
  return { elevation, hour, night: clamp((1 - elevation) / 10), glow: clamp(1 - Math.abs(elevation + 1) / 6) };
}

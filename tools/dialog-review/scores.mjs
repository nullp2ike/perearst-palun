// How sure Claude is of each dialog read as a whole (scores.json).
// { dialog id: [Estonian, English, print of the scored texts, why it is low, keys of the doubtful lines] }
import { existsSync, readFileSync } from 'node:fs';
import { print } from '../text-review/scores.mjs';

const file = new URL('./scores.json', import.meta.url);
const scores = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
/** Every text of a dialog as one print: numbers are indexes into the texts, except the day and the age. */
export function printOf(dialog, texts) {
  const at = new Set();
  const walk = (v, k) => { if (typeof v === 'number' && k !== 'day' && k !== 'age') at.add(v); else if (v && typeof v === 'object') for (const [key, x] of Object.entries(v)) if (key !== 'look' && key !== 'sure') walk(x, key); };
  walk(dialog);
  return print([...at].map((n) => texts[n].et).join('\n'), [...at].map((n) => texts[n].en).join('\n'));
}
/** Undefined when the dialog is new or has changed since it was scored. */
export function sureOf(dialog, texts) {
  const s = scores[dialog.id];
  return s?.[2] === printOf(dialog, texts) ? { c: [s[0], s[1]], ...(s[3] ? { w: s[3] } : {}), ...(s[4]?.length ? { k: s[4] } : {}) } : undefined;
}

// How sure Claude is of each text (scores.json), shared by the text review and the dialog review.
// { key: [Estonian, English, print of the scored texts, why the Estonian is low, why the English is low] }
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const scores = JSON.parse(readFileSync(new URL('./scores.json', import.meta.url), 'utf8'));
export const print = (et, en) => createHash('sha1').update(`${et}\n${en}`).digest('base64url').slice(0, 8);
/** `c`: scores of both languages, `w`: reasons. Empty when the text is new or has changed since it was scored. */
export function scoreOf(key, et, en) {
  const s = scores[key];
  if (s?.[2] !== print(et, en)) return {};
  return { c: [s[0], s[1]], ...(s[3] || s[4] ? { w: [s[3] ?? '', s[4] ?? ''] } : {}) };
}

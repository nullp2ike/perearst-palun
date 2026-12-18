import { it } from 'vitest';
import { DAYS } from '../src/content/days';
import { et } from '../src/i18n/et';
it('k', () => {
  const rev = new Map(Object.entries(et).filter(([k]) => /^d\d+\.rules\./.test(k)).map(([k, v]) => [v as string, k]));
  const seen = new Set<string>();
  for (const d of DAYS) for (const r of d.rules) { const k = rev.get(r) ?? 'NOKEY'; if (!seen.has(r)) { seen.add(r); console.log(`RK ${d.day} ${k} :: ${r.slice(0, 110)}`); } }
  console.log('RK removed?', DAYS.slice(1).some((d, i) => DAYS[i].rules.some((r) => !d.rules.includes(r))));
});

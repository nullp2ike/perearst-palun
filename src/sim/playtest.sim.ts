// `npm run sim`: prindib iga valmis mängija läbimängu ja lõppude jaotuse.
import { alliesOf } from '../rules/allies';
import { it } from 'vitest';
import { endingSpread, simulate, simulateHearing, sometimesRight, STRATEGIES } from './simulate';

it('playtest', () => {
  for (const st of STRATEGIES) {
    const r = simulate(st);
    console.log(`\n### ${st.name} → ${r.ending}`);
    for (const a of r.audits) console.log(`audit: ${a.outcomes.map((o) => `${o.finding.kind}=${o.outcome}`).join(', ')} · fines ${a.fines} € · points ${a.points}/${a.limit}${a.revoked ? ' → REVOKED' : ''}`);
    console.table(r.days.map(({ correct: _c, ...d }) => d));
    const tones = r.fates.reduce<Record<string, number>>((acc, f) => ({ ...acc, [f.tone]: (acc[f.tone] ?? 0) + 1 }), {});
    console.log('fates:', JSON.stringify(tones));
  }
  console.log('\n### Riigikogu vote on top of the final state (gated to day 30 in the game)');
  console.table(
    STRATEGIES.map((st) => {
      const r = simulate(st);
      const [best, silent] = [simulateHearing(r.hearingState, 'best'), simulateHearing(r.hearingState, 'silent')];
      return { player: st.name, evidence: r.state.evidence, allies: alliesOf(r.state).length, claims: best.hearing.outcomes.length, 'best: keep votes': best.vote.against, 'best →': best.ending, 'silent: keep votes': silent.vote.against };
    }),
  );
  console.log('\n### Endings over 300 runs');
  for (const acc of [0.9, 0.8, 0.7, 0.6, 0.5]) console.log(`${acc * 100}% right:`, JSON.stringify(endingSpread(sometimesRight(acc), 300)));
  for (const acc of [0.8, 0.7]) console.log(`${acc * 100}% right, never reads messages:`, JSON.stringify(endingSpread({ ...sometimesRight(acc), inbox: 'ignore' }, 300)));
  for (const ai of ['expert', 'follow'] as const) for (const acc of [0.8, 0.7]) console.log(`${acc * 100}% right, AI ${ai}:`, JSON.stringify(endingSpread({ ...sometimesRight(acc), ai }, 300)));
}, 120_000);

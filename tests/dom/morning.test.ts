// @vitest-environment happy-dom
// Hommikuleht: häältelugeja kast näitab hääletuse seisu, puuduolevaid hääli ja mis eelmisest lehest muutus.
import { beforeEach, describe, expect, it } from 'vitest';
import { DAYS } from '../../src/content/days';
import { EVIDENCE } from '../../src/content/hearing/evidence';
import { readPoll } from '../../src/rules/forecast';
import { VOTE } from '../../src/rules/vote';
import { runMorning } from '../../src/scenes/morning';
import { newGame } from '../../src/state/gameState';

let root: HTMLElement;
beforeEach(() => {
  document.body.innerHTML = '<div id="stage"></div>';
  root = document.getElementById('stage')!;
});
const text = (sel: string) => root.querySelector(sel)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

describe('häältelugeja hommikulehes', () => {
  it('esimesel päeval: lähteseis, puudu olevad hääled, muutust ei näidata', () => {
    void runMorning(root, DAYS[0], readPoll(newGame()));
    const short = VOTE.majority - VOTE.baseAgainst;
    expect(root.querySelector('.paper .poll.short')).not.toBeNull();
    expect([...root.querySelectorAll('.poll-nums b')].map((b) => b.textContent)).toEqual([String(VOTE.baseAgainst), String(VOTE.seats - VOTE.baseAgainst)]);
    expect(text('.poll-say')).toContain(`Puudu on ${short}`);
    expect(root.querySelector('.poll-delta')).toBeNull();
    expect(root.querySelector('.poll-why')).toBeNull();
    expect(root.querySelector('.poll-bar')!.getAttribute('aria-label')).toContain(String(VOTE.majority));
  });

  it('hiljem: muutus eelmise lehega võrreldes ja kõige rohkem kolm põhjust', () => {
    const s = newGame();
    readPoll(s);
    s.day = 2;
    s.flags.push(...EVIDENCE.map((e) => e.from));
    s.allies = 3;
    const poll = readPoll(s);
    void runMorning(root, DAYS[1], poll);
    expect(poll.why.length).toBeGreaterThan(3);
    expect(root.querySelector('.poll.enough')).not.toBeNull();
    expect(text('.poll-delta')).toBe(`▲ ${poll.delta} eelmise lehega võrreldes`);
    const rows = [...root.querySelectorAll('.poll-why li')];
    expect(rows).toHaveLength(4);
    expect(rows[0].textContent).toContain(`+${poll.why[0].votes}`);
    expect(rows[3].textContent).toContain(String(poll.why.length - 3));
    // Riba: säilitamise poolt olev osa ulatub enamuse jooneni või üle.
    const pct = (sel: string, prop: 'width' | 'left') => parseFloat(root.querySelector<HTMLElement>(sel)!.style[prop]);
    expect(pct('.poll-keep', 'width')).toBeGreaterThanOrEqual(pct('.poll-need', 'left'));
  });

  it('langus on punane nool alla', () => {
    const s = newGame();
    readPoll(s);
    s.day = 2;
    s.listSize -= VOTE.listStep * 2;
    void runMorning(root, DAYS[1], readPoll(s));
    expect(text('.poll-delta.down')).toContain('▼ 2');
    expect(root.querySelector('.poll-why b.down')!.textContent).toBe('−2');
  });

  it('ilma seisuta (eelvaade) kasti ei ole ja leht avaneb nagu ennegi', async () => {
    const done = runMorning(root, DAYS[0]);
    expect(root.querySelector('.poll')).toBeNull();
    root.querySelector<HTMLButtonElement>('.btn-open')!.click();
    await done;
    expect(root.querySelector('.morning')).toBeNull();
  });
});

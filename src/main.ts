import './style.css';
import { DAYS } from './content/days';
import { checkEnding } from './rules/economy';
import { runDesk } from './scenes/desk';
import { runEvening } from './scenes/evening';
import { runMorning } from './scenes/morning';
import { runEnding, runTitle } from './scenes/title';
import { clearSave, load, newGame, save, type GameState } from './state/gameState';

const W = 1280;
const H = 760;
const stage = document.getElementById('stage')!;
let scale = 1;

function fit() {
  scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fit);
fit();
const getScale = () => scale;

async function play(s: GameState) {
  while (s.day <= DAYS.length) {
    const day = DAYS[s.day - 1];
    await runMorning(stage, day);
    const result = await runDesk(stage, s, day, getScale);
    await runEvening(stage, s, day, result);
    const end = checkEnding(s);
    if (end) {
      clearSave();
      await runEnding(stage, end, s);
      return;
    }
    s.day++;
    save(s);
  }
  s.day = DAYS.length;
  clearSave();
  await runEnding(stage, 'jatkub', s);
}

async function main() {
  for (;;) {
    const saved = load();
    const choice = await runTitle(stage, !!saved);
    await play(choice === 'continue' && saved ? saved : newGame());
  }
}

main();

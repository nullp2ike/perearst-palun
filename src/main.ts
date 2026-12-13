import './style.css';
import { DAYS } from './content/days';
import { checkEnding } from './rules/economy';
import { runDesk } from './scenes/desk';
import { runEvening } from './scenes/evening';
import { runMorning } from './scenes/morning';
import { runEnding, runTitle } from './scenes/title';
import { clearSave, load, newGame, save, type GameState } from './state/gameState';
import { getLocale, t } from './i18n';

const DESKTOP = { w: 1280, h: 760 };
const MOBILE_W = 420;
const stage = document.getElementById('stage')!;
document.documentElement.lang = getLocale();
document.title = t('app.title');
document.getElementById('rotate')!.textContent = t('app.rotate');
let scale = 1;

/** Püstine telefon → kitsas „mobile" lava; muidu laud 1280×760. */
function fit() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 760 && vh >= vw;
  stage.classList.toggle('mobile', mobile);
  let w = DESKTOP.w;
  let h = DESKTOP.h;
  if (mobile) {
    w = MOBILE_W;
    h = Math.round(Math.min(960, Math.max(680, (MOBILE_W * vh) / vw)));
  }
  stage.style.width = `${w}px`;
  stage.style.height = `${h}px`;
  scale = Math.min(vw / w, vh / h);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', fit);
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

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      /* nt artefakti liivakastis pole service worker lubatud */
    });
  });
}

import { patientSvg } from '../art/patient';
import { ENDINGS } from '../content/endings';
import { resolveFates } from '../content/fates';
import type { GameState } from '../state/gameState';
import { el, esc } from '../ui';

export function runTitle(root: HTMLElement, hasSave: boolean): Promise<'new' | 'continue'> {
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene title">
        <div class="title-box">
          <div class="logo">PEREARST,<br><span>palun</span></div>
          <p class="tagline">Satiiriline lauamäng väikesest perearstipraksisest suures süsteemis.</p>
          <div class="intro">
            <p>Eelmine perearst dr. Kuusk esitas ootamatult nimistust loobumise avalduse. Pool aastat teenindas Lõuna-Eesti väikelinna nimistut „ajutine asendaja" — MegaKliinik AS.</p>
            <p>Siis kuulutas Tervisekassa välja konkursi ja vestluskomisjon valis sinu. Praksise avamiseks võtsid pangalaenu: ruumid, sisseseade, arvutid.</p>
            <p>Sinu käes on 1400 patsienti, õde Maie, kellel on 30 aastat staaži, ja pere, kes ootab kodus.</p>
            <p>Linnas on kuuldused: <b>MegaKliinik AS</b> tahab, et nimistud ei kuuluks enam arstidele.</p>
          </div>
          <div class="title-btns">
            ${hasSave ? `<button class="btn btn-big btn-cont">Jätka</button>` : ''}
            <button class="btn btn-big btn-new">Uus mäng</button>
          </div>
          <p class="muted small">Kõik tegelased ja ettevõtted on väljamõeldud. Meditsiin on lihtsustatud ja absurdne — ära ravi selle järgi kedagi.</p>
        </div>
      </div>`);
    root.appendChild(scene);
    scene.querySelector('.btn-new')!.addEventListener('click', () => {
      scene.remove();
      resolve('new');
    });
    scene.querySelector('.btn-cont')?.addEventListener('click', () => {
      scene.remove();
      resolve('continue');
    });
  });
}

export function runEnding(root: HTMLElement, id: string, s: GameState): Promise<void> {
  const e = ENDINGS[id] ?? ENDINGS.jatkub;
  const fates = resolveFates(s.flags);
  return new Promise((resolve) => {
    const scene = el(`
      <div class="scene ending ${e.good ? 'good' : 'bad'}">
        <div class="ending-box">
          <div class="ending-kicker">LÕPP</div>
          <h1>${esc(e.title)}</h1>
          <p>${esc(e.text)}</p>
          <div class="ending-stats">
            <div>Päevi: <b>${s.day}</b></div>
            <div>Patsiente: <b>${s.stats.seen}</b> (õigeid ${s.stats.correct}, vigu ${s.stats.wrong})</div>
            <div>Nimistu: <b>${s.listSize}</b> · Raha: <b>${s.money} €</b></div>
            <div>Tõendeid: <b>${s.evidence}</b> · Liitlasi: <b>${s.allies}</b></div>
          </div>
          ${fates.length ? `<h2 class="fates-title">Mis neist sai?</h2><div class="fates">${fates
            .map(
              ({ fate, outcome }) => `<div class="fate fate-${outcome.tone}"><div class="fate-face">${patientSvg(fate.look)}</div><div><b>${esc(fate.who)}</b><p>${esc(outcome.text)}</p></div></div>`,
            )
            .join('')}</div>` : ''}
          <button class="btn btn-big">Uuesti</button>
        </div>
      </div>`);
    root.appendChild(scene);
    scene.querySelector('button')!.addEventListener('click', () => {
      scene.remove();
      resolve();
    });
  });
}

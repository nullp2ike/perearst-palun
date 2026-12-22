// Sätted: muusika, heliefektide ja patsientide häälte valjus eraldi (liugurid) ning suur kiri.
// Aken avaneb tiitli sätete nupu ja mängu ⚙️ nupuga; mängus on seal ka „Salvesta ja välju".
import { audioSettings, babble, onAudioChange, setAudio, sfx, voiceFor, type AudioChannel } from '../audio';
import { gameSaved, leaveGame } from '../leave';
import { t } from '../i18n';
import { el, esc, modal } from '../ui';
import { bigText, onTextChange, setBigText } from '../textSize';

const CHANNELS: AudioChannel[] = ['music', 'sfx', 'voice'];
const LABEL = { music: 'sound.music', sfx: 'sound.sfx', voice: 'sound.voice' } as const;
const pct = (v: number) => Math.round(v * 100);
const valueText = (v: number) => (pct(v) === 0 ? t('sound.off') : t('sound.percent', { n: pct(v) }));

/** Kolm valjuse liugurit (0 % = väljas) ja suure kirja lüliti. Uuenevad ka siis, kui sätet muudetakse mujal. */
export function soundControls(): HTMLElement {
  const box = el(`<div class="snd-controls">${CHANNELS.map(
    (k) => `<label class="snd-row" data-k="${k}"><span class="snd-name">${esc(t(LABEL[k]))}</span><output class="snd-val"></output><input type="range" class="snd-vol" min="0" max="100" step="5"></label>`,
  ).join('')}<button type="button" class="btn snd-t" data-k="text"></button></div>`);
  const text = box.querySelector<HTMLButtonElement>('.snd-t')!;
  const render = () => {
    const s = audioSettings();
    box.querySelectorAll<HTMLElement>('.snd-row').forEach((row) => {
      const v = s[row.dataset.k as AudioChannel];
      const input = row.querySelector<HTMLInputElement>('.snd-vol')!;
      if (Number(input.value) !== pct(v)) input.value = String(pct(v));
      input.setAttribute('aria-valuetext', valueText(v));
      row.querySelector('.snd-val')!.textContent = valueText(v);
      row.classList.toggle('off', pct(v) === 0);
    });
    const on = bigText();
    text.setAttribute('aria-pressed', String(on));
    text.classList.toggle('off', !on);
    text.textContent = `${t('sound.text')}: ${t(on ? 'sound.on' : 'sound.off')}`;
  };
  render();
  box.querySelectorAll<HTMLElement>('.snd-row').forEach((row) => {
    const k = row.dataset.k as AudioChannel;
    const input = row.querySelector<HTMLInputElement>('.snd-vol')!;
    input.addEventListener('input', () => setAudio({ [k]: Number(input.value) / 100 }));
    // Liuguri lahti laskmisel kõlab näide, et mängija kuuleks uut valjust (muusika kõlab niigi).
    input.addEventListener('change', () => {
      if (k === 'sfx') sfx('good');
      if (k === 'voice') babble(t('sound.voiceSample'), voiceFor('Hilda Tamm', { age: 'vana', sex: 'N' }, 'roomus'));
    });
  });
  text.addEventListener('click', () => setBigText(!bigText()));
  // Kui liugurid on lehelt kadunud, loobuvad nad järgmise muutuse peale kuulamisest.
  const offAudio = onAudioChange(() => (box.isConnected ? render() : offAudio()));
  const offText = onTextChange(() => (box.isConnected ? render() : offText()));
  return box;
}

/** Väike ⚙️ nupp mängus: avab sätted koos väljumisega. `exitNote`: kust mäng pärast väljumist jätkub. */
export function settingsButton(exitNote: string, extraClass = '', hooks: { open?: () => void; close?: () => void } = {}): HTMLButtonElement {
  const b = el(`<button type="button" class="btn btn-gear ${extraClass}" title="${esc(t('sound.button'))}" aria-label="${esc(t('sound.button'))}">⚙️</button>`) as HTMLButtonElement;
  b.addEventListener('click', () => {
    hooks.open?.();
    openSettings((b.closest('.scene') as HTMLElement | null) ?? document.getElementById('stage')!, { onClose: hooks.close, exitNote });
  });
  return b;
}

/** Sätete aken: muusika, heliefektid ja suur kiri; mängu ajal (`exitNote`) ka „Salvesta ja välju". */
export function openSettings(root: HTMLElement, { onClose, exitNote }: { onClose?: () => void; exitNote?: string } = {}): void {
  const exit = exitNote === undefined ? '' : `<div class="snd-exit"><button type="button" class="btn btn-exit">${esc(t(gameSaved() ? 'exit.save' : 'exit.plain'))}</button><p class="muted small">${esc(gameSaved() ? exitNote : t('exit.notSaved'))}</p></div>`;
  const m = modal(root, `<h2>${esc(t('sound.title'))}</h2><div class="snd-slot"></div>${exit || `<p class="muted small">${esc(t('sound.note'))}</p>`}<button class="btn btn-big snd-close">${esc(t('sound.close'))}</button>`, 'sound-modal');
  m.box.querySelector('.snd-slot')!.replaceWith(soundControls());
  m.box.querySelector('.btn-exit')?.addEventListener('click', leaveGame);
  m.box.querySelector('.snd-close')!.addEventListener('click', () => {
    m.close();
    onClose?.();
  });
}

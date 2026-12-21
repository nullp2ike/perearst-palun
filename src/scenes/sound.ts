// Sätted: muusika, heliefektide ja patsientide häälte valjus eraldi (liugurid) ning suur kiri.
// Aken avaneb tiitli sätete nupu ja mängu 🔊 nupuga.
import { audioSettings, babble, onAudioChange, setAudio, sfx, voiceFor, type AudioChannel, type AudioSettings } from '../audio';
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

const icon = (s: AudioSettings) => (CHANNELS.some((k) => s[k] > 0) ? '🔊' : '🔇');

/** Väike 🔊 nupp mängu ülaribasse: avab heli sätted. */
export function soundButton(extraClass = '', hooks: { open?: () => void; close?: () => void } = {}): HTMLButtonElement {
  const b = el(`<button type="button" class="btn btn-sound ${extraClass}" title="${esc(t('sound.button'))}" aria-label="${esc(t('sound.button'))}">${icon(audioSettings())}</button>`) as HTMLButtonElement;
  const off = onAudioChange((s) => {
    if (!b.isConnected) return off();
    b.textContent = icon(s);
  });
  b.addEventListener('click', () => {
    hooks.open?.();
    openSettings((b.closest('.scene') as HTMLElement | null) ?? document.getElementById('stage')!, hooks.close);
  });
  return b;
}

/** Sätete aken: muusika, heliefektid ja suur kiri. */
export function openSettings(root: HTMLElement, onClose?: () => void): void {
  const m = modal(root, `<h2>${esc(t('sound.title'))}</h2><div class="snd-slot"></div><p class="muted small">${esc(t('sound.note'))}</p><button class="btn btn-big snd-close">${esc(t('sound.close'))}</button>`, 'sound-modal');
  m.box.querySelector('.snd-slot')!.replaceWith(soundControls());
  m.box.querySelector('.snd-close')!.addEventListener('click', () => {
    m.close();
    onClose?.();
  });
}

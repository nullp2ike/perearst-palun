// Sätted: muusika, heliefektid ja patsientide hääled eraldi sisse/välja ning suur kiri. Aken avaneb tiitli sätete nupu ja mängu 🔊 nupuga.
import { audioSettings, onAudioChange, setAudio, type AudioSettings } from '../audio';
import { t } from '../i18n';
import { el, esc, modal } from '../ui';
import { bigText, onTextChange, setBigText } from '../textSize';

const KEYS: (keyof AudioSettings)[] = ['music', 'sfx', 'voice'];

/** Neli lülitit (muusika, efektid, patsientide hääled, suur kiri). Uuenevad ka siis, kui sätet muudetakse mujal. */
export function soundToggles(): HTMLElement {
  const box = el(`<div class="snd-toggles">${KEYS.map((k) => `<button type="button" class="btn snd-t" data-k="${k}"></button>`).join('')}<button type="button" class="btn snd-t" data-k="text"></button></div>`);
  const label = (k: string) => t(k === 'music' ? 'sound.music' : k === 'sfx' ? 'sound.sfx' : k === 'voice' ? 'sound.voice' : 'sound.text');
  const render = () =>
    box.querySelectorAll<HTMLButtonElement>('.snd-t').forEach((b) => {
      const k = b.dataset.k!;
      const on = k === 'text' ? bigText() : audioSettings()[k as keyof AudioSettings];
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('off', !on);
      b.textContent = `${label(k)}: ${t(on ? 'sound.on' : 'sound.off')}`;
    });
  render();
  box.querySelectorAll<HTMLButtonElement>('.snd-t').forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.k!;
      if (k === 'text') return setBigText(!bigText());
      setAudio({ [k]: !audioSettings()[k as keyof AudioSettings] });
    }),
  );
  // Kui lülitid on lehelt kadunud, loobuvad nad järgmise muutuse peale kuulamisest.
  const offAudio = onAudioChange(() => (box.isConnected ? render() : offAudio()));
  const offText = onTextChange(() => (box.isConnected ? render() : offText()));
  return box;
}

const icon = (s: AudioSettings) => (s.music || s.sfx || s.voice ? '🔊' : '🔇');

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
  m.box.querySelector('.snd-slot')!.replaceWith(soundToggles());
  m.box.querySelector('.snd-close')!.addEventListener('click', () => {
    m.close();
    onClose?.();
  });
}

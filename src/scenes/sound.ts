// Heli sätted: muusika ja heliefektid eraldi sisse/välja. Tiitlis nupud otse, mängus 🔊 nupp avab akna.
import { audioSettings, onAudioChange, setAudio, type AudioSettings } from '../audio';
import { t } from '../i18n';
import { el, esc, modal } from '../ui';

const KEYS: (keyof AudioSettings)[] = ['music', 'sfx'];

/** Kaks lülitit (muusika, efektid). Uuenevad ka siis, kui sätet muudetakse mujal. */
export function soundToggles(): HTMLElement {
  const box = el(`<div class="snd-toggles">${KEYS.map((k) => `<button type="button" class="btn snd-t" data-k="${k}"></button>`).join('')}</div>`);
  const render = (s: AudioSettings) =>
    box.querySelectorAll<HTMLButtonElement>('.snd-t').forEach((b) => {
      const on = s[b.dataset.k as keyof AudioSettings];
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('off', !on);
      b.textContent = `${t(b.dataset.k === 'music' ? 'sound.music' : 'sound.sfx')}: ${t(on ? 'sound.on' : 'sound.off')}`;
    });
  render(audioSettings());
  box.querySelectorAll<HTMLButtonElement>('.snd-t').forEach((b) =>
    b.addEventListener('click', () => {
      const k = b.dataset.k as keyof AudioSettings;
      setAudio({ [k]: !audioSettings()[k] });
    }),
  );
  // Kui lülitid on lehelt kadunud, loobuvad nad järgmise muutuse peale kuulamisest.
  const off = onAudioChange((st) => (box.isConnected ? render(st) : off()));
  return box;
}

const icon = (s: AudioSettings) => (s.music || s.sfx ? '🔊' : '🔇');

/** Väike 🔊 nupp mängu ülaribasse: avab heli sätted. */
export function soundButton(extraClass = '', hooks: { open?: () => void; close?: () => void } = {}): HTMLButtonElement {
  const b = el(`<button type="button" class="btn btn-sound ${extraClass}" title="${esc(t('sound.button'))}" aria-label="${esc(t('sound.button'))}">${icon(audioSettings())}</button>`) as HTMLButtonElement;
  const off = onAudioChange((s) => {
    if (!b.isConnected) return off();
    b.textContent = icon(s);
  });
  b.addEventListener('click', () => {
    hooks.open?.();
    const root = (b.closest('.scene') as HTMLElement | null) ?? document.getElementById('stage')!;
    const m = modal(root, `<h2>${esc(t('sound.title'))}</h2><div class="snd-slot"></div><p class="muted small">${esc(t('sound.note'))}</p><button class="btn btn-big snd-close">${esc(t('sound.close'))}</button>`, 'sound-modal');
    m.box.querySelector('.snd-slot')!.replaceWith(soundToggles());
    m.box.querySelector('.snd-close')!.addEventListener('click', () => {
      m.close();
      hooks.close?.();
    });
  });
  return b;
}

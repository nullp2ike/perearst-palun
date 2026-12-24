// Testija tööriist „🎄 Pühade filmid": mängib jõulude või aastavahetuse filmi, iga kaadri variandi valib testija ise.
// Avaneb testija paneelist ja lingiga `?filmid`. Salvestust ega mängu seisu ei puututa.
import { HOLIDAYS, holidayText, type Holiday } from '../content/holidays';
import { t, type TKey } from '../i18n';
import { runHolidayFilm } from '../scenes/holidayFilm';
import { newGame } from '../state/gameState';
import { esc, modal } from '../ui';

const short = (s: string) => (s.length > 64 ? `${s.slice(0, 63)}…` : s);
/** Variantide tekstid loendis: kõigil sama algus (täislaused) jääb ära, et neid saaks eristada. */
export function variantLabels(texts: string[]): string[] {
  let same = 0;
  while (texts.length > 1 && texts.every((x) => same < x.length && x[same] === texts[0][same])) same++;
  const cut = texts[0].slice(0, same).lastIndexOf('. ') + 1;
  return texts.map((x) => short(cut ? `…${x.slice(cut)}` : x));
}

/** Film, milles igal kaadril on täpselt valitud variant. */
export function pickedFilm(h: Holiday, picks: string[]): Holiday {
  return { ...h, shots: h.shots.map((shot, i) => ({ ...shot, variants: [{ ...(shot.variants.find((v) => v.id === picks[i]) ?? shot.variants.at(-1)!), when: undefined }] })) };
}

/** Avab valiku; lubadus täitub, kui testija selle sulgeb. */
export function openFilmPicker(root: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    let film = HOLIDAYS[0];
    const picks = new Map(HOLIDAYS.map((h) => [h.id, h.shots.map((s) => s.variants.at(-1)!.id)]));
    const open = () => {
      const m = modal(
        root,
        `<h3>${esc(t('debug.films'))}</h3>
        <div class="debug-body">
          <label>${esc(t('debug.film'))}<span class="flm-sel"><select class="flm-film">${HOLIDAYS.map((h) => `<option value="${h.id}">${esc(t(`holiday.${h.id}.label` as TKey))}</option>`).join('')}</select></span></label>
          <div class="flm-shots"></div>
        </div>
        <div class="title-btns"><button type="button" class="btn btn-big flm-play">${esc(t('debug.filmPlay'))}</button><button type="button" class="btn btn-big flm-close">${esc(t('debug.filmClose'))}</button></div>`,
        'flm-modal',
      );
      const sel = m.box.querySelector<HTMLSelectElement>('.flm-film')!;
      const shots = m.box.querySelector<HTMLElement>('.flm-shots')!;
      const fill = () => {
        const chosen = picks.get(film.id)!;
        shots.innerHTML = film.shots
          .map((shot, i) => {
            const labels = variantLabels(shot.variants.map((v) => holidayText(film, shot, v)));
            return `<label class="dbg-wide">${esc(t('debug.filmShot', { n: i + 1 }))}<span class="flm-sel"><select data-shot="${i}">${shot.variants.map((v, k) => `<option value="${v.id}">${esc(labels[k])}</option>`).join('')}</select></span></label>`;
          })
          .join('');
        shots.querySelectorAll<HTMLSelectElement>('select').forEach((x, i) => {
          x.value = chosen[i];
          x.addEventListener('change', () => (chosen[i] = x.value));
        });
      };
      sel.value = film.id;
      sel.addEventListener('change', () => {
        film = HOLIDAYS.find((h) => h.id === sel.value)!;
        fill();
      });
      fill();
      m.box.querySelector('.flm-close')!.addEventListener('click', () => {
        m.close();
        resolve();
      });
      m.box.querySelector('.flm-play')!.addEventListener('click', async () => {
        const chosen = picks.get(film.id)!;
        m.close();
        const s = newGame();
        // Haigel Mial on ka näost näha, et ta on haige.
        s.family.childSick = chosen.includes('haige');
        await runHolidayFilm(root, pickedFilm(film, chosen), s);
        open();
      });
    };
    open();
  });
}

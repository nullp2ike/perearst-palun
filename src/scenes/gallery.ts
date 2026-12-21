// Tiitli „🏆 Lõpud" aken: kõik lõpud (avamata „🔒 ???") ja tegelaste saatused, mis mängija on oma mängudes näinud.
import { patientSvg } from '../art/patient';
import { collectionCounts, COLLECTIBLE_ENDINGS, fateKey, loadCollection } from '../collection';
import { ENDINGS } from '../content/endings';
import { FATES } from '../content/fates';
import { t } from '../i18n';
import { el, esc, modal } from '../ui';

/** Tiitli nupp: ainult siis, kui mõni lõpp on juba nähtud (esimesel mängul pole midagi näidata). */
export function galleryButton(root: HTMLElement): HTMLElement | null {
  const n = collectionCounts();
  if (!n.endings && !n.fates) return null;
  const b = el(`<button type="button" class="btn btn-small btn-gallery" aria-haspopup="dialog">${esc(t('title.gallery', { n: n.endings, total: n.endingsTotal }))}</button>`);
  b.addEventListener('click', () => openGallery(root));
  return b;
}

export function openGallery(root: HTMLElement): void {
  const c = loadCollection();
  const n = collectionCounts(c);
  const endings = COLLECTIBLE_ENDINGS.map((id) => {
    const e = ENDINGS[id];
    const kind = esc(t(e.early ? 'gallery.early' : 'gallery.final'));
    return c.endings.includes(id)
      ? `<li class="gal-ending ${e.good ? 'good' : 'bad'}"><b>${esc(e.title)}</b><small>${kind}</small></li>`
      : `<li class="gal-ending locked"><b>🔒 ???</b><small>${kind}</small></li>`;
  }).join('');
  const people = FATES.map((f) => {
    const found = f.outcomes.filter((o) => c.fates.includes(fateKey(f, o)));
    const left = f.outcomes.length - found.length;
    const dots = f.outcomes.map((o) => `<i class="${c.fates.includes(fateKey(f, o)) ? o.tone : ''}"></i>`).join('');
    return `<li class="gal-fate${found.length ? '' : ' locked'}">
      <div class="gal-face">${patientSvg(f.look)}</div>
      <div class="gal-fate-body">
        <div class="gal-fate-head"><b>${esc(f.who)}</b><span class="gal-dots" aria-label="${esc(t('gallery.fateCount', { n: found.length, total: f.outcomes.length }))}">${dots}</span></div>
        ${found.map((o) => `<p class="gal-${o.tone}">${esc(o.text)}</p>`).join('')}
        ${left ? `<p class="gal-left">${esc(t('gallery.left', { n: left }))}</p>` : ''}
      </div>
    </li>`;
  }).join('');
  const m = modal(
    root,
    `<h2>${esc(t('gallery.title'))}</h2>
     <p class="muted small">${esc(t('gallery.hint'))}</p>
     <div class="gal-body" tabindex="0">
       <h3>${esc(t('gallery.endings', { n: n.endings, total: n.endingsTotal }))}</h3>
       <ul class="gal-endings">${endings}</ul>
       <h3>${esc(t('gallery.fates', { n: n.fates, total: n.fatesTotal }))}</h3>
       <ul class="gal-fates">${people}</ul>
     </div>
     <button class="btn btn-big gal-close">${esc(t('gallery.close'))}</button>`,
    'gallery-modal',
  );
  m.box.querySelector('.gal-close')!.addEventListener('click', m.close);
}

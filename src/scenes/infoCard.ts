import { CHECKED, COMMON_LINKS, CONDITIONS, HELPLINES, type ConditionId, type InfoLink } from '../content/mentalHealth';
import { t } from '../i18n';
import { esc, fmtDate, modal } from '../ui';

const linkHtml = (l: InfoLink) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></li>`;

/** Abitelefonide loend (kaardil ja lõpuekraanil). */
export function helplinesHtml(): string {
  return `<ul class="mh-lines">${HELPLINES.map(
    (h) => `<li><a class="mh-num" href="tel:${esc(h.number.replace(/\s/g, ''))}">${esc(h.number)}</a> <b>${esc(h.name)}</b> <span class="muted">· ${esc(h.hours)}</span></li>`,
  ).join('')}</ul>`;
}

/** Vaimse tervise kaart: mis see on, millest märgata, kust abi saab. Lingid avanevad uues aknas. */
export function openConditionCard(root: HTMLElement, id: ConditionId, onClose?: () => void): void {
  const c = CONDITIONS[id];
  const m = modal(
    root,
    `<div class="mh-card">
      <h2>📘 ${esc(c.title)}</h2>
      <h3>${esc(t('mh.whatHead'))}</h3><p>${esc(c.what)}</p>
      <h3>${esc(t('mh.signsHead'))}</h3><p>${esc(c.signs)}</p>
      <h3>${esc(t('mh.helpHead'))}</h3><p>${esc(c.help)}</p>
      <h3>${esc(t('mh.linksHead'))}</h3><ul class="mh-links">${[...c.links, ...COMMON_LINKS].map(linkHtml).join('')}</ul>
      <h3>${esc(t('mh.linesHead'))}</h3>${helplinesHtml()}
      <p class="mh-note">${esc(t('mh.note'))} ${esc(t('mh.checked', { date: fmtDate(CHECKED) }))}</p>
      <button class="btn btn-mh-close">${esc(t('mh.close'))}</button>
    </div>`,
    'rules-modal mh-modal',
  );
  m.box.querySelector('.btn-mh-close')!.addEventListener('click', () => {
    m.close();
    onClose?.();
  });
}

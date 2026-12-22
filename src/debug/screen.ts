// Testija tööriist „📐 Ekraani mõõtmine": joonlaud ja numbrid, mida brauser mängule ekraani kohta annab.
// iPhone'i avaekraanilt avatud mängus ei saa arendaja brauserit uurida; ekraanipilt sellest aknast näitab,
// kus on oleku riba (kell, aku), koduriba ja mängu nähtav ala.
const META = 'meta[name="viewport"]';
const COVER = ', viewport-fit=cover';

/** Ohutu ala servad (env(safe-area-inset-*)) pikslites. */
function insets(): Record<'top' | 'right' | 'bottom' | 'left', number> {
  const p = document.createElement('div');
  p.style.cssText =
    'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.appendChild(p);
  const cs = getComputedStyle(p);
  const r = { top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0 };
  p.remove();
  return r;
}

const round = (n: number | undefined) => (n === undefined ? '–' : String(Math.round(n * 10) / 10));

function numbers(): string {
  const nav = navigator as Navigator & { standalone?: boolean };
  const vv = window.visualViewport;
  const s = insets();
  const stage = document.getElementById('stage')?.getBoundingClientRect();
  const meta = document.querySelector<HTMLMetaElement>(META)?.content ?? '';
  const bar = document.querySelector<HTMLMetaElement>('meta[name="apple-mobile-web-app-status-bar-style"]')?.content ?? '';
  const strip = document.getElementById('safe-top');
  const stripCss = strip && getComputedStyle(strip);
  const build = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.src.split('/').pop() ?? '–';
  return [
    `versioon ${build}`,
    `riba ${strip?.offsetHeight ?? '–'} px ${stripCss?.backgroundColor ?? '–'}  ios-app ${document.documentElement.classList.contains('ios-app')}`,
    `screen ${screen.width}×${screen.height}  dpr ${devicePixelRatio}`,
    `inner ${innerWidth}×${innerHeight}  outer ${outerWidth}×${outerHeight}`,
    `docEl.client ${document.documentElement.clientWidth}×${document.documentElement.clientHeight}`,
    `visualViewport ${round(vv?.width)}×${round(vv?.height)}  offsetTop ${round(vv?.offsetTop)}  pageTop ${round(vv?.pageTop)}`,
    `scrollY ${round(scrollY)}`,
    `safe-area top ${s.top} bottom ${s.bottom} left ${s.left} right ${s.right}`,
    `stage top ${round(stage?.top)} bottom ${round(stage?.bottom)} h ${round(stage?.height)}`,
    `standalone ${nav.standalone ?? '–'}  display-mode standalone ${matchMedia('(display-mode: standalone)').matches}`,
    `cover ${meta.includes('viewport-fit=cover')}  status-bar ${bar || '–'}`,
    `anchor ${CSS.supports?.('anchor-name: --a') ?? false}`,
    navigator.userAgent,
  ].join('\n');
}

/** Avab mõõtmise; joonlaud ulatub ekraani kõrguseni (ka allapoole brauseri antud kõrgust, et näha, kas sinna joonistub). */
export function openScreenCheck(): void {
  document.querySelector('.scr-check')?.remove();
  const tall = Math.max(screen.height, screen.width, innerHeight) + 100;
  const box = document.createElement('div');
  box.className = 'scr-check';
  box.style.cssText = `position:fixed;left:0;top:0;width:100%;height:${tall}px;z-index:2147483646;pointer-events:none;font:11px/1.3 ui-monospace,Menlo,monospace;color:#000`;
  // Joonlaud: iga 10 px kriips, iga 50 px number, värviribad vaheldumisi, et ekraanipildil oleks näha täpne koht.
  let ruler = '';
  for (let y = 0; y < tall; y += 10) {
    const big = y % 50 === 0;
    ruler += `<div style="position:absolute;left:0;top:${y}px;width:${big ? 46 : 14}px;height:1px;background:${big ? '#d00' : '#000'}"></div>`;
    if (big) ruler += `<div style="position:absolute;left:48px;top:${y - 6}px;background:#fffc;padding:0 2px">${y}</div>`;
    if (y % 100 === 0) ruler += `<div style="position:absolute;right:0;top:${y}px;width:40%;height:50px;background:${y % 200 === 0 ? '#ff00ff55' : '#00c0ff55'}"></div>`;
  }
  // Brauseri antud kõrguse lõpp (innerHeight) ja ohutu ala servad.
  const s = insets();
  ruler += `<div style="position:absolute;left:0;right:0;top:${innerHeight - 2}px;height:2px;background:#f80"></div>`;
  ruler += `<div style="position:absolute;left:0;right:0;top:0;height:${s.top}px;background:#0c04;border-bottom:2px solid #0a0"></div>`;
  ruler += `<div style="position:absolute;left:0;right:0;top:${innerHeight - s.bottom}px;height:${s.bottom}px;background:#00f4;border-top:2px solid #00f"></div>`;
  box.innerHTML = `${ruler}
    <div style="position:absolute;left:70px;right:8px;top:120px;background:#fff;border:2px solid #000;padding:8px;pointer-events:auto;word-break:break-all">
      <b>📐 Ekraani mõõtmine / screen check</b>
      <div class="scr-nums" style="margin:6px 0;white-space:pre-wrap"></div>
      <div style="margin:6px 0">🟧 innerHeight · 🟩 safe-area top · 🟦 safe-area bottom</div>
      <button type="button" class="scr-cover" style="font:inherit;padding:6px 8px;margin-right:6px">viewport-fit=cover ↔</button>
      <button type="button" class="scr-close" style="font:inherit;padding:6px 8px">✕</button>
    </div>`;
  document.body.appendChild(box);
  const refresh = () => (box.querySelector('.scr-nums')!.textContent = numbers());
  refresh();
  box.querySelector('.scr-close')!.addEventListener('click', () => box.remove());
  box.querySelector('.scr-cover')!.addEventListener('click', () => {
    const m = document.querySelector<HTMLMetaElement>(META);
    if (!m) return;
    m.content = m.content.includes(COVER) ? m.content.replace(COVER, '') : m.content + COVER;
    // Brauser arvutab mõõdud uuesti; siis mõõdame ja joonistame uuesti.
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
      openScreenCheck();
    }, 400);
  });
}

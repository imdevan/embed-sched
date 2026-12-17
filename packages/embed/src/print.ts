import { dayRooms, type Schedule } from '@embed-sched/core';
import { renderCss } from './css';
import { esc } from './escape';
import { fontLinks, renderHtml } from './render';

export interface PaperSize {
  id: string;
  label: string;
  /** Portrait width and height in millimetres. */
  w: number;
  h: number;
}

export const PAPER_SIZES: PaperSize[] = [
  { id: 'letter', label: 'Letter (8.5 × 11 in)', w: 215.9, h: 279.4 },
  { id: 'legal', label: 'Legal (8.5 × 14 in)', w: 215.9, h: 355.6 },
  { id: 'tabloid', label: 'Tabloid (11 × 17 in)', w: 279.4, h: 431.8 },
  { id: 'arch-c', label: 'Poster 18 × 24 in (Arch C)', w: 457.2, h: 609.6 },
  { id: 'arch-d', label: 'Poster 24 × 36 in (Arch D)', w: 609.6, h: 914.4 },
  { id: 'arch-e', label: 'Poster 36 × 48 in (Arch E)', w: 914.4, h: 1219.2 },
  { id: 'a4', label: 'A4 (210 × 297 mm)', w: 210, h: 297 },
  { id: 'a3', label: 'A3 (297 × 420 mm)', w: 297, h: 420 },
  { id: 'a2', label: 'A2 (420 × 594 mm)', w: 420, h: 594 },
  { id: 'a1', label: 'A1 (594 × 841 mm)', w: 594, h: 841 },
  { id: 'a0', label: 'A0 (841 × 1189 mm)', w: 841, h: 1189 },
];

export type Orientation = 'portrait' | 'landscape';
/** 'one': the whole schedule on one sheet. 'day': one sheet per day. */
export type PrintLayout = 'one' | 'day';

export interface PrintOptions {
  paper: string;
  orientation: Orientation;
  layout: PrintLayout;
}

export const DEFAULT_PRINT: PrintOptions = { paper: 'arch-d', orientation: 'portrait', layout: 'one' };

export function paperSize(o: PrintOptions): { w: number; h: number; paper: PaperSize } {
  const paper = PAPER_SIZES.find((p) => p.id === o.paper) ?? PAPER_SIZES.find((p) => p.id === DEFAULT_PRINT.paper)!;
  const land = o.orientation === 'landscape';
  return { paper, w: land ? paper.h : paper.w, h: land ? paper.w : paper.h };
}

/** The schedule as it should print: grid view, no interactive controls, legend on. */
function printable(s: Schedule, dayIds?: string[]): Schedule {
  const x = structuredClone(s);
  if (dayIds) {
    const keep = new Set(dayIds);
    x.days = x.days.filter((d) => keep.has(d.id));
    x.events = x.events.filter((e) => keep.has(e.dayId));
  }
  x.style.defaultView = 'grid';
  x.style.maxWidth = 0;
  x.style.transparentBackground = false;
  x.style.toolbar = { ...x.style.toolbar, views: false, days: false, search: false, categoryFilter: false, details: false, calendar: false, legend: true };
  return x;
}

/** Narrowest layout width (CSS px) at which the grid needs no horizontal scrolling. */
function minLayoutWidth(s: Schedule): number {
  const st = s.style;
  const rooms = Math.max(1, ...s.days.map((d) => dayRooms(s, d).length));
  const timeCols = st.timeColumnRight ? 2 : 1;
  const cols = rooms + timeCols;
  return Math.max(720, Math.ceil(timeCols * 84 + rooms * st.roomMinWidth + (cols + 1) * st.gap + 64));
}

/**
 * A page that prints the full schedule at the chosen paper size. Each sheet is scaled so its
 * content fills the page (big paper gives big text), trying a range of layout widths to make
 * the best use of the page shape. Open it and print, or "Save as PDF".
 * Once laid out it resolves `window.esReady` with the scale of each sheet.
 */
export function renderPrintPage(s: Schedule, o: PrintOptions): string {
  const { w, h, paper } = paperSize(o);
  const margin = Math.round(Math.min(w, h) * 0.04);
  const groups = o.layout === 'day' && s.days.length > 1 ? s.days.map((d) => [d.id]) : [undefined];
  const sheets = groups.map((ids, i) => {
    const ps = printable(s, ids);
    const id = `es-print-${i + 1}`;
    return { id, css: renderCss(ps, id), html: renderHtml(ps, id), minW: minLayoutWidth(ps) };
  });
  const bg = s.style.colors.background;
  const cfg = { cw: (w - 2 * margin) * (96 / 25.4), ch: (h - 2 * margin) * (96 / 25.4), mins: sheets.map((x) => x.minW) };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(s.title || s.name)} · ${esc(paper.label)}</title>
${fontLinks(s)}
<style>
@page{size:${w}mm ${h}mm;margin:0}
html,body{margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.sheet{box-sizing:border-box;width:${w}mm;height:${h}mm;padding:${margin}mm;background:${bg};overflow:hidden;display:flex;justify-content:center;align-items:flex-start;break-after:page;page-break-after:always}
.sheet:last-child{break-after:auto;page-break-after:auto}
.fit{flex:none}
.fit .es-root{border-radius:0}
.fit .es-scroll{overflow:visible}
.fit .es-time,.fit .es-corner{position:static}
@media screen{
html{background:#3a3c42}
body{padding:24px;zoom:var(--preview-zoom,1)}
.sheet{margin:0 auto 24px;box-shadow:0 4px 30px rgba(0,0,0,.45)}
}
${sheets.map((x) => x.css).join('\n')}
</style>
</head>
<body>
${sheets.map((x) => `<div class="sheet"><div class="fit">${x.html}</div></div>`).join('\n')}
<script>
window.esReady = (function () {
  var cfg = ${JSON.stringify(cfg)};
  function fit(sheet, minW) {
    var box = sheet.querySelector('.fit'), root = box.firstElementChild;
    box.style.zoom = 1;
    var best = null;
    for (var i = 0; i < 14; i++) {
      var w = Math.round(minW * Math.pow(1.13, i));
      root.style.width = w + 'px';
      var hgt = root.offsetHeight;
      var z = Math.min(cfg.cw / w, cfg.ch / hgt) * 0.995;
      if (!best || z > best.z) best = { w: w, z: z };
    }
    root.style.width = best.w + 'px';
    box.style.zoom = best.z;
    return best.z;
  }
  function run() {
    var sheets = document.querySelectorAll('.sheet'), out = [];
    for (var i = 0; i < sheets.length; i++) out.push(fit(sheets[i], cfg.mins[i]));
    return out;
  }
  var fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(function (r) { window.addEventListener('load', r); });
  return Promise.all([fonts, loaded]).then(run, run);
})();
</script>
</body>
</html>
`;
}

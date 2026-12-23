import { autoTextColor, type Schedule } from '@embed-sched/core';
import { cssValue } from './escape';

export function categoryClass(index: number): string {
  return `es-c${index}`;
}

export function renderCss(s: Schedule, id: string): string {
  const st = s.style;
  const c = st.colors;
  const R = `#${id}`;
  const font = st.fontFamily === 'inherit' ? 'inherit' : cssValue(st.fontFamily);
  const hfont = st.headingFont === 'inherit' ? font : cssValue(st.headingFont);
  const upper = st.uppercaseHeaders ? 'uppercase' : 'none';

  const cats = s.categories
    .map((cat, i) => {
      const fg = cat.textColor || autoTextColor(cat.color);
      return `${R} .${categoryClass(i)}{--es-ev-bg:${cat.color};--es-ev-fg:${fg}}`;
    })
    .join('\n');

  return `${R}{
--es-bg:${st.transparentBackground ? 'transparent' : c.background};--es-surface:${c.surface};--es-empty:${c.emptyCell};
--es-text:${c.text};--es-muted:${c.mutedText};--es-border:${c.border};
--es-head-bg:${c.headerBg};--es-head-fg:${c.headerText};--es-time-bg:${c.timeBg};--es-time-fg:${c.timeText};
--es-day:${c.dayTitle};--es-accent:${c.accent};--es-accent-fg:${c.accentText};
--es-radius:${st.radius}px;--es-gap:${st.gap}px;--es-row:${st.rowMinHeight}px;--es-room-w:${st.roomMinWidth}px;--es-time-w:84px;
--es-font:${font};--es-hfont:${hfont};
container-type:inline-size;display:block;box-sizing:border-box;width:100%;${st.maxWidth ? `max-width:${st.maxWidth}px;margin:0 auto;` : ''}
background:var(--es-bg);color:var(--es-text);font-family:var(--es-font);font-size:${st.baseFontSize}px;line-height:1.35;
padding:clamp(10px,2.4cqi,24px);border-radius:calc(var(--es-radius) * 1.5);text-align:left;-webkit-font-smoothing:antialiased}
${R} *,${R} *::before,${R} *::after{box-sizing:border-box}
${R} div,${R} span,${R} section{margin:0;padding:0;letter-spacing:normal}
${R} .es-ic{display:inline-block;vertical-align:-2px;flex:none}
${R} button{all:unset;box-sizing:border-box;cursor:pointer;font-family:var(--es-font);font-size:.93em;font-weight:700;display:inline-flex;align-items:center;gap:.45em;white-space:nowrap;-webkit-tap-highlight-color:transparent}
${R} button:focus-visible{outline:2px solid var(--es-accent);outline-offset:2px}
${R} .es-hide{display:none!important}
${R} .es-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
${R} .es-seg{display:flex;gap:4px;padding:4px;background:var(--es-surface);border-radius:calc(var(--es-radius) + 4px);max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin}
${R} .es-seg button{padding:.5em .9em;border-radius:var(--es-radius);color:var(--es-muted);border:1px solid transparent}
${R} .es-seg button:hover{color:var(--es-text)}
${R} .es-views button[aria-pressed=true]{color:var(--es-text);border-color:var(--es-accent);box-shadow:0 0 0 1px var(--es-accent) inset}
${R} .es-days button{text-transform:${upper}}
${R} .es-days button[aria-pressed=true]{background:var(--es-head-bg);color:var(--es-head-fg)}
${R} .es-search{flex:1 1 200px;min-width:160px;align-self:stretch;min-height:calc(2.1855em + 10px);display:flex;align-items:center;gap:.5em;padding:.5em .85em;border:1px solid var(--es-border);border-radius:calc(var(--es-radius) + 4px);color:var(--es-muted);background:transparent}
${R} .es-search input{all:unset;flex:1;min-width:0;color:var(--es-text);font-family:var(--es-font);font-size:.95em}
${R} .es-search input::placeholder{color:var(--es-muted);opacity:1}
${R} .es-cats{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
${R} .es-cats button{padding:.35em .8em;border-radius:999px;background:transparent;color:var(--es-muted);border:1px solid var(--es-border);font-size:.86em;font-weight:600;gap:.4em}
${R} .es-cats button:hover{color:var(--es-text)}
${R} .es-cats .es-sw{width:10px;height:10px;border-radius:50%}
${R} .es-cats button[aria-pressed=true]{background:var(--es-accent);color:var(--es-accent-fg);border-color:var(--es-accent)}
${R} .es-legend{display:flex;flex-wrap:wrap;gap:6px 18px;margin:-4px 0 14px;color:var(--es-muted);font-size:.86em}
${R} .es-legend span{display:inline-flex;align-items:center;gap:.45em}
${R} .es-sw{width:14px;height:14px;border-radius:3px;background:var(--es-ev-bg);border:1px solid rgba(127,127,127,.35);display:inline-block}
${R} .es-title{font-family:var(--es-hfont);font-size:1.9em;font-weight:800;margin-bottom:12px;color:var(--es-text)}
${R} .es-day{margin-top:22px}${R} .es-day:first-of-type{margin-top:6px}
${R} .es-day-title{font-family:var(--es-hfont);font-size:1.45em;font-weight:900;color:var(--es-day);text-transform:${upper};margin-bottom:8px;line-height:1.15}
${R} .es-day-title .es-sep{opacity:.9;margin:0 .25em}
${R} .es-notes{color:var(--es-muted);font-size:.92em;margin-bottom:10px}
${R} .es-notes div{margin-bottom:2px}
${R} .es-scroll{overflow-x:auto;overscroll-behavior-x:contain;border:1px solid var(--es-border);border-radius:calc(var(--es-radius) + 4px);background:var(--es-surface);padding:var(--es-gap);scrollbar-width:thin}
${R} .es-grid{display:grid;gap:var(--es-gap);min-width:min-content;grid-template-columns:var(--es-cols)}
${R} .es-cell.es-r{display:none}
${R}.es-tr .es-grid{grid-template-columns:var(--es-cols-r)}${R}.es-tr .es-cell.es-r{display:flex}
${R} .es-cell{border-radius:var(--es-radius);display:flex;align-items:center;justify-content:center;text-align:center;padding:.55em .7em;min-width:0}
${R} .es-head{background:var(--es-head-bg);color:var(--es-head-fg);font-family:var(--es-hfont);font-weight:800;font-size:.85em;letter-spacing:.06em;text-transform:${upper};justify-content:flex-start;text-align:left;min-height:48px}
${R} .es-time{background:var(--es-time-bg);color:var(--es-time-fg);font-weight:800;font-size:.85em;flex-direction:column;position:sticky;z-index:2;line-height:1.2}
${R} .es-time.es-l{left:0}${R} .es-time.es-r{position:static}
${R} .es-corner{background:var(--es-head-bg);position:sticky;z-index:3}${R} .es-corner.es-l{left:0}${R} .es-corner.es-r{position:static}
${R} .es-empty{background:var(--es-empty)}
${R} .es-ev{background:var(--es-ev-bg,${c.defaultEvent});color:var(--es-ev-fg,${autoTextColor(c.defaultEvent)});flex-direction:column;gap:.2em;z-index:1;overflow-wrap:anywhere}
${R} .es-ev-title{font-weight:700;font-size:1.02em}
${R} .es-ev-people{font-weight:700;font-size:.9em;letter-spacing:.01em}
${R} .es-ev-time{opacity:.85;font-size:.82em;font-weight:700}
${R} .es-ev-details{font-style:italic;font-weight:400;opacity:.78;font-size:.84em;line-height:1.35}
${R} .es-ev-loc{font-weight:800;font-size:.8em;letter-spacing:.05em;text-transform:uppercase;display:inline-flex;gap:.35em;align-items:center;margin-top:.15em}
${R}[data-view=grid] .es-list,${R}[data-view=list] .es-grid-wrap{display:none}
${R} .es-list{display:flex;flex-direction:column;gap:8px}
${R} .es-li{display:grid;grid-template-columns:minmax(78px,max-content) 1fr;gap:10px;align-items:stretch}
${R} .es-li-time{background:var(--es-time-bg);color:var(--es-time-fg);border-radius:var(--es-radius);padding:.6em .7em;font-weight:800;font-size:.85em;text-align:center;display:flex;flex-direction:column;justify-content:center;line-height:1.25}
${R} .es-li-time span{font-weight:600;opacity:.8}
${R} .es-li-card{background:var(--es-ev-bg,${c.defaultEvent});color:var(--es-ev-fg,${autoTextColor(c.defaultEvent)});border-radius:var(--es-radius);padding:.7em .9em;display:flex;flex-direction:column;gap:.2em;overflow-wrap:anywhere}
${R} .es-li-rooms{font-size:.78em;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.75}
${R} .es-li-empty{color:var(--es-muted);padding:1em;text-align:center;border:1px dashed var(--es-border);border-radius:var(--es-radius)}
${R}.es-click [data-es-ev]:not([data-es-rem]),${R}.es-click [data-es-li]:not([data-es-rem]){cursor:pointer}
${R}.es-click .es-ev:not(.es-rem):hover,${R}.es-click .es-li:not(.es-rem):hover .es-li-card{filter:brightness(1.08)}
${R} .es-ev-title .es-ic{width:.95em;height:.95em;margin-right:.3em;vertical-align:-.1em;opacity:.8}
${R} [data-es-ev]:focus-visible,${R} [data-es-li]:focus-visible{outline:2px solid var(--es-accent);outline-offset:2px}
${R} .es-dlg{width:min(560px,calc(100vw - 24px));max-height:min(86vh,760px);margin:auto;padding:0;border:1px solid var(--es-border);border-radius:calc(var(--es-radius) * 2 + 4px);background:${c.background};color:var(--es-text);font-family:var(--es-font);font-size:${st.baseFontSize}px;line-height:1.4;box-shadow:0 24px 70px rgba(0,0,0,.5);overflow:auto;overscroll-behavior:contain}
${R} .es-dlg::backdrop{background:rgba(0,0,0,.6);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
${R} .es-dlg-x{position:absolute;top:12px;right:12px;z-index:1;width:36px;height:36px;justify-content:center;border-radius:50%;background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.3)}
${R} .es-dlg-x:hover{background:rgba(0,0,0,.55)}
${R} .es-dlg-top{background:var(--es-ev-bg,${c.defaultEvent});color:var(--es-ev-fg,${autoTextColor(c.defaultEvent)});padding:22px 60px 20px 24px}
${R} .es-dlg-cat{font-size:.78em;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.85;margin-bottom:6px}
${R} .es-dlg-title{font-family:var(--es-hfont);font-size:1.6em;font-weight:900;line-height:1.15;text-transform:${upper};overflow-wrap:anywhere}
${R} .es-dlg-meta{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:10px;font-weight:700;font-size:.92em}
${R} .es-dlg-meta span{display:inline-flex;align-items:center;gap:.45em}
${R} .es-dlg-body{padding:18px 24px 24px;display:flex;flex-direction:column;gap:10px}
${R} .es-dlg-body:empty{display:none}
${R} .es-dlg-img{display:block;width:auto;height:auto;max-width:100%;max-height:420px;margin:0 auto;border-radius:var(--es-radius)}
${R} .es-dlg-row{display:flex;align-items:flex-start;gap:.5em;font-weight:700}${R} .es-dlg-row .es-ic{margin-top:2px;color:var(--es-accent)}
${R} .es-dlg-details{color:var(--es-muted);line-height:1.5}
${R} .es-dlg-sub{display:flex;align-items:center;gap:.5em;margin-top:8px;padding-top:14px;border-top:1px solid var(--es-border);font-size:.8em;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--es-muted)}
${R} .es-dlg-sub span{background:var(--es-accent);color:var(--es-accent-fg);border-radius:999px;padding:0 .55em;letter-spacing:0}
${R} .es-dlg-list{display:flex;flex-direction:column;gap:8px}
${R} .es-dlg-item{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;white-space:normal;text-align:left;padding:.65em .85em;border-radius:var(--es-radius);background:var(--es-surface);border:1px solid var(--es-border);border-left:5px solid var(--es-ev-bg,${c.defaultEvent});font-size:1em;font-weight:400;color:var(--es-text)}
${R} .es-dlg-item:hover{border-color:var(--es-ev-bg,${c.defaultEvent})}
${R} .es-dlg-item-t{font-weight:800}
${R} .es-dlg-item-m{color:var(--es-muted);font-size:.88em;font-weight:600}
${R} .es-dlg-item-c{font-size:.72em;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--es-muted);margin-top:2px}
${R} .es-dlg-cal{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;padding:16px 24px;border-top:1px solid var(--es-border);background:var(--es-surface)}
${R} .es-dlg-btn{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.5em;padding:.7em 1.1em;border-radius:var(--es-radius);background:var(--es-accent);color:var(--es-accent-fg);font-family:var(--es-font);font-size:.92em;font-weight:800;white-space:nowrap;text-decoration:none;flex:1 1 auto}
${R} .es-dlg-btn:hover{filter:brightness(1.1)}
${R} .es-dlg-btn:focus-visible{outline:2px solid var(--es-text);outline-offset:2px}
${R} .es-footer{margin-top:22px;text-align:center;color:var(--es-muted);font-weight:700}
@container (min-width:1024px){
${R} .es-grid{grid-template-columns:var(--es-cols-r)}
${R} .es-cell.es-r{display:flex}
}
@container (max-width:640px){
${R} .es-toolbar{gap:8px}
${R} .es-seg{width:100%}
${R} .es-day-title{font-size:1.25em}
${R}{--es-time-w:66px}
}
@media print{${R} .es-toolbar,${R} .es-cats{display:none}${R} .es-scroll{overflow:visible}}
${cats}`;
}

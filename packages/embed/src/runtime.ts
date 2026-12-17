/**
 * Interactive behaviour of an embed. Plain ES5 so it runs in any site builder,
 * scoped to one root element, no globals.
 */
export function runtimeScript(rootId: string, mobileView: string): string {
  return `(function(){
var r=document.getElementById(${JSON.stringify(rootId)});if(!r||r.__es)return;r.__es=1;
var st={view:r.getAttribute('data-view')||'grid',day:'all',cat:'all',q:''};
function all(s){return Array.prototype.slice.call(r.querySelectorAll(s));}
function tog(el,c,on){if(on)el.classList.add(c);else el.classList.remove(c);}
function apply(){
r.setAttribute('data-view',st.view);
all('[data-es-view]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-es-view')===st.view));});
all('[data-es-day]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-es-day')===st.day));});
all('[data-es-cat]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-es-cat')===st.cat));});
all('.es-day').forEach(function(s){tog(s,'es-hide',st.day!=='all'&&s.getAttribute('data-day')!==st.day);});
function ok(e){return (st.cat==='all'||e.getAttribute('data-cat')===st.cat)&&(!st.q||(e.getAttribute('data-q')||'').indexOf(st.q)>-1);}
all('[data-es-ev]').forEach(function(e){tog(e,'es-dim',!ok(e));});
all('.es-list').forEach(function(l){var n=0;
Array.prototype.slice.call(l.querySelectorAll('[data-es-li]')).forEach(function(e){var v=ok(e);tog(e,'es-hide',!v);if(v)n++;});
var em=l.querySelector('.es-li-empty');if(em)tog(em,'es-hide',n>0);});
}
r.addEventListener('click',function(ev){var t=ev.target;while(t&&t!==r&&!(t.getAttribute&&(t.hasAttribute('data-es-view')||t.hasAttribute('data-es-day')||t.hasAttribute('data-es-cat'))))t=t.parentNode;
if(!t||t===r)return;
if(t.hasAttribute('data-es-view'))st.view=t.getAttribute('data-es-view');
else if(t.hasAttribute('data-es-day'))st.day=t.getAttribute('data-es-day');
else if(t.hasAttribute('data-es-cat'))st.cat=st.cat===t.getAttribute('data-es-cat')&&st.cat!=='all'?'all':t.getAttribute('data-es-cat');
apply();});
var inp=r.querySelector('.es-search input');
if(inp)inp.addEventListener('input',function(){st.q=inp.value.trim().toLowerCase();apply();});
var mv=${JSON.stringify(mobileView)};
if(mv&&r.clientWidth&&r.clientWidth<640)st.view=mv;
apply();
})();`;
}

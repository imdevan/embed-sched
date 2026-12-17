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
var dlg=r.querySelector('.es-dlg'),dc=dlg&&dlg.querySelector('.es-dlg-c');
var det=!!(dc&&typeof dlg.showModal==='function');
if(det){r.classList.add('es-click');all('[data-es-ev],[data-es-li]').forEach(function(e){if(!e.hasAttribute('data-es-rem')){e.setAttribute('tabindex','0');e.setAttribute('role','button');}});}
function open(id){var t=null;all('template[data-es-tpl]').forEach(function(x){if(x.getAttribute('data-es-tpl')===id)t=x;});if(!t)return;
dc.innerHTML=t.innerHTML;dlg.setAttribute('data-es-cur',id);var h=dc.querySelector('.es-dlg-title');dlg.setAttribute('aria-label',h?h.textContent:'Event details');
if(!dlg.open)dlg.showModal();dlg.scrollTop=0;}
r.__esOpen=function(id){if(det)open(id);};
function ics(t){var u=URL.createObjectURL(new Blob([t.getAttribute('data-es-ics').replace(/\\r?\\n/g,'\\r\\n')],{type:'text/calendar;charset=utf-8'}));
var a=document.createElement('a');a.href=u;a.download=t.getAttribute('data-es-file')||'event.ics';a.style.display='none';document.body.appendChild(a);a.click();
setTimeout(function(){URL.revokeObjectURL(u);if(a.parentNode)a.parentNode.removeChild(a);},1500);}
function isEv(t){return det&&!t.hasAttribute('data-es-rem')&&(t.hasAttribute('data-es-ev')||t.hasAttribute('data-es-li'));}
var A=['data-es-view','data-es-day','data-es-cat','data-es-open','data-es-close','data-es-ics'];
function has(t){if(!t.getAttribute)return false;for(var i=0;i<A.length;i++)if(t.hasAttribute(A[i]))return true;return isEv(t);}
r.addEventListener('click',function(ev){var t=ev.target;
if(det&&t===dlg){dlg.close();return;}
while(t&&t!==r&&!has(t))t=t.parentNode;
if(!t||t===r)return;
if(t.hasAttribute('data-es-close')){dlg.close();return;}
if(t.hasAttribute('data-es-ics')){ics(t);return;}
if(t.hasAttribute('data-es-open')){open(t.getAttribute('data-es-open'));return;}
if(isEv(t)){open(t.getAttribute('data-id'));return;}
if(t.hasAttribute('data-es-view'))st.view=t.getAttribute('data-es-view');
else if(t.hasAttribute('data-es-day'))st.day=t.getAttribute('data-es-day');
else if(t.hasAttribute('data-es-cat'))st.cat=st.cat===t.getAttribute('data-es-cat')&&st.cat!=='all'?'all':t.getAttribute('data-es-cat');
apply();});
r.addEventListener('keydown',function(ev){var t=ev.target;if((ev.key==='Enter'||ev.key===' ')&&t&&t.getAttribute&&isEv(t)){ev.preventDefault();open(t.getAttribute('data-id'));}});
var inp=r.querySelector('.es-search input');
if(inp)inp.addEventListener('input',function(){st.q=inp.value.trim().toLowerCase();apply();});
var mv=${JSON.stringify(mobileView)};
if(mv&&r.clientWidth&&r.clientWidth<640)st.view=mv;
apply();
})();`;
}

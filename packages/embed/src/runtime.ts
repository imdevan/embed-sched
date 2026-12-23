/**
 * Interactive behaviour of an embed. Plain ES5 so it runs in any site builder,
 * scoped to one root element, no globals.
 */
export function runtimeScript(rootId: string, mobileView: string): string {
  return `(function(){
var r=document.getElementById(${JSON.stringify(rootId)});if(!r||r.__es)return;r.__es=1;
var st={view:r.getAttribute('data-view')||'grid',day:'all',cats:[],q:''};
function all(s,p){return Array.prototype.slice.call((p||r).querySelectorAll(s));}
function tog(el,c,on){if(on)el.classList.add(c);else el.classList.remove(c);}
function picked(c){return c==='all'?!st.cats.length:st.cats.indexOf(c)>-1;}
function pick(c){var i=st.cats.indexOf(c);if(c==='all')st.cats=[];else if(i>-1)st.cats.splice(i,1);else st.cats.push(c);}
function ok(e){return (!st.cats.length||picked(e.getAttribute('data-cat')))&&(!st.q||(e.getAttribute('data-q')||'').indexOf(st.q)>-1);}
function area(e,r1,c1,r2,c2){e.style.gridArea=(r1+2)+'/'+(c1+2)+'/'+(r2+2)+'/'+(c2+2);}
function layout(g){
var evs=[],used={},i,j,k;
all('[data-es-ev]',g).forEach(function(e){var v=ok(e);tog(e,'es-hide',!v);if(!v)return;
var p=e.getAttribute('data-g').split(',').map(Number);evs.push({e:e,p:p});used[p[0]]=used[p[2]]=1;});
var b=Object.keys(used).map(Number).sort(function(x,y){return x-y;}),n=Math.max(0,b.length-1),row={},occ=[];
b.forEach(function(x,y){row[x]=y;});
all('[data-r]',g).forEach(function(t){var x=row[t.getAttribute('data-r')],v=x!==undefined&&x<n;tog(t,'es-hide',!v);if(v){t.style.gridRowStart=x+2;t.style.gridRowEnd=x+3;}});
for(i=0;i<n;i++)occ.push([]);
evs.forEach(function(o){var p=o.p,a=row[p[0]],z=row[p[2]];area(o.e,a,p[1],z,p[3]);for(i=a;i<z;i++)for(j=p[1];j<p[3];j++)occ[i][j]=1;});
all('.es-empty',g).forEach(function(x){g.removeChild(x);});
var cols=all('.es-head',g).length;
for(i=0;i<n;i++)for(j=0;j<cols;j=k){k=j+1;if(occ[i][j])continue;while(k<cols&&!occ[i][k])k++;
var c=document.createElement('div');c.className='es-cell es-empty';area(c,i,j,i+1,k);g.appendChild(c);}
if(n)g.style.gridTemplateRows='auto repeat('+n+',minmax(var(--es-row),auto))';
}
function apply(){
r.setAttribute('data-view',st.view);
all('[data-es-view]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-es-view')===st.view));});
all('[data-es-day]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-es-day')===st.day));});
all('[data-es-cat]').forEach(function(b){b.setAttribute('aria-pressed',String(picked(b.getAttribute('data-es-cat'))));});
all('.es-day').forEach(function(s){tog(s,'es-hide',st.day!=='all'&&s.getAttribute('data-day')!==st.day);});
all('.es-grid').forEach(layout);
all('.es-day').forEach(function(d){var n=0;
all('[data-es-li]',d).forEach(function(e){var v=ok(e);tog(e,'es-hide',!v);if(v)n++;});
var em=d.querySelector('.es-li-empty'),g=d.querySelector('.es-grid-wrap');if(em)tog(em,'es-hide',n>0);if(g)tog(g,'es-hide',!n);});
}
var dlg=r.querySelector('.es-dlg'),dc=dlg&&dlg.querySelector('.es-dlg-c');
var det=!!(dc&&typeof dlg.showModal==='function');
if(det){r.classList.add('es-click');all('[data-es-ev],[data-es-li]').forEach(function(e){if(!e.hasAttribute('data-es-rem')){e.setAttribute('tabindex','0');e.setAttribute('role','button');}});}
function open(id){var t=null;all('template[data-es-tpl]').forEach(function(x){if(x.getAttribute('data-es-tpl')===id)t=x;});if(!t)return;
dc.innerHTML=t.innerHTML;all('.es-dlg-img',dc).forEach(function(m){m.onerror=function(){if(m.parentNode)m.parentNode.removeChild(m);};});dlg.setAttribute('data-es-cur',id);var h=dc.querySelector('.es-dlg-title');dlg.setAttribute('aria-label',h?h.textContent:'Event details');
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
else if(t.hasAttribute('data-es-cat'))pick(t.getAttribute('data-es-cat'));
apply();});
r.addEventListener('keydown',function(ev){var t=ev.target;if((ev.key==='Enter'||ev.key===' ')&&t&&t.getAttribute&&isEv(t)){ev.preventDefault();open(t.getAttribute('data-id'));}});
var inp=r.querySelector('.es-search input');
if(inp)inp.addEventListener('input',function(){st.q=inp.value.trim().toLowerCase();apply();});
var mv=${JSON.stringify(mobileView)};
if(mv&&r.clientWidth&&r.clientWidth<640)st.view=mv;
apply();
})();`;
}

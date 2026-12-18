new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
addEventListener('DOMContentLoaded',()=>{
const R=document.documentElement,site=R.dataset.site;
const $=id=>document.getElementById(id);
const load=k=>{try{return JSON.parse(localStorage.getItem(site+'-'+k))||{}}catch(e){return {}}};
const save=(k,v)=>{try{localStorage.setItem(site+'-'+k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

/* drawer */
const side=$('side'),mq=matchMedia('(max-width:1023px)'),mb=$('menu');
const sync=()=>{if(side)side.inert=mq.matches&&!document.body.classList.contains('open')};
mq.addEventListener('change',sync);sync();
const closeNav=()=>{if(!document.body.classList.contains('open'))return;document.body.classList.remove('open');mb?.setAttribute('aria-expanded','false');sync();mb?.focus()};
mb?.addEventListener('click',()=>{const o=document.body.classList.toggle('open');mb.setAttribute('aria-expanded',String(o));sync();if(o)side.querySelector('.ni[aria-current]')?.focus()});
document.querySelector('.scrim')?.addEventListener('click',closeNav);

/* learned pages + progress */
let L=load('learned'),P=load('practice');
const QN=+(document.querySelector('.prow[data-n]')?.dataset.n||0);
const paint=()=>{
  const items=[...document.querySelectorAll('.ni[data-learn]')];
  const n=items.filter(a=>L[a.dataset.p]).length,t=items.length;
  items.forEach(a=>a.classList.toggle('done',!!L[a.dataset.p]));
  document.querySelectorAll('.js-pbar').forEach(e=>e.style.width=(t?100*n/t:0)+'%');
  document.querySelectorAll('.js-pnum').forEach(e=>e.textContent=n+'/'+t);
  document.querySelectorAll('.js-ptxt').forEach(e=>e.textContent=n+' din '+t+' pagini învățate');
  document.querySelectorAll('.learn').forEach(b=>{const d=!!L[b.dataset.p];b.setAttribute('aria-pressed',String(d));b.querySelector('span').textContent=d?'Învățată':'Marchează ca învățată'});
  document.querySelectorAll('.prow[data-learn]').forEach(a=>{const d=!!L[a.dataset.p];a.classList.toggle('done',d);a.querySelector('.pill').textContent=d?'Învățată':'De citit'});
  const pr=document.querySelector('.prow[data-n]');
  if(pr){const ok=Object.values(P).filter(v=>v==='ok').length;pr.querySelector('.pill').textContent=ok+'/'+QN+' stăpânite';pr.classList.toggle('done',QN>0&&ok===QN)}
};
document.querySelectorAll('.learn').forEach(b=>b.addEventListener('click',()=>{const p=b.dataset.p;L[p]=!L[p];save('learned',L);paint()}));
paint();

/* countdown */
const t0=Date.parse(R.dataset.start),t1=Date.parse(R.dataset.end);
const fmt=ms=>{const m=Math.floor(ms/6e4),d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60;
  if(d>0)return 'în '+d+(d===1?' zi':' zile')+', '+h+(h===1?' oră':' ore');
  if(h>0)return 'în '+h+' h '+mi+' min';return 'în '+mi+' min'};
const tick=()=>{const now=Date.now();document.querySelectorAll('[data-cd]').forEach(e=>{const a=Date.parse(e.dataset.start||R.dataset.start),b=Date.parse(e.dataset.end||R.dataset.end);e.textContent=now<a?fmt(a-now):now<b?'acum':'a avut loc'})};
if(t0){tick();setInterval(tick,30000)}

/* hub cards */
document.querySelectorAll('.hcard[data-s]').forEach(c=>{const s=c.dataset.s;const rd=k=>{try{return JSON.parse(localStorage.getItem(s+'-'+k))||{}}catch(e){return {}}};
  const l=Object.values(rd('learned')).filter(Boolean).length,q=Object.values(rd('practice')).filter(v=>v==='ok').length,qe=c.querySelector('.js-hq'),n=+qe.dataset.n;
  const he=c.querySelector('.js-hl'),T=+he.dataset.t||8;he.textContent=Math.min(l,T)+'/'+T;c.querySelector('.js-hlb').style.width=Math.min(100,100*l/T)+'%';
  qe.textContent=q+'/'+n;c.querySelector('.js-hqb').style.width=(n?100*q/n:0)+'%'});

/* checklist */
let C=load('check');
document.querySelectorAll('.chk input[id]').forEach(i=>{i.checked=!!C[i.id];i.addEventListener('change',()=>{C[i.id]=i.checked;save('check',C)})});

/* accordion */
const oa=$('openall');
if(oa){const ds=[...document.querySelectorAll('details.fc')];const lab=()=>{oa.querySelector('span').textContent=ds.every(d=>d.open)?'Închide tot':'Deschide tot'};
  oa.addEventListener('click',()=>{const o=!ds.every(d=>d.open);ds.forEach(d=>d.open=o);lab()});ds.forEach(d=>d.addEventListener('toggle',lab))}

/* toc scroll spy */
const tl=[...document.querySelectorAll('.rail .toc a')];
if(tl.length&&'IntersectionObserver' in window){
  const hs=tl.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);
  const vis=new Map();
  const spy=new IntersectionObserver(es=>{es.forEach(e=>vis.set(e.target.id,e.isIntersecting));
    if(!hs.length)return;let cur=hs[0].id;for(const h of hs){if(h.getBoundingClientRect().top<140)cur=h.id}
    tl.forEach(a=>a.classList.toggle('on',a.hash==='#'+cur))},{rootMargin:'-80px 0px -55% 0px'});
  hs.forEach(h=>spy.observe(h));
}
document.querySelectorAll('.toc-m a').forEach(a=>a.addEventListener('click',()=>a.closest('details').open=false));

/* search */
const si=$('q'),box=$('res');let IDX=null,sel=0,hits=[];
const getIdx=()=>IDX?Promise.resolve(IDX):fetch('search.json').then(r=>r.json()).then(d=>{IDX=d.map(x=>({...x,n:norm(x.t+' '+x.x),nt:norm(x.t)}));return IDX}).catch(()=>[]);
const snip=(x,terms)=>{const nx=norm(x);let at=-1;for(const t of terms){const k=nx.indexOf(t);if(k>=0&&(at<0||k<at))at=k}
  const a=Math.max(0,at-50),s=x.slice(a,a+170);let h=esc(s);
  for(const t of terms){if(t.length<2)continue;const ns=norm(s);let out='',i=0,k;while((k=ns.indexOf(t,i))>=0){out+=esc(s.slice(i,k))+'<mark>'+esc(s.slice(k,k+t.length))+'</mark>';i=k+t.length}h=out+esc(s.slice(i));break}
  return (a>0?'… ':'')+h+(a+170<x.length?' …':'')};
const drawRes=()=>{if(!hits.length){box.innerHTML='<p>Nimic găsit.</p>';return}
  box.innerHTML=hits.map((h,i)=>'<a href="'+esc(h.u)+'"'+(i===sel?' class="on"':'')+'><small>'+esc(h.p)+'</small><b>'+esc(h.t)+'</b><span>'+snip(h.x,h.terms)+'</span></a>').join('')};
const run=()=>{const v=norm(si.value.trim());if(!v){box.hidden=true;return}
  getIdx().then(ix=>{const terms=v.split(/\s+/).filter(Boolean);
    hits=ix.filter(x=>terms.every(t=>x.n.includes(t))).map(x=>({...x,terms,s:terms.reduce((a,t)=>a+(x.nt.includes(t)?3:0)+1,0)})).sort((a,b)=>b.s-a.s).slice(0,8);
    sel=0;box.hidden=false;drawRes()})};
if(si){
  si.addEventListener('input',run);
  si.addEventListener('focus',()=>{getIdx();if(si.value.trim())run()});
  si.addEventListener('keydown',e=>{if(box.hidden)return;
    if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,hits.length-1);drawRes()}
    else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);drawRes()}
    else if(e.key==='Enter'&&hits[sel]){e.preventDefault();location.href=hits[sel].u}
    else if(e.key==='Escape'){box.hidden=true;si.blur()}});
  document.addEventListener('click',e=>{if(!e.target.closest('.search'))box.hidden=true});
}
addEventListener('keydown',e=>{
  if(e.key==='Escape')closeNav();
  const typing=e.target.closest('input,select,textarea');
  if(si&&!typing&&(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'))){e.preventDefault();si.focus()}
});

/* practice */
const qd=$('qdata');
if(qd){
  const Q=JSON.parse(qd.textContent);
  let cur=Math.max(0,Q.findIndex(q=>'#'+q.id===location.hash)),filter='all',tm=null,left=0;
  const visible=()=>Q.map((q,i)=>i).filter(i=>filter==='all'||(filter==='work'&&P[Q[i].id]==='work')||(filter==='new'&&!P[Q[i].id]));
  const stopT=()=>{clearInterval(tm);tm=null;$('tgol').textContent='Pornește cronometrul'};
  const drawT=()=>{const tot=Q[cur].sec,used=tot-left;$('tbar').style.width=Math.min(100,100*used/tot)+'%';
    const a=Math.abs(left);$('tval').textContent=(left<0?'+':'')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0');
    $('timer').classList.toggle('over',left<0)};
  const dur=s=>s>=60?Math.floor(s/60)+' min'+(s%60?' '+s%60+' s':''):s+' s';
  const list=()=>{
    const v=visible();
    $('qlist').innerHTML=v.map(i=>{const st=P[Q[i].id];return '<button type="button" class="qrow'+(i===cur?' cur':'')+(st==='ok'?' ok':st==='work'?' wk':'')+'" data-i="'+i+'"><span class="dot"></span><span class="qq">'+esc(Q[i].q)+'</span><span class="qc">'+esc(Q[i].cat)+'</span></button>'}).join('')||'<p>Nicio întrebare în filtrul ăsta.</p>';
    const ok=Q.filter(q=>P[q.id]==='ok').length,wk=Q.filter(q=>P[q.id]==='work').length;
    $('tok').textContent=ok;$('twk').textContent=wk;$('tnw').textContent=Q.length-ok-wk;
  };
  const show=()=>{
    const q=Q[cur];stopT();left=q.sec;drawT();
    $('qn').textContent='Întrebarea '+(cur+1)+' din '+Q.length;
    $('qc').textContent=q.cat;$('ql').textContent=q.lk;$('qt').textContent=q.q;
    $('qs').textContent='Răspunde cu voce tare, în engleză. Țintă: '+dur(q.sec)+'.';
    $('hints').hidden=true;$('hbl').textContent='Arată indiciile';
    $('hl').innerHTML=q.h.map(x=>'<li>'+esc(x)+'</li>').join('');
    $('hsee').innerHTML=q.see?'Detalii: <a href="'+esc(q.see[0])+'">'+esc(q.see[1])+'</a>':'';
    $('rok').setAttribute('aria-pressed',String(P[q.id]==='ok'));
    $('rwk').setAttribute('aria-pressed',String(P[q.id]==='work'));
    list();
  };
  const step=d=>{const v=visible();if(!v.length)return;let k=v.indexOf(cur);k=k<0?0:(k+d+v.length)%v.length;cur=v[k];show()};
  $('next').addEventListener('click',()=>step(1));
  $('prev').addEventListener('click',()=>step(-1));
  $('rand').addEventListener('click',()=>{const v=visible().filter(i=>i!==cur);if(v.length){cur=v[Math.floor(Math.random()*v.length)];show()}});
  $('hbtn').addEventListener('click',()=>{const h=$('hints');h.hidden=!h.hidden;$('hbl').textContent=h.hidden?'Arată indiciile':'Ascunde indiciile'});
  $('tgo').addEventListener('click',()=>{if(tm){stopT();return}$('tgol').textContent='Oprește';tm=setInterval(()=>{left--;drawT()},1000)});
  $('trs').addEventListener('click',()=>{stopT();left=Q[cur].sec;drawT()});
  const rate=v=>{const id=Q[cur].id;if(P[id]===v)delete P[id];else P[id]=v;save('practice',P);$('rok').setAttribute('aria-pressed',String(P[id]==='ok'));$('rwk').setAttribute('aria-pressed',String(P[id]==='work'));list()};
  $('rok').addEventListener('click',()=>rate('ok'));
  $('rwk').addEventListener('click',()=>rate('work'));
  $('flt').addEventListener('change',e=>{filter=e.target.value;const v=visible();if(v.length&&!v.includes(cur))cur=v[0];show()});
  $('qlist').addEventListener('click',e=>{const b=e.target.closest('.qrow');if(b){cur=+b.dataset.i;show();$('card').scrollIntoView({block:'start'})}});
  const rs=$('reset');rs.addEventListener('click',()=>{if(rs.dataset.sure){P={};save('practice',P);delete rs.dataset.sure;rs.textContent='Șterge notele';show()}else{rs.dataset.sure='1';rs.textContent='Sigur? Apasă încă o dată'}});
  addEventListener('hashchange',()=>{const k=Q.findIndex(q=>'#'+q.id===location.hash);if(k>=0){cur=k;show()}});
  addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea'))return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
  show();
}
});

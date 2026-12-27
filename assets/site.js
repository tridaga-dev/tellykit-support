'use strict';
const q = s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
function menu(open){
  q('.burger').setAttribute('aria-expanded',String(open));
  q('#links').classList.toggle('open',open);
}
q('.burger').onclick=()=>menu(!q('#links').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('click',e=>{if(!e.target.closest('.burger'))menu(false)});
const panels=all('[data-panel]');
function select(el){
  panels.forEach(b=>{
    b.setAttribute('aria-pressed',String(b===el));
    q('#feature-'+b.dataset.panel).hidden=b!==el;
  });
}
panels.forEach(b=>b.onclick=()=>select(b));
if(panels.length)select(panels[0]);
const search=q('#search');
if(search){
  const cards=all('.card'), buttons=all('[data-group]');
  const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/ютюб|ютуб/g,'youtube').replace(/айфон/g,'iphone').replace(/вай[ -]?фай|wi-fi/g,'wifi').replace(/впн/g,'vpn').replace(/скинуть|передать/g,'отправить').replace(/телевизор[а-я]*|андроид|android|google|приставк[а-я]*|\btv\b/g,' ').replace(/[^a-zа-я0-9]+/g,' ').trim();
  const tokens=s=>normalize(s).split(' ').filter(t=>t.length>=2&&!['тв','как','на','для','по','из','или','мне','через','если','чтобы','под','помогите','нужен','когда','можно','его','телефона','телефон','мой','что','без','не','это','хочу'].includes(t));
  let group='all',expanded=false;
  const dict=cards.map(c=>tokens(c.dataset.search+' '+c.textContent));
  function display(){
    const terms=tokens(search.value.trim());
    const ranked=cards.map((c,i)=>{
      const score=terms.reduce((s,t)=>s+(dict[i].some(word=>word===t)?(t==='отправить'?1:3):dict[i].some(word=>t.length>=4&&word.startsWith(t.slice(0,Math.min(t.length,5))))?2:0),0);
      return {c,score,i};
    }).filter(o=>(group==='all'||o.c.dataset.section===group)&&(!terms.length||o.score>0)).sort((a,b)=>b.score-a.score||a.i-b.i);
    const fold=group==='all'&&!terms.length;
    cards.forEach(c=>c.hidden=true);
    ranked.forEach(({c},i)=>{c.hidden=fold&&!expanded&&i>=9;q('.cards').append(c)});
    q('#count').textContent='Найдено инструкций — '+ranked.length;
    q('#nothing').hidden=ranked.length!==0;
    q('.more').hidden=!fold||expanded;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===group)));
  }
  search.oninput=display;
  buttons.forEach(b=>b.onclick=()=>{group=b.dataset.group;display()});
  q('#more').onclick=()=>{expanded=true;display();cards[9].focus({preventScroll:true})};
  display();
}
const store=q('[data-store]');
if(store)store.disabled=false;
if(store)store.onclick=async e=>{
  if(store.dataset.live){location.assign(store.dataset.store);return}
  e.preventDefault();
  if(store.dataset.loading)return;
  const msg=q('#availability');
  store.dataset.loading='1';
  msg.textContent='Проверяем доступность у Apple…';
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),8000);
  try{
    const r=await fetch('https://itunes.apple.com/lookup?id=6852886765',{referrerPolicy:'no-referrer',signal:abort.signal,credentials:'omit'});
    if(!r.ok)throw Error();
    const data=await r.json();
    if(data.results.some(a=>a.trackId===6852886765&&a.bundleId==='dev.tridaga.androidtvsetup')){
      store.dataset.live='1';
      store.firstChild.textContent='Открыть App Store ';
      msg.textContent='Доступность зависит от страны вашего Apple ID.';
      location.assign(store.dataset.store);
    }else{
      msg.textContent='Apple пока не опубликовала карточку. Проверьте позже. Оболочку для телевизора уже можно скачать отдельно.';
    }
  }catch{
    msg.textContent='Не удалось связаться с магазином. Попробуйте позже или ';
    const a=document.createElement('a');a.textContent='проверьте карточку вручную';a.href=store.dataset.store;msg.append(a,'.');
  }finally{delete store.dataset.loading;clearTimeout(timer)}
};
const checks=all('.check');
function progress(){
  const n=checks.filter(i=>i.checked).length;
  q('progress').value=n;
  all('.flow a').forEach((a,i)=>a.classList.toggle('done',checks[i].checked));
  q('#progress').textContent=n===3?'Готово · 3 из 3':n+' из 3';
}
checks.forEach(i=>i.onchange=progress);
if(checks.length){progress();window.addEventListener('pageshow',progress)}
const copy=q('.copylink');
if(copy&&navigator.clipboard){
  copy.hidden=false;
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(location.origin+location.pathname);copy.querySelector('span').textContent='Ссылка скопирована'}
    catch{copy.querySelector('span').textContent='Скопируйте адрес из браузера'}
  };
}

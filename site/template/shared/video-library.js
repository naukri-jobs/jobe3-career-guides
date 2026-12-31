(() => {
 const hub = document.querySelector('.vc');
 if (!hub) return;
 const search = hub.querySelector('#vc-search'), clear = hub.querySelector('.vc-query button');
 const sort = hub.querySelector('#vc-sort'), grid = hub.querySelector('#vc-results');
 const tabs = [...hub.querySelectorAll('[data-filter]')], status = hub.querySelector('.vc-status');
 const empty = hub.querySelector('.vc-empty');
 const feature = hub.querySelector('.vc-feature');
 const start = feature?.pathname;
 const normal = s => s.toLowerCase().replace(/[-_.,:!?/]+/g,' ').replace(/\s+/g,' ').trim();
 const rows = [...grid.children].map(card => {
   const chapters = Object.entries(JSON.parse(card.dataset.chapters));
   const text = normal([card.dataset.terms,card.innerText,...chapters.map(c=>c[1])].join(' '));
   return {card,chapters,text,seconds:Number(card.dataset.seconds),topic:card.dataset.topic};
 });
 let topic = 'all', lastSort;
 const render = (save=true) => {
   const q = normal(search.value), words = q.split(' ');
   const matches = text => words.every(w=>text.includes(w));
   const count = {all:0};
   for (const {card,text,topic:key,chapters} of rows) {
     const hit = matches(text);
     if (hit) { count.all++; count[key]=(count[key]||0)+1; }
     card.hidden = !hit || (topic!=='all' && key!==topic);
     const link = card.querySelector('.vc-match');
     const match = !card.hidden && q && chapters.find(([s,title])=>matches(normal(title)));
     link.hidden = !match;
     if (match) {
       const [seconds,title] = match;
       link.textContent = Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' · '+title+' →';
       link.href = card.querySelector('.vc-link').pathname+'?t='+seconds+'#lesson-player';
     }
   }
   if (sort.value!==lastSort) {
     const ordered = rows.slice();
     if (sort.value==='latest') ordered.sort((a,b)=>b.card.dataset.date-a.card.dataset.date);
     if (sort.value==='short'||sort.value==='long') ordered.sort((a,b)=>(a.seconds-b.seconds)*(sort.value==='short'?1:-1));
     grid.replaceChildren(...ordered.map(r=>r.card));
     lastSort = sort.value;
   }
   tabs.forEach(tab=>{
     tab.setAttribute('aria-pressed',String(tab.dataset.filter===topic));
     tab.querySelector('span').textContent = count[tab.dataset.filter]||0;
   });
   const n = count[topic]||0;
   if (feature) {
     const pick = rows.find(r=>!r.card.hidden && r.card.querySelector('.vc-link').pathname===start)
       || rows.find(r=>!r.card.hidden);
     feature.hidden = !pick;
     if (pick) {
       feature.href = pick.card.querySelector('.vc-link').href;
       feature.querySelector('strong').textContent = pick.card.querySelector('h3').textContent;
       feature.querySelector('img').src = pick.card.querySelector('img').src;
       feature.dataset.topic = pick.topic;
     }
   }
   status.textContent = n+(n===1?' video':' videos')+(q?' for “'+search.value.trim()+'”':'');
   clear.hidden = !search.value;
   empty.hidden = n>0;
   if (save) {
     const state = new URLSearchParams();
     if (topic!=='all') state.set('topic',topic);
     if (search.value) state.set('q',search.value);
     if (sort.value!=='recommended') state.set('sort',sort.value);
     const u = new URL(location.href);
     u.hash = state.toString();
     history.replaceState(history.state,'',u);
   }
 };
 function restore() {
   const params = new URLSearchParams(location.hash.slice(1));
   topic = tabs.some(t=>t.dataset.filter===params.get('topic')) ? params.get('topic') : 'all';
   search.value = (params.get('q')||'').slice(0,100);
   sort.value = ['short','long','latest'].includes(params.get('sort')) ? params.get('sort') : 'recommended';
   render(false);
 }
 restore();
 hub.querySelector('.vc-query').hidden = hub.querySelector('.vc-controls').hidden = false;
 tabs.forEach(t=>t.addEventListener('click',()=>{topic=t.dataset.filter;render()}));
 sort.addEventListener('change',()=>render());
 search.addEventListener('input',()=>render());
 clear.addEventListener('click',()=>{search.value='';render();search.focus()});
 empty.querySelector('button').addEventListener('click',()=>{
   topic='all';search.value='';sort.value='recommended';render();search.focus();
 });
 window.addEventListener('hashchange',restore);
 window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
 // Keep both contact shortcuts reachable without covering search or filters.
 const floating = document.querySelector('.jobe-float');
 if (floating) {
   const filters = hub.querySelector('.vc-filters');
   const viewport = window.visualViewport;
   const place = () => {
     if (innerWidth>1320) {floating.style.removeProperty('top');return}
     const top = viewport?.offsetTop || 0, height = viewport?.height || innerHeight;
     const half = floating.offsetHeight/2 + 16;
     let centre = top+height-half;
     const start = filters.getBoundingClientRect().top, end = sort.getBoundingClientRect().bottom;
     if (centre-half<end && centre+half>start && start-top>2*half) centre=start-half;
     const field = search.getBoundingClientRect();
     if (centre-half<field.bottom && centre+half>field.top && field.top-top>2*half) centre=field.top-half;
     floating.style.top = Math.max(top+half,centre)+'px';
   };
   place();
   window.addEventListener('scroll',place,{passive:true});
   window.addEventListener('resize',place);
   viewport?.addEventListener('resize',place);
   viewport?.addEventListener('scroll',place);
   new ResizeObserver(place).observe(hub);
 }
})();

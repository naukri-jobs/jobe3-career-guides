
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.getElementById('lookup-video'),lab=document.getElementById('lookup-demo'),studio=document.getElementById('formula-studio');
 const frame=panel.querySelector('iframe'), chapters=[...panel.querySelectorAll('[data-start]')];
 const params=new URLSearchParams(location.search),yt=params.get('utm_source')==='youtube',med=params.get('utm_medium');
 const channel=yt&&params.get('utm_campaign')==='xlookup_vs_vlookup'&&['video','comment'].includes(med)?med:
 yt||/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer)?'other':'site';
 const seen=new Set();
 function stat(event){
  if(seen.has(event))return;
  seen.add(event);
  window.sendSiteEvent?.({event:'practice',tool:'/jobe3-career-guides/online-jobs/xlookup-vs-vlookup/#lookup-demo',action:'lv_'+channel+'_'+event,automated:!!navigator.webdriver});
 }
 stat('visit');
 function play(sec){
  for(const a of chapters)a.removeAttribute('aria-current');
  const active=chapters.filter(a=>+a.dataset.start<=sec).pop();active.setAttribute('aria-current','true');
  const nav=active.closest('nav');nav.scrollTop+=active.getBoundingClientRect().top-nav.getBoundingClientRect().top;
  frame.src='https://www.youtube-nocookie.com/embed/uNyfGzSzXtU?autoplay=1&start='+sec;
  frame.scrollIntoView({block:'center'});stat('chapter')
 }
 const plain=e=>!(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey);
 chapters.forEach(a=>a.onclick=e=>{if(plain(e)){e.preventDefault();play(+a.dataset.start)}});
 if(!lab)return;
 const csv=lab.querySelector('a[download]');
 csv.addEventListener('click',()=>stat('csv'));
 lab.addEventListener('change',e=>{if(e.target.matches('select'))stat('sim');if(e.target.name==='revision-answer')stat('quiz')});
 lab.addEventListener('practice-finish',()=>stat('finish'));
 studio?.addEventListener('change',()=>stat('sim'));
 const replay=document.getElementById('lk-replay'),question=document.getElementById('lk-question');
 function refresh(){
  const sec=[127,48,176,203,127][parseInt(question.textContent,10)-1]??337;
  replay.href='https://www.youtube.com/watch?v=uNyfGzSzXtU&t='+sec+'s';
  replay.textContent='Review the concept at '+new Date(sec*1000).toISOString().slice(14,19);
  replay.onclick=e=>{if(plain(e)){e.preventDefault();play(sec)}}
 }
 new MutationObserver(refresh).observe(question,{childList:true});refresh();
 for(const link of panel.querySelectorAll('[data-try]'))link.onclick=e=>{
  const mode=link.dataset.try;
  if(/^1[34]$/.test(mode)){stat('sheet');return}
  if(!plain(e))return;
  if(mode==='csv'){e.preventDefault();csv.click();return}
  if(mode==='quiz')return;
  if(mode==='stock'||mode==='legacy'){
   studio.querySelector('[data-reset]').click();
   studio.querySelector('[data-insert]').checked=true;
   const version=studio.querySelector('[data-version]');version.selectedIndex=mode==='legacy'?1:0;
   version.dispatchEvent(new Event('change',{bubbles:true}));
  }else{
   lab.querySelector('#lk-code').value=mode==='missing'?'K99':'K07';
   lab.querySelector('#lk-return').value=mode==='left'?'A':'C';
   const dir=lab.querySelector('#lk-dir');dir.value=mode==='first'?'1':'-1';
   dir.dispatchEvent(new Event('change',{bubbles:true}))
  }
 };
});

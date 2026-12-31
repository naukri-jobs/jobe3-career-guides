
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.getElementById('sum-video'),lab=document.getElementById('sales-lab'),studio=document.getElementById('formula-studio');
 const frame=panel.querySelector('iframe'), chapters=[...panel.querySelectorAll('[data-start]')];
 const params=new URLSearchParams(location.search),yt=params.get('utm_source')==='youtube',med=params.get('utm_medium');
 const channel=yt&&params.get('utm_campaign')==='sumif_vs_sumifs'&&['video','comment'].includes(med)?med:
 yt||/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer)?'other':'site';
 const seen=new Set();
 function stat(event){
  if(seen.has(event))return;
  seen.add(event);
  window.sendSiteEvent?.({event:'practice',tool:'/jobe3-career-guides/online-jobs/sumif-vs-sumifs/#sales-lab',action:'sv_'+channel+'_'+event,automated:!!navigator.webdriver});
 }
 stat('visit');
 function play(sec){
  for(const a of chapters)a.removeAttribute('aria-current');
  const active=chapters.filter(a=>+a.dataset.start<=sec).pop();active.setAttribute('aria-current','true');
  const nav=active.closest('nav');nav.scrollTop+=active.getBoundingClientRect().top-nav.getBoundingClientRect().top;
  frame.src='https://www.youtube-nocookie.com/embed/_qBBnIdLpkA?autoplay=1&start='+sec;
  frame.scrollIntoView({block:'center'});stat('chapter')
 }
 const plain=e=>!(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey);
 chapters.forEach(a=>a.onclick=e=>{if(plain(e)){e.preventDefault();play(+a.dataset.start)}});
 if(!lab)return;
 const $=id=>document.getElementById('sl-'+id);
 for(const a of lab.querySelectorAll('a[download]'))a.addEventListener('click',()=>stat(a.download.endsWith('.xlsx')?'xlsx':'csv'));
 lab.addEventListener('change',e=>{if(e.target.matches('select'))stat('sim')});
 lab.addEventListener('click',e=>{if(e.target.matches('#sl-one,#sl-two,#sl-three'))stat('sim')});
 $('quiz').addEventListener('submit',()=>stat('quiz'),true);
 lab.addEventListener('practice-finish',()=>stat('finish'));
 studio?.addEventListener('change',()=>stat('sim'));
 const replay=document.createElement('a'),question=$('q');
 replay.id='sl-replay';$('quiz').after(replay);
 function refresh(){
  const sec=[197,241,270,270,270,197][parseInt(question.textContent,10)-1]??333;
  replay.href='https://www.youtube.com/watch?v=_qBBnIdLpkA&t='+sec+'s';
  replay.textContent='Review the concept at '+new Date(sec*1000).toISOString().slice(14,19);
  replay.onclick=e=>{if(plain(e)){e.preventDefault();play(sec)}}
 }
 new MutationObserver(refresh).observe(question,{childList:true});refresh();
 for(const link of panel.querySelectorAll('[data-try]'))link.onclick=e=>{
  const mode=link.dataset.try;
  if(mode==='5'||mode==='6'){stat('sheet');return}
  if(!plain(e)||mode==='quiz'||mode==='orders')return;
  if(mode==='xlsx'){e.preventDefault();lab.querySelector('a[download$=".xlsx"]').click();return}
  if(mode==='task'){studio.querySelector('[data-task]').click();stat('sim');return}
  $(({one:'one',paid:'two',april:'two',net:'three',both:'three'})[mode]).click();
  if(mode==='april'||mode==='both'){
   const field=$(mode==='april'?'period':'city');
   field.value=mode==='april'?'4':'All';field.dispatchEvent(new Event('change',{bubbles:true}))
  }
 };
});

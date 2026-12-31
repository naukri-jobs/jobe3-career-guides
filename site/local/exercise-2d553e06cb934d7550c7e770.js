
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.getElementById('shortcut-video'),frame=panel.querySelector('iframe'),game=document.getElementById('key-game'),pick=document.getElementById('key-pick');
 const times=[31,48,64,81,101,121,141,159,182,202,220,240,259,278,297,318],review=document.createElement('a');
 review.id='kv-review';game.querySelector('#key-prompt').before(review);
 function update(){const sec=times[+pick.value];review.textContent='Replay Q'+(+pick.value+1)+' at '+new Date(sec*1000).toISOString().slice(14,19);review.href='https://www.youtube.com/watch?v=WFWl97WpZxA&t='+sec+'s';review.dataset.start=sec}
 new MutationObserver(update).observe(pick,{childList:true});update();
 const params=new URLSearchParams(location.search),src=params.get('utm_source'),medium=params.get('utm_medium');
 const channel=src==='youtube'&&params.get('utm_campaign')==='excel_shortcuts_25'&&['video','comment'].includes(medium)?medium:src==='youtube'||/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer)?'other':'';
 const seen=new Set();
 function stat(action){if(seen.has(action))return;seen.add(action);window.sendSiteEvent?.({event:'practice',action:'kv_'+action,tool:'/jobe3-career-guides/online-jobs/excel-shortcut-keys/#key-lab',automated:!!navigator.webdriver})}
 if(channel){
  stat(channel+'_visit');
  document.getElementById('key-choices').addEventListener('click',e=>{if(e.target.closest('button'))stat(channel+'_use')},true);
  document.getElementById('key-lab').addEventListener('practice-finish',()=>stat(channel+'_finish'));
 }
 function play(e,a){
  e.preventDefault();const sec=+a.dataset.start;
  panel.querySelector('[aria-current]')?.removeAttribute('aria-current');
  [...panel.querySelectorAll('nav [data-start]')].filter(x=>+x.dataset.start<=sec).pop().setAttribute('aria-current','true');
  frame.src='https://www.youtube-nocookie.com/embed/WFWl97WpZxA?autoplay=1&start='+sec;
  frame.scrollIntoView({block:'center'});stat('chapter')
 }
 const special=e=>e.ctrlKey||e.metaKey||e.shiftKey||e.altKey;
 review.onclick=e=>{if(!special(e))play(e,review)};
 panel.onclick=e=>{
  const a=e.target.closest('a');if(!a||special(e))return;
  if(a.dataset.start!==undefined)return play(e,a);
  if(a.dataset.task!==undefined){
   e.preventDefault();document.querySelector('#worked-guide [data-task="'+a.dataset.task+'"]').click();
   if(pick.value===a.dataset.task){game.scrollIntoView();stat('task')}
  }
  if(a.dataset.find!==undefined){e.preventDefault();const d=panel.querySelector('details');d.open=true;d.querySelectorAll('[data-key]')[[0,3,5,7][+a.dataset.find]].focus();d.scrollIntoView({block:'center'})}
  if(a.dataset.key){
   e.preventDefault();const input=document.getElementById('key-query');input.value=a.dataset.key;input.dispatchEvent(new Event('input'));
   const target=[...document.querySelectorAll('#key-index .key-pair')].find(r=>r.firstElementChild.textContent.trim()===a.dataset.key);
   if(target){target.scrollIntoView({block:'center'});target.animate([{background:'#ffd198'},{background:'transparent'}],2200)}
  }
 };
});

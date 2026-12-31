
document.addEventListener('DOMContentLoaded',()=>{
 const panel=document.getElementById('typing-video'),lab=document.getElementById('english-speed');
 const frame=panel.querySelector('iframe'), chapters=[...panel.querySelectorAll('[data-start]')];
 const params=new URLSearchParams(location.search),yt=params.get('utm_source')==='youtube',med=params.get('utm_medium');
 const ref=document.referrer?new URL(document.referrer):null;
 const channel=yt&&params.get('utm_campaign')==='1_minute_typing_test'&&['video','comment'].includes(med)?med:
 ref?.origin===location.origin&&ref.pathname==='/jobe3-career-guides/watch/one-minute-typing-test/'?'lesson':
 yt||/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer)?'other':'site';
 const seen=new Set();
 function stat(event){
  if(seen.has(event))return;
  seen.add(event);
  window.sendSiteEvent?.({event:'practice',tool:'/jobe3-career-guides/remote-work/typing-test-for-data-entry/#english-speed',action:'tv_'+channel+'_'+event,automated:!!navigator.webdriver});
 }
 stat('visit');
 function play(sec){
  for(const a of chapters)a.removeAttribute('aria-current');
  const active=chapters.filter(a=>+a.dataset.start<=sec).pop();active.setAttribute('aria-current','true');
  const nav=active.closest('nav');nav.scrollTop+=active.getBoundingClientRect().top-nav.getBoundingClientRect().top;
  frame.src='https://www.youtube-nocookie.com/embed/5LdpILclPnk?autoplay=1&start='+sec;
  frame.scrollIntoView({block:'center'});stat('chapter')
 }
 const plain=e=>!(e.altKey||e.ctrlKey||e.shiftKey||e.metaKey);
 chapters.forEach(a=>a.onclick=e=>{if(plain(e)){e.preventDefault();play(+a.dataset.start)}});

 if(!lab)return;
 const input=lab.querySelector('textarea'),mode=lab.querySelector('select'),go=document.querySelector('#tv-go');
 const score=document.createElement('div');
 score.id='tv-score';score.hidden=true;
 score.innerHTML='<strong>One-minute review</strong><p role="status"></p><button type="button">Try another minute</button> · <a href="#typing-video">Review the video</a>';
 lab.after(score);
 const reset=lab.querySelectorAll('button')[1];
 function prepare(){
  if(!mode.disabled){
   lab.dispatchEvent(new Event('video-passage'));
   clearReview();
  }
  input.focus({preventScroll:true});input.scrollIntoView({block:'center'});
 }
 go.onclick=prepare;
 score.querySelector('button').onclick=()=>{stat('retry');prepare()};
 function clearReview(){score.hidden=true;go.textContent='Try 60 seconds'}
 reset.addEventListener('click',clearReview);mode.addEventListener('change',clearReview);
 lab.addEventListener('timed-start',()=>{go.textContent='Resume typing';if(mode.value==='60')stat('start')});
 lab.addEventListener('minute-result',({detail:{n,good,first}})=>{
  stat('finish');
  const gap=200-n;
  score.hidden=false;go.textContent='Try another minute';
  score.querySelector('p').textContent=n+' characters ÷ 5 = '+(n/5).toFixed(1)+' gross WPM. '+good+' of '+n+' positions matched ('+(good*100/n).toFixed(1)+'%). '+(first?'Check position '+first+' first. Repeat that word slowly, including the space after it. ':'Every position matched. ')+(gap>0?gap+' more characters would reach 40 WPM.':'You reached the 40 WPM speed target.');
  score.querySelector('a').onclick=e=>{e.preventDefault();play(first?137:174)};
 });
 panel.querySelectorAll('a[href^="/jobe3-career-guides/online-jobs/"]').forEach(a=>a.addEventListener('click',()=>stat('related')));
});

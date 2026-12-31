(() => {
  const tool='/jobe3-career-guides/online-jobs/data-entry-excel-practice-sheet/#accuracy-test';
  const watch='/jobe3-career-guides/watch/data-entry-accuracy-test/';
  const clip='_YLCtwMma-0';
  const params=new URLSearchParams(location.search);
  const ref=document.referrer ? new URL(document.referrer) : null;
  const fromYT=params.get('utm_source')==='youtube';
  const campaign=fromYT && params.get('utm_campaign')==='data_entry_accuracy_20';
  const source=campaign && params.get('utm_medium')==='comment' ? 'comment'
    : campaign && params.get('utm_medium')==='video' ? 'video'
    : ref?.origin===location.origin && ref.pathname===watch ? 'lesson'
    : fromYT || /(^|\.)(youtu\.be|youtube\.com)$/.test(ref?.hostname || '') ? 'other' : 'site';
  const seen=new Set();
  function count(action) {
    if(seen.has(action) || !window.sendSiteEvent) return;
    seen.add(action);
    window.sendSiteEvent({event:'practice',tool,action,automated:!!navigator.webdriver});
  }
  if(location.pathname===watch) {
    count('aw_visit');
    document.querySelector('.wl-cta').addEventListener('click',()=>count('aw_try'));
    document.querySelector('.wl-out').addEventListener('click',()=>count('aw_out'));
    for(const link of document.querySelectorAll('.wl-list a[data-time]'))
      link.addEventListener('click',()=>count('aw_at'+link.dataset.time));
    return;
  }

  const lab=document.getElementById('accuracy-test');
  const panel=document.getElementById('accuracy-video');
  const player=panel.querySelector('.av-player'), poster=player.firstElementChild;
  const outside=panel.querySelector('.av-out'), full=panel.querySelector('.av-full');
  const chapters=[...panel.querySelectorAll('nav a[data-av]')];
  const stat=name=>count('av_'+source+'_'+name);
  window.addEventListener('DOMContentLoaded',()=>stat('visit'));
  function stop(){
    if(!player.contains(poster))player.replaceChildren(poster);
    outside.href='https://youtu.be/'+clip;
    full.href=watch;
    chapters.forEach(a=>a.removeAttribute('aria-current'));
  }
  function replay(e){
    const a=e.target.closest('a[data-av]');
    if(!a||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    const sec=a.dataset.av;
    const selected=chapters.find(c=>c.dataset.av===sec);
    if(!selected)return;
    e.preventDefault();
    document.getElementById('entry-video')?.dispatchEvent(new Event('accuracy-pause'));
    const frame=document.createElement('iframe');
    frame.title='Data entry accuracy test · '+selected.innerText;
    frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/'+clip+'?playsinline=1&autoplay=1&start='+sec;
    player.replaceChildren(frame);
    outside.href='https://youtu.be/'+clip+'?t='+sec;
    full.href=watch+'?t='+sec;
    chapters.forEach(c=>c.removeAttribute('aria-current'));
    selected.setAttribute('aria-current','true');
    frame.focus({preventScroll:true});
    player.scrollIntoView({block:'center'});
    stat('play');stat('at'+sec);
    if(lab.contains(a))stat('replay');
  }
  panel.addEventListener('click',replay);
  lab.addEventListener('click',replay);
  document.getElementById('entry-video')?.addEventListener('entry-play',stop);
  outside.addEventListener('click',()=>stat('out'));
  full.addEventListener('click',()=>stat('lesson'));
  panel.querySelector('a[href="#accuracy-test"]').addEventListener('click',()=>{stop();stat('try')});
  lab.addEventListener('accuracy-stage',e=>{
    if(e.detail==='start'){
      document.getElementById('entry-video')?.dispatchEvent(new Event('accuracy-pause'));
      stop();
    }
    stat(e.detail);
  });
  lab.addEventListener('click',e=>{if(e.target.closest('button[data-act="next"]'))stop()});
})();

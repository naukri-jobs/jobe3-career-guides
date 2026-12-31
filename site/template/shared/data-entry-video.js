(() => {
  const panel = document.getElementById('entry-video');
  const tool = panel.dataset.tool;
  const lab = document.getElementById(tool.split('#')[1]);
  const resume = lab.id === 'resume-builder';
  const screen = panel.querySelector('.dv-screen');
  const poster = screen.firstElementChild;
  const outside = panel.querySelector('.dv-out');
  const chapters = [...panel.querySelectorAll('.dv-list a')];

  function campaign(url) {
    const p = url.searchParams;
    if (p.get('utm_source') !== 'youtube' || p.get('utm_campaign') !== 'data_entry_cv_01') return '';
    const tag = p.get('utm_content');
    return ['practice','pinned','resume','home'].includes(tag) ? tag : 'other';
  }
  function source() {
    const ref = document.referrer && new URL(document.referrer);
    const current = new URL(location.href);
    if (current.searchParams.has('utm_source')) {
      return campaign(current) || (current.searchParams.get('utm_source') === 'youtube' ? 'other' : 'site');
    }
    if (ref && ref.origin === location.origin) {
      if (campaign(ref)) return campaign(ref);
      try {
        const last = JSON.parse(sessionStorage.getItem('entry-video-source'));
        if (last && last.path === ref.pathname && Date.now() - last.at < 1800000) return last.source;
      } catch {}
    }
    return ref && /(^|\.)(youtube\.com|youtu\.be)$/.test(ref.hostname) ? 'other' : 'site';
  }
  const channel = source();
  try {
    sessionStorage.setItem('entry-video-source', JSON.stringify({path:location.pathname,source:channel,at:Date.now()}));
  } catch {}
  const seen = new Set();
  function stat(name) {
    if (seen.has(name) || !window.sendSiteEvent) return;
    seen.add(name);
    window.sendSiteEvent({event:'practice',tool,action:'dv_'+channel+'_'+name,automated:!!navigator.webdriver});
  }
  document.addEventListener('DOMContentLoaded', () => stat('visit'));
  const plain = e => !(e.altKey || e.ctrlKey || e.shiftKey || e.metaKey);
  function closePlayer() {
    screen.replaceChildren(poster);
    outside.href = poster.href;
    outside.textContent = 'Watch on YouTube ↗';
    chapters.forEach(a => a.removeAttribute('aria-current'));
  }
  panel.addEventListener('accuracy-pause', closePlayer);
  function watch(e) {
    if (!plain(e)) return;
    e.preventDefault();
    panel.dispatchEvent(new Event('entry-play'));
    const sec = e.currentTarget.dataset.sec;
    const frame = document.createElement('iframe');
    frame.title = 'BIG WINNER · Data entry practice for beginners';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/X8keWTzvOUE?autoplay=1&start='+sec;
    screen.replaceChildren(frame);
    outside.href = 'https://youtu.be/X8keWTzvOUE?t='+sec;
    const stamp = chapters.find(a => a.dataset.sec === sec).querySelector('time').textContent;
    outside.textContent = 'Open at '+stamp+' on YouTube ↗';
    chapters.forEach(a => {
      if (a.dataset.sec === sec) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    frame.focus({preventScroll:true});
    screen.scrollIntoView({block:'center'});
    stat('play');
    stat('at'+sec);
  }
  [poster,...chapters,lab.querySelector('.dv-replay')].forEach(a => a.addEventListener('click',watch));
  outside.addEventListener('click',()=>stat('out'));
  const [start,related,invoice] = panel.querySelectorAll('.dv-links a');
  start.addEventListener('click',e=>{
    if (!plain(e)) return;
    closePlayer();
    stat('try');
  });
  related.addEventListener('click',()=>stat('related'));
  invoice.addEventListener('click',()=>stat('invoice'));
  lab.addEventListener('input',e=>{
    if(e.target.matches('input:not([type=radio]),textarea')) stat('start');
  });
  if (resume) {
    lab.addEventListener('practice-finish',e=>{if(e.detail?.format==='pdf') stat('pdf')});
  } else {
    lab.addEventListener('entry-checked',e=>{
      stat('check');
      if (e.detail.perfect) stat('perfect');
    });
    lab.querySelectorAll('a[download][href$=".xlsx"]').forEach(a=>a.addEventListener('click',()=>stat('xlsx')));
  }
})();

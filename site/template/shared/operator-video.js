(() => {
  const panel = document.querySelector('#operator-video');
  if (!panel) return;
  const screen = panel.querySelector('.op-screen');
  const poster = screen.firstElementChild;
  const outside = panel.querySelector('.op-watch [data-op-out]');
  const tryLink = panel.querySelector('[data-op-try]');
  const chapters = [...panel.querySelectorAll('.op-chapters a')];
  const modal = panel.querySelector('dialog');
  const portrait = modal.querySelector('.op-portrait');
  const shortTry = modal.querySelector('[data-op-short-try]');
  const params = new URLSearchParams(location.search);
  const campaign = params.get('utm_campaign') || '';
  const fromYouTube = params.get('utm_source') === 'youtube';
  const match = /^de_interview_(main_(?:desc|dispatch|pinned)|(?:zeros|totals)_(?:desc|pinned))$/.exec(campaign);
  const source = fromYouTube ? (match ? match[1].replace('_','') : 'other')
    : (!params.has('utm_source') && /^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer) ? 'other' : 'site');
  const toggle = panel.querySelector('.op-toggle');
  const compact = window.matchMedia('(max-width: 680px)');
  function layout() {
    toggle.hidden = !compact.matches;
    toggle.setAttribute('aria-expanded', String(!compact.matches));
    toggle.nextElementSibling.hidden = compact.matches;
  }
  layout();
  compact.addEventListener('change',layout);
  toggle.addEventListener('click',()=>{
    const list = toggle.nextElementSibling;
    list.hidden = !list.hidden;
    toggle.setAttribute('aria-expanded',String(!list.hidden));
  });
  const seen = new Set();
  let lastClip = '';
  function track(metric) {
    if (!window.sendSiteEvent || seen.has(metric)) return;
    seen.add(metric);
    window.sendSiteEvent({event:'practice',tool:'/jobe3-career-guides/online-jobs/data-entry-operator-interview-questions/#operator-mock',
      action:'ov_'+source+'_'+metric,automated:!!navigator.webdriver});
  }
  document.addEventListener('DOMContentLoaded',()=>track('visit'));
  function embed(id, title, start=0) {
    const f = document.createElement('iframe');
    f.title = title;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.src = 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&start='+start;
    return f;
  }
  function stop() {
    if (poster.isConnected) return;
    screen.replaceChildren(poster);
    outside.href = poster.href;
    outside.textContent = 'Watch on YouTube ↗';
    tryLink.hidden = true;
    toggle.textContent = '9 video chapters';
    chapters.forEach(a=>a.removeAttribute('aria-current'));
  }
  function play(sec, replay) {
    const chapter = chapters.find(a=>a.dataset.opSec===sec);
    if (!chapter) return;
    const q = Number(chapter.dataset.q);
    const frame = embed('CMWWPRzEajk','Data entry mock interview · '+chapter.innerText,sec);
    screen.replaceChildren(frame);
    chapters.forEach(a=>a.removeAttribute('aria-current'));
    chapter.setAttribute('aria-current','true');
    outside.href = chapter.href;
    outside.textContent = 'YouTube · '+chapter.querySelector('time').textContent+' ↗';
    tryLink.hidden = false;
    tryLink.href = q ? '#operator-q'+q : '#operator-mock';
    tryLink.textContent = q ? 'Try question '+q+' →' : 'Try all 5 questions →';
    if (compact.matches) toggle.textContent = '9 chapters · '+chapter.querySelector('time').textContent;
    frame.focus({preventScroll:true});
    screen.scrollIntoView({block:'center'});
    lastClip='main';
    track('main');
    track('at'+sec);
    if (replay) track('replay');
  }
  modal.querySelector('button').addEventListener('click',()=>modal.close());
  modal.addEventListener('close',()=>portrait.replaceChildren());
  function short(link) {
    stop();
    const title = link.querySelector('b').textContent;
    const target = link.closest('.op-short').querySelector('a[href^="#operator-q"]');
    modal.querySelector('strong').textContent = title;
    modal.querySelector('[data-op-out]').href = link.href;
    shortTry.href = target.href;
    shortTry.textContent = target.textContent;
    portrait.replaceChildren(embed(link.pathname.split('/').pop(),title));
    modal.showModal();
    lastClip = link.dataset.opShort;
    track(lastClip);
  }
  document.addEventListener('click',e=>{
    const link = e.target.closest('a');
    if (!link || !link.closest('#operator-video,#operator-mock,#order-check,.jobe-outline') || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (link.matches('[data-op-sec]')) {
      e.preventDefault();
      play(link.dataset.opSec, !panel.contains(link));
    } else if (link.matches('[data-op-short]') && modal.showModal) {
      e.preventDefault();
      short(link);
    } else if (link.matches('[data-op-out]')) track('out');
    else if (link.matches('#order-check a[download]')) track('csv');
    else if (link.getAttribute('href')?.startsWith('#') || link===shortTry || link===tryLink) {
      if (modal.open) modal.close();
      stop();
      if (/^#operator-(mock|q[1-5])$/.test(link.hash)) track('trymock');
      if (link.hash==='#order-check') track('trydesk');
    } else if (link.matches('[data-op-related],#operator-mock .de-mark a')) track('related');
  });
  for (const [id,key] of [['operator-mock','mock'],['order-check','desk']]) {
    const lab = document.getElementById(id);
    if (!lab) continue;
    lab.addEventListener('input',()=>track(key+'start'));
    lab.addEventListener('practice-finish',event=>{
      track(key+'finish');
      if (event.detail?.perfect) track(key+'perfect');
      if (!seen.has('converted'+key)) {
        seen.add('converted'+key);
        if (lastClip) track(lastClip+key);
      }
    });
  }
})();

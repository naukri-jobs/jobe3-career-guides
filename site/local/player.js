(() => {
  const player = document.querySelector('#lesson-player');
  if (!player) return;
  const play = player.querySelector('a'), out = document.querySelector('.wl-out');
  const chapters = [...document.querySelectorAll('.wl-list a[data-time]')];
  const base = out.href, embed = player.dataset.embed;
  let frame = player.querySelector('iframe');
  let started = false;
  let current;
  function select(chapter, start) {
    const t = chapter?.dataset.time || '0';
    current = t;
    for (const item of chapters) {
      if (item === chapter) item.setAttribute('aria-current','true');
      else item.removeAttribute('aria-current');
    }
    out.href = play.href = base + (t === '0' ? '' : '&t='+t+'s');
    if (chapter) {
      const list = chapter.parentElement;
      list.scrollTop += chapter.getBoundingClientRect().top - list.getBoundingClientRect().top - 4;
    }
    if (start) {
      started = true;
      // A navigation in an existing iframe creates a second browser history
      // entry. Give each new timestamp one parent entry and a fresh frame.
      const next = frame.cloneNode(false);
      next.src = embed+'?playsinline=1&autoplay=1&start='+t;
      next.hidden = false;
      play.hidden = true;
      frame.replaceWith(next);
      frame = next;
    }
  }
  function restore() {
    const t = new URLSearchParams(location.search).getAll('t').pop();
    const chapter = chapters.find(a => a.dataset.time === t) || chapters[0];
    // A same-document hash change (e.g. Back to top) must not restart playback.
    if (current !== (chapter?.dataset.time || '0')) select(chapter, started);
  }
  restore();
  window.addEventListener('popstate',restore);
  play.addEventListener('click', e => {
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0) return;
    e.preventDefault();
    select(chapters.find(a => a.hasAttribute('aria-current')),true);
    frame.focus({preventScroll:true});
  });
  for(const a of chapters) a.addEventListener('click', e => {
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button!==0) return;
    e.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set('t',a.dataset.time);
    url.hash = 'lesson-player';
    if (url.href !== location.href) history.pushState(null,'',url);
    select(a,true);
    const rect = player.getBoundingClientRect();
    if (rect.top < 64 || rect.bottom > innerHeight) player.scrollIntoView({block:'start'});
  });
})();

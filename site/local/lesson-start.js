// Keep article players offline until a reader picks Play or a chapter.
for (const player of document.querySelectorAll('iframe[data-lesson]')) {
    const play = document.createElement('button');
    play.type = 'button';
    play.textContent = '▶  Play on YouTube · ' + player.title;
    play.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:12px;padding:1em;background:#432719;color:#fff8f2;font:600 1rem/1.6 system-ui;cursor:pointer';
    player.style.display = 'none';
    player.before(play);
    const show = () => {
        if (!player.hasAttribute('src')) return;
        observer.disconnect();
        player.style.removeProperty('display');
        play.remove();
    };
    const observer = new MutationObserver(show);
    observer.observe(player, {attributes:true, attributeFilter:['src']});
    play.addEventListener('click', () => {
        player.src = player.dataset.lesson + '?autoplay=1&playsinline=1';
        show();
        player.focus();
    });
    show();
}

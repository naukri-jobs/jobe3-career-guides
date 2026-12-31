
((group) => {
    const anchor = document.createComment('Jobe3 contacts');
    group.before(anchor);
    const viewport = window.visualViewport;
    function position() {
        if (viewport) group.style.setProperty('--contact-center', (viewport.offsetTop + viewport.height / 2) + 'px');
    }
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    position();

    // Modal dialogs make controls outside the dialog inert, regardless of z-index.
    document.addEventListener('DOMContentLoaded', () => {
        const preview = document.querySelector('dialog.jobe-image-preview');
        if (!preview) return;
        const sync = () => {
            if (preview.open) preview.append(group);
            else anchor.after(group);
        };
        new MutationObserver(sync).observe(preview, {attributes:true, attributeFilter:['open']});
        if (preview.open) sync();
    }, {once:true});
})(document.currentScript.previousElementSibling);

(() => {
    const finish = el => el.dispatchEvent(new CustomEvent('practice-finish', {bubbles: true}));
    for (const button of document.querySelectorAll('[data-pt-copy]')) {
        const container = button.parentElement;
        const message = container.querySelector('[data-message]');
        const status = container.querySelector('[data-copy-status]');
        let latest = 0;
        button.hidden = false;
        button.addEventListener('click', async () => {
            const request = ++latest;
            const text = message.textContent;
            const current = () => request === latest && message.textContent === text && button.getClientRects().length > 0;
            status.textContent = '';
            try {
                await navigator.clipboard.writeText(text);
                if (!current()) return;
                status.textContent = 'Copied. Review the details before sending.';
                finish(button);
            } catch {
                if (!current()) return;
                const selection = window.getSelection();
                const range = document.createRange();
                range.selectNodeContents(message);
                selection.removeAllRanges();
                selection.addRange(range);
                status.textContent = 'Choose Copy from the text menu or use your keyboard.';
            }
        });
    }
    const box = document.getElementById('shift-finder');
    if (!box) return;
    const controls = box.querySelector('[data-pt-controls]');
    const setup = box.querySelector('#pt-setup');
    const cases = [...box.querySelectorAll('[data-case]')];
    const announce = box.querySelector('.pt-sr');
    function refresh() {
        const key = controls.querySelector('input:checked').value + '-' + setup.value;
        for (const item of cases) {
            item.hidden = item.dataset.case !== key;
            if (item.hidden) {
                item.querySelector('details').open = false;
                item.querySelector('small').textContent = '';
            } else {
                announce.textContent = 'Suggested search: ' + item.querySelector('strong').textContent;
            }
        }
    }
    controls.addEventListener('change', refresh);
    window.addEventListener('pageshow', refresh);
    function applyShortcut() {
        if (location.hash === '#four-hour-shifts') {
            controls.querySelector('input[value="half"]').checked = true;
            refresh();
        }
    }
    applyShortcut();
    window.addEventListener('hashchange', applyShortcut);
    box.addEventListener('click', event => {
        if (event.target.closest('.pt-links a, .pt-cities a')) finish(box);
    });
    refresh();
    controls.hidden = false;
})();

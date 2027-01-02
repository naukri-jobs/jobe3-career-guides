(() => {
    if (!/^(www\.)?jobe3\.com$/.test(location.hostname) || window.jobeAdsReady) return;
    if (/^\/(?:_studio|_preview|admin\.html)(?:\/|$)/.test(location.pathname)) return;

    // Google Ads manual installation. The container ID is separate from send_to.
    window.jobeAdsReady = true;
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
    }
    const src = 'https://www.googletagmanager.com/gtm.js?id=GTM-MSHKL65D';
    if (!document.querySelector('script[src="' + src + '"]')) {
        const script = document.createElement('script');
        script.async = true;
        script.src = src;
        document.head.appendChild(script);
    }

    // Paste each action's complete Google Ads send_to value (AW-123/label).
    // Empty entries stay disabled. Confirm the account before enabling.
    const destinations = {
        apk: 'AW-18640536575/-W-MCIOopc8dEP-HwLhF',
        support: 'AW-18640536575/cZzCCIaopc8dEP-HwLhF',
        whatsapp: 'AW-18640536575/lWreCImopc8dEP-HwLhF'
    };
    const active = Object.values(destinations).filter(Boolean);
    if (!active.length || active.some(value => !/^AW-\d+\/[A-Za-z0-9_-]+$/.test(value))) return;
    const id = active[0].split('/')[0];
    if (active.some(value => !value.startsWith(id + '/')) || new Set(active).size !== active.length) return;

    const configured = window.dataLayer?.some(entry => entry?.[0] === 'config' && entry[1] === id);
    if (!configured) window.gtag('config', id);

    document.addEventListener('click', event => {
        const link = event.target instanceof Element && event.target.closest('a[data-jobe-click][href]');
        if (!link || event.defaultPrevented) return;
        const action = link.dataset.jobeClick;
        if (!Object.hasOwn(destinations, action) || !destinations[action]) return;
        window.gtag('event', 'conversion', {send_to: destinations[action]});
    });
})();

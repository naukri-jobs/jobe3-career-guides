function sendSiteEvent(data) {
    fetch('/jobe3-career-guides/_events/click', {
        method: 'POST',
        body: typeof data === 'string' ? data : JSON.stringify(data),
        credentials: 'omit',
        referrerPolicy: 'same-origin',
        keepalive: true
    }).catch(() => {});
}

function currentCampaign() {
    const params = new URLSearchParams(location.search);
    const tag = name => {
        const value = (params.get(name) || '').trim().toLowerCase();
        return /^[a-z0-9][a-z0-9_.-]{0,79}$/.test(value) ? value : '';
    };
    return {utm_source: tag('utm_source'), utm_medium: tag('utm_medium'), utm_campaign: tag('utm_campaign')};
}

function visitIds(tags) {
    const now = Date.now();
    const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), value => value.toString(16).padStart(2, '0')).join('');
    try {
        const old = JSON.parse(localStorage.getItem('jobe-site-visit') || '{}') || {};
        const changed = Object.entries(tags).some(([key, value]) => value && value !== old.campaign?.[key]);
        const currentVisit = !changed && now - old.last >= 0 && now - old.last < 30 * 60 * 1000;
        const currentVisitor = now - old.last >= 0 && now - old.last < 30 * 24 * 60 * 60 * 1000;
        const valid = id => typeof id === 'string' && /^[a-f0-9]{32}$/.test(id);
        const visit = currentVisit && valid(old.visit) ? old.visit : randomId();
        const visitor = currentVisitor && valid(old.visitor) ? old.visitor : randomId();
        const campaign = currentVisit ? old.campaign || tags : tags;
        localStorage.setItem('jobe-site-visit', JSON.stringify({visit, visitor, last: now, campaign}));
        return {visit, visitor, ...campaign};
    } catch {
        return tags;
    }
}

function trafficSource() {
    const query = new URLSearchParams(location.search);
    if (query.has('utm_source') || query.has('utm_medium') || query.has('gclid') || query.has('msclkid')) return 'campaign';
    if (!document.referrer) return 'direct';

    try {
        const referrer = new URL(document.referrer);
        if (referrer.origin === location.origin) return 'internal';
        if (/(^|\.)(google\.(?:com|co\.in|in)|bing\.com|duckduckgo\.com|yahoo\.com|search\.brave\.com)$/.test(referrer.hostname)) return 'search';
        if (/(^|\.)(facebook\.com|instagram\.com|reddit\.com|linkedin\.com|t\.me|whatsapp\.com|youtube\.com|x\.com|twitter\.com)$/.test(referrer.hostname)) return 'social';
        return 'referral';
    } catch {
        return 'direct';
    }
}

const knownCrawler = /googlebot|google-inspectiontool|googleother|adsbot-google|bingbot|applebot|yandexbot|baiduspider|duckduckbot|facebookexternalhit|telegrambot|gptbot|oai-searchbot|claudebot/i.test(navigator.userAgent);
if (!knownCrawler && !/^\/(?:_studio|_preview|admin\.html)(?:\/|$)/.test(location.pathname)) {
    const tags = currentCampaign();
    const visit = visitIds(tags);
    const page = crypto.getRandomValues(new Uint32Array(4)).join('-');
    sendSiteEvent({event: 'view', ...visit, page, source: trafficSource(), automated: navigator.webdriver === true});

    // Only the tagged guide landing page counts. Don't send destination URLs or search terms.
    // Match the same three path/campaign pairs as content_record_click().
    const guideCampaign = {
        '/jobe3-career-guides/part-time-jobs/': 'j3_in_pt_shifts',
        '/jobe3-career-guides/part-time-jobs/2-hours-work-from-home-india/': 'j3_in_pt_short',
        '/jobe3-career-guides/student-jobs/': 'j3_in_pt_students'
    }[location.pathname];
    const paidGuide = visit.visit && guideCampaign
        && tags.utm_source === 'google' && tags.utm_medium === 'cpc'
        && tags.utm_campaign === guideCampaign;
    if (paidGuide) {
        const followed = new Set();
        function followGuide(event) {
            if (!event.isTrusted || event.defaultPrevented || !(event.target instanceof Element)) return;
            if (event.type === 'auxclick' && event.button !== 1) return;
            const link = event.target.closest('main article a[href]');
            if (!(link instanceof HTMLAnchorElement) || link.closest('.jobe-breadcrumb, [data-jobe-click]') || link.hasAttribute('download')) return;
            let dest;
            try { dest = new URL(link.href, location.href); } catch { return; }
            if (!/^https?:$/.test(dest.protocol)) return;
            const kind = dest.origin === location.origin
                ? (dest.pathname !== location.pathname && dest.pathname !== '/jobe3-career-guides/' ? 'internal' : '')
                : (/(^|\.)(indeed\.com|apna\.co|unstop\.com|internshala\.com|naukri\.com)$/.test(dest.hostname) ? 'board' : '');
            if (!kind || followed.has(kind)) return;
            followed.add(kind);
            sendSiteEvent({event: 'guide_follow', visit: visit.visit, page, kind});
        }
        document.addEventListener('click', followGuide);
        document.addEventListener('auxclick', followGuide);
    }

    // Report cumulative foreground time, including restored back/forward-cache pages.
    let since = document.hidden ? null : performance.now();
    let visible = 0;
    function pause() {
        if (since === null) return;
        visible += performance.now() - since;
        since = null;
        if (visit.visit) sendSiteEvent({event: 'duration', visit: visit.visit, page, seconds: Math.floor(visible / 1000)});
    }
    function resume() {
        if (!document.hidden && since === null) since = performance.now();
    }
    document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', resume);
    document.addEventListener('click', event => {
        if (!(event.target instanceof Element)) return;
        const link = event.target.closest('a[data-jobe-click]');
        if (!link) return;
        const jobsContact = location.hostname === 'jobs.jobe3.com' || link.closest('.contacts[data-state]');
        const slot = link.closest('.jobe-float') ? 'floating' : jobsContact
            ? (link.closest('.channels') ? 'floating' : 'hero')
            : link.matches('.join_now_a_box') ? 'join'
            : link.closest('footer') ? 'footer'
            : link.closest('.jobe-connect') ? 'hero'
            : link.closest('.framer-19rtd0j-container') ? 'banner' : 'body';
        sendSiteEvent({event: link.dataset.jobeClick, slot, utm_source: visit.utm_source, utm_campaign: visit.utm_campaign});
    });
}

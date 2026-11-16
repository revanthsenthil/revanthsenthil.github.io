// Public tracking configuration; never put account passwords or API keys here.
// Set this from the website's Umami tracking snippet before publishing.
(() => {
  'use strict';
  const websiteId = 'e3359329-50db-4fc9-9516-294f4064d1c0';
  const scriptUrl = 'https://cloud.umami.is/script.js';
  const hostname = 'revanthsenthil.github.io';

  if (!websiteId || location.hostname !== hostname || location.protocol !== 'https:' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.__portfolioAnalytics) return;
  try {
    if (localStorage.getItem('umami.disabled') === '1') return;
  } catch (_) { /* Tracking must not depend on storage being available. */ }
  window.__portfolioAnalytics = true;

  // Keep page paths and referring domains, without query strings or fragments.
  window.portfolioAnalyticsBeforeSend = (_type, payload) => {
    const clean = { ...payload };
    if (clean.url) clean.url = new URL(clean.url, location.href).pathname;
    if (clean.referrer) {
      try { clean.referrer = new URL(clean.referrer).origin; }
      catch (_) { clean.referrer = ''; }
    }
    return clean;
  };

  const tracker = document.createElement('script');
  tracker.src = scriptUrl;
  tracker.async = true;
  tracker.dataset.websiteId = websiteId;
  tracker.dataset.domains = hostname;
  tracker.dataset.excludeSearch = 'true';
  tracker.dataset.excludeHash = 'true';
  tracker.dataset.doNotTrack = 'true';
  tracker.dataset.beforeSend = 'portfolioAnalyticsBeforeSend';
  document.head.appendChild(tracker);

  const trackLink = event => {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest?.('a[href]');
    if (!link || link.hasAttribute('data-analytics-ignore') || !window.umami?.track) return;
    let target;
    try { target = new URL(link.href, location.href); } catch (_) { return; }
    if (!['http:', 'https:', 'mailto:', 'tel:'].includes(target.protocol)) return;

    let kind = target.origin === location.origin ? 'internal' : 'outbound';
    let destination = target.origin + target.pathname;
    if (['mailto:', 'tel:'].includes(target.protocol)) {
      kind = 'contact';
      destination = target.protocol; // No email addresses, phone numbers, or message bodies.
    } else if (link.hasAttribute('download') || /\.(pdf|txt|zip)$/i.test(target.pathname)) {
      kind = 'download'; // A link click, not proof that the download completed.
    } else if (target.origin === location.origin && target.pathname === location.pathname && target.hash) {
      kind = 'section';
      destination = target.pathname + target.hash;
    }
    const card = link.closest('article');
    const context = card?.querySelector('h3')?.textContent ||
      (link.closest('nav') ? 'navigation' : link.closest('footer') ? 'footer' : 'page');
    const label = link.getAttribute('aria-label') || link.getAttribute('title') || link.textContent.trim() || kind;
    try {
      Promise.resolve(window.umami.track('link-click', {
        kind,
        destination: destination.slice(0, 500),
        label: label.replace(/\s+/g, ' ').slice(0, 120),
        context: context.trim().slice(0, 150)
      })).catch(() => {});
    } catch (_) { /* Analytics failures must never interrupt navigation. */ }
  };
  document.addEventListener('click', trackLink, { capture: true });
  document.addEventListener('auxclick', trackLink, { capture: true });
})();

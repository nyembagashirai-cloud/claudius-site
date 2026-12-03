'use client';

export type Attribution = {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  referrer?: string;
  landingUrl?: string;
};

const KEY = 'cc-brand-audit-attribution';

/**
 * Where did this visitor come from? Read once from the landing URL and kept
 * for the tab's session, so a visitor who arrives from an ad, scrolls, and
 * reloads is still attributed to that ad. sessionStorage only: it is cleared
 * when the tab closes and never leaves the browser except with the form.
 */
export function readAttribution(): Attribution {
  try {
    const stored = sessionStorage.getItem(KEY);
    if (stored) return JSON.parse(stored) as Attribution;
  } catch {
    /* storage unavailable: fall through to the URL */
  }

  const params = new URLSearchParams(window.location.search);
  const pick = (name: string) => params.get(name)?.slice(0, 200) || undefined;
  const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : undefined;

  const value: Attribution = {
    utmSource: pick('utm_source') ?? pick('source'),
    utmMedium: pick('utm_medium'),
    utmCampaign: pick('utm_campaign'),
    utmTerm: pick('utm_term'),
    utmContent: pick('utm_content'),
    referrer: ref?.slice(0, 500),
    landingUrl: window.location.href.slice(0, 1000),
  };

  try {
    sessionStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    /* ignore */
  }
  return value;
}

/** Anonymous counter for views and form starts. Fire and forget. */
export function trackCampaign(type: 'view' | 'start', a: Attribution) {
  const body = JSON.stringify({
    type,
    utmSource: a.utmSource,
    utmMedium: a.utmMedium,
    utmCampaign: a.utmCampaign,
  });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/brand-audit/event', new Blob([body], { type: 'application/json' }));
      return;
    }
  } catch {
    /* fall back to fetch */
  }
  fetch('/api/brand-audit/event', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(
    () => undefined,
  );
}

'use client';

import { useEffect } from 'react';
import { readAttribution, trackCampaign } from './attribution';

/** Records one anonymous page view per tab session. */
export default function ViewTracker() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem('cc-brand-audit-viewed')) return;
      sessionStorage.setItem('cc-brand-audit-viewed', '1');
    } catch {
      /* count it anyway */
    }
    trackCampaign('view', readAttribution());
  }, []);
  return null;
}

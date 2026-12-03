import Link from 'next/link';
import { DEADLINE_LABEL, brandAuditOpen } from '@/content/brand-audit';

/**
 * One quiet line under the hero while the brand audit campaign is open.
 * It removes itself after the deadline, so nothing needs to be edited then.
 */
export default function BrandAuditPromo() {
  if (!brandAuditOpen()) return null;
  return (
    <section className="wrap" data-ground="light" aria-label="Free brand audit">
      <Link href="/brand-audit" className="ba-promo">
        <span className="t-label">Free brand audit · until {DEADLINE_LABEL}</span>
        <span className="ba-promo-line">
          How strong is your brand, really? Apply <span className="arrow" aria-hidden>→</span>
        </span>
      </Link>
    </section>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db/client';
import { STATUSES, STATUS_LABEL } from '@/content/brand-audit';
import { updateApplication } from '../../actions';

export const dynamic = 'force-dynamic';

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Harare',
  dateStyle: 'medium',
  timeStyle: 'short',
});

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <p className="admin-sub" style={{ marginTop: 0, textTransform: 'uppercase', letterSpacing: '.08em', fontSize: '.72rem' }}>
        {label}
      </p>
      <p style={{ whiteSpace: 'pre-wrap', fontSize: '.95rem', lineHeight: 1.55, marginTop: 4 }}>{value || '—'}</p>
    </div>
  );
}

export default async function ApplicationDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await prisma.brandAuditApplication.findUnique({ where: { id } });
  if (!a) notFound();

  const whatsapp = a.phone.replace(/\D/g, '');

  return (
    <>
      <div className="admin-head">
        <div>
          <p className="admin-sub" style={{ marginTop: 0 }}>
            <Link href="/admin/applications">← All applications</Link>
          </p>
          <h1>{a.businessName}</h1>
          <p className="admin-sub">
            {a.industry} · received {fmt.format(a.createdAt)} Harare time
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a className="a-btn" href={`mailto:${a.email}?subject=${encodeURIComponent('Your free brand audit application')}`}>
            Email
          </a>
          {whatsapp ? (
            <a className="a-btn ghost" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          ) : null}
        </div>
      </div>

      <div className="a-grid2">
        <div>
          <div className="a-card">
            <h2>Applicant</h2>
            <Row label="Name" value={a.fullName} />
            <Row label="Role" value={a.role} />
            <Row label="Email" value={a.email} />
            <Row label="Phone / WhatsApp" value={a.phone} />
            <Row label="Location" value={a.location} />
          </div>
          <div className="a-card">
            <h2>Business</h2>
            <Row label="What they do" value={a.businessSummary} />
            <Row label="Biggest challenge" value={a.challenge} />
            <Row label="Goals for 2027" value={a.goals2027} />
            <Row label="Website" value={a.website} />
            <Row label="Social media" value={a.socialLinks} />
          </div>
        </div>

        <div>
          <form action={updateApplication} className="a-card">
            <h2>Follow-up</h2>
            <input type="hidden" name="id" value={a.id} />
            <div className="a-field">
              <label htmlFor="status">Status</label>
              <select id="status" name="status" defaultValue={a.status}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="a-field">
              <label htmlFor="notes">Internal notes</label>
              <textarea id="notes" name="notes" rows={6} defaultValue={a.notes ?? ''} />
              <span className="hint">Only visible here and in the export.</span>
            </div>
            <button type="submit" className="a-btn">
              Save
            </button>
          </form>

          <div className="a-card">
            <h2>Qualification</h2>
            <Row label="Investing in marketing support in 2027" value={a.investmentPlans} />
            <Row label="Indicative monthly budget" value={a.monthlyBudget} />
            <Row label="Heard about the campaign" value={a.heardAbout} />
            <Row label="Contact consent" value={a.contactConsent ? 'Yes' : 'No'} />
            <Row label="Marketing updates" value={a.marketingConsent ? 'Opted in' : 'Not opted in'} />
          </div>

          <div className="a-card">
            <h2>Attribution</h2>
            <Row label="utm_source" value={a.utmSource} />
            <Row label="utm_medium" value={a.utmMedium} />
            <Row label="utm_campaign" value={a.utmCampaign} />
            <Row label="utm_term / utm_content" value={[a.utmTerm, a.utmContent].filter(Boolean).join(' · ')} />
            <Row label="Referrer" value={a.referrer} />
            <Row label="Landing page" value={a.landingUrl} />
          </div>
        </div>
      </div>
    </>
  );
}

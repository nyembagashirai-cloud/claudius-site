import Link from 'next/link';
import { notificationsConfigured } from '@/lib/notify';
import { prisma } from '@/lib/db/client';
import {
  BRAND_AUDIT_CLOSES_AT,
  CAMPAIGN,
  STATUSES,
  STATUS_LABEL,
  brandAuditOpen,
  type ApplicationStatus,
} from '@/content/brand-audit';

export const dynamic = 'force-dynamic';

const fmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Harare',
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export default async function AdminApplications({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;
  const activeStatus = STATUSES.includes(status as ApplicationStatus) ? (status as ApplicationStatus) : undefined;
  const query = q?.trim() || undefined;

  const where = {
    ...(activeStatus ? { status: activeStatus } : {}),
    ...(query
      ? {
          OR: [
            { businessName: { contains: query, mode: 'insensitive' as const } },
            { fullName: { contains: query, mode: 'insensitive' as const } },
            { email: { contains: query, mode: 'insensitive' as const } },
            { industry: { contains: query, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [applications, total, byStatus, events, bySource] = await Promise.all([
    prisma.brandAuditApplication.findMany({ where, orderBy: { createdAt: 'desc' }, take: 500 }),
    prisma.brandAuditApplication.count(),
    prisma.brandAuditApplication.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.campaignEvent.groupBy({ by: ['type'], where: { campaign: CAMPAIGN }, _count: { _all: true } }),
    prisma.campaignEvent.groupBy({
      by: ['utmSource', 'type'],
      where: { campaign: CAMPAIGN },
      _count: { _all: true },
    }),
  ]);

  const statusCount = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all]));
  const eventCount = Object.fromEntries(events.map((e) => [e.type, e._count._all]));

  const sources = new Map<string, { view: number; start: number; submit: number }>();
  for (const row of bySource) {
    const key = row.utmSource || 'Direct / untagged';
    const entry = sources.get(key) ?? { view: 0, start: 0, submit: 0 };
    entry[row.type as 'view' | 'start' | 'submit'] = row._count._all;
    sources.set(key, entry);
  }
  const sourceRows = [...sources.entries()].sort((a, b) => b[1].view - a[1].view);

  const open = brandAuditOpen();
  const exportHref = `/admin/applications/export${activeStatus ? `?status=${activeStatus}` : ''}`;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Brand audit applications</h1>
          <p className="admin-sub">
            {total} received · applications {open ? 'close' : 'closed'}{' '}
            {fmt.format(new Date(BRAND_AUDIT_CLOSES_AT.getTime() - 60_000))} Harare time ·{' '}
            <Link href="/brand-audit" target="_blank" rel="noopener">
              View page ↗
            </Link>
          </p>
        </div>
        <a href={exportHref} className="a-btn">
          Export CSV{activeStatus ? ` (${STATUS_LABEL[activeStatus]})` : ''}
        </a>
      </div>

      {notificationsConfigured() ? null : (
        <p className="a-note">
          Email alerts are off. New applications are saved here but nobody is emailed. Add RESEND_API_KEY to the
          site’s environment to send an alert to {process.env.NOTIFY_TO || 'info@claudiusco.co.zw'} for each one.
        </p>
      )}

      <div className="a-grid3">
        <div className="a-card">
          <h2>Page visits</h2>
          <p className="admin-sub">{eventCount.view ?? 0} sessions</p>
        </div>
        <div className="a-card">
          <h2>Form starts</h2>
          <p className="admin-sub">{eventCount.start ?? 0} started filling it in</p>
        </div>
        <div className="a-card">
          <h2>Applications</h2>
          <p className="admin-sub">
            {eventCount.submit ?? 0} submitted
            {eventCount.view ? ` · ${(((eventCount.submit ?? 0) / eventCount.view) * 100).toFixed(1)}% of visits` : ''}
          </p>
        </div>
      </div>

      {sourceRows.length ? (
        <div className="a-card">
          <h2>By campaign source</h2>
          <table className="a-table">
            <thead>
              <tr>
                <th>utm_source</th>
                <th>Visits</th>
                <th>Starts</th>
                <th>Applications</th>
              </tr>
            </thead>
            <tbody>
              {sourceRows.map(([source, c]) => (
                <tr key={source}>
                  <td>{source}</td>
                  <td>{c.view}</td>
                  <td>{c.start}</td>
                  <td>{c.submit}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="admin-sub" style={{ marginTop: 12 }}>
            Anonymous counts. No personal data, cookies or IP addresses are recorded for visits or starts.
          </p>
        </div>
      ) : null}

      <form className="a-card" method="get" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'end' }}>
        <div className="a-field" style={{ marginBottom: 0, flex: '1 1 240px' }}>
          <label htmlFor="q">Search</label>
          <input id="q" name="q" defaultValue={query} placeholder="Business, name, email or industry" />
        </div>
        <div className="a-field" style={{ marginBottom: 0, flex: '0 1 220px' }}>
          <label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={activeStatus ?? ''}>
            <option value="">All ({total})</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]} ({statusCount[s] ?? 0})
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="a-btn">
          Filter
        </button>
        {activeStatus || query ? (
          <Link href="/admin/applications" className="a-btn ghost">
            Clear
          </Link>
        ) : null}
      </form>

      {applications.length === 0 ? (
        <div className="a-empty">{total === 0 ? 'No applications yet.' : 'Nothing matches that filter.'}</div>
      ) : (
        <div className="a-card" style={{ overflowX: 'auto' }}>
          <table className="a-table">
            <thead>
              <tr>
                <th>Received</th>
                <th>Business</th>
                <th>Contact</th>
                <th>Industry</th>
                <th>Investing 2027</th>
                <th>Source</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((a) => (
                <tr key={a.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmt.format(a.createdAt)}</td>
                  <td>
                    <Link href={`/admin/applications/${a.id}`} style={{ fontWeight: 600, color: '#075467' }}>
                      {a.businessName}
                    </Link>
                  </td>
                  <td>
                    {a.fullName}
                    <br />
                    <span className="admin-sub">{a.role}</span>
                  </td>
                  <td>{a.industry}</td>
                  <td>{a.investmentPlans ?? '—'}</td>
                  <td>{a.utmSource ?? a.heardAbout ?? '—'}</td>
                  <td>
                    <span className={`a-badge ${a.status === 'NEW' ? 'published' : 'draft'}`}>
                      {STATUS_LABEL[a.status as ApplicationStatus] ?? a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

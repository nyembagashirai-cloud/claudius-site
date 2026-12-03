import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db/client';
import { STATUSES, STATUS_LABEL, type ApplicationStatus } from '@/content/brand-audit';

export const dynamic = 'force-dynamic';

const COLUMNS: [string, (a: Awaited<ReturnType<typeof load>>[number]) => unknown][] = [
  ['Submitted (Harare time)', (a) => harare(a.createdAt)],
  ['Status', (a) => STATUS_LABEL[a.status as ApplicationStatus] ?? a.status],
  ['Full name', (a) => a.fullName],
  ['Role', (a) => a.role],
  ['Business name', (a) => a.businessName],
  ['Industry', (a) => a.industry],
  ['Email', (a) => a.email],
  ['Phone / WhatsApp', (a) => a.phone],
  ['Business description', (a) => a.businessSummary],
  ['Biggest challenge', (a) => a.challenge],
  ['Goals for 2027', (a) => a.goals2027],
  ['Website', (a) => a.website],
  ['Social media', (a) => a.socialLinks],
  ['Location', (a) => a.location],
  ['Investing in 2027', (a) => a.investmentPlans],
  ['Monthly budget', (a) => a.monthlyBudget],
  ['Heard about', (a) => a.heardAbout],
  ['Contact consent', (a) => (a.contactConsent ? 'Yes' : 'No')],
  ['Marketing consent', (a) => (a.marketingConsent ? 'Yes' : 'No')],
  ['utm_source', (a) => a.utmSource],
  ['utm_medium', (a) => a.utmMedium],
  ['utm_campaign', (a) => a.utmCampaign],
  ['utm_term', (a) => a.utmTerm],
  ['utm_content', (a) => a.utmContent],
  ['Referrer', (a) => a.referrer],
  ['Landing page', (a) => a.landingUrl],
  ['Notes', (a) => a.notes],
  ['ID', (a) => a.id],
];

function harare(d: Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Harare',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .format(d)
    .replace(',', '');
}

/** RFC 4180 quoting, plus a guard against spreadsheet formula injection. */
function cell(value: unknown) {
  let s = value == null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function load(status?: ApplicationStatus) {
  return prisma.brandAuditApplication.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'asc' },
  });
}

/**
 * CSV of every application, for Excel or Google Sheets. The proxy already
 * gates /admin; the session is checked again here because this is the one
 * route that hands over the whole lead list.
 */
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const raw = new URL(request.url).searchParams.get('status') ?? undefined;
  const status = STATUSES.includes(raw as ApplicationStatus) ? (raw as ApplicationStatus) : undefined;

  const rows = await load(status);
  const lines = [
    COLUMNS.map(([h]) => cell(h)).join(','),
    ...rows.map((a) => COLUMNS.map(([, get]) => cell(get(a))).join(',')),
  ];
  const stamp = harare(new Date()).slice(0, 10);

  // BOM so Excel opens UTF-8 (names with accents) correctly.
  return new NextResponse('﻿' + lines.join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="brand-audit-applications-${stamp}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}

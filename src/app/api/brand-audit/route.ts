import { NextResponse, after } from 'next/server';
import { Prisma } from '@prisma/client';
import { applicationSchema, fieldErrors } from '@/lib/brand-audit';
import { CAMPAIGN, brandAuditOpen } from '@/content/brand-audit';
import { notifyNewApplication } from '@/lib/notify';
import { absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

/**
 * Small per-instance throttle. Serverless instances do not share memory, so
 * this slows a single noisy client rather than guaranteeing a hard limit;
 * together with the honeypot and the timing check it keeps casual spam out.
 */
const hits = new Map<string, { count: number; reset: number }>();
function throttled(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) {
    hits.set(ip, { count: 1, reset: now + 10 * 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 6;
}

const MIN_FILL_MS = 4_000;

export async function POST(request: Request) {
  if (!brandAuditOpen()) {
    return NextResponse.json(
      { error: 'Applications for the free brand audit have now closed.', closed: true },
      { status: 410 },
    );
  }

  // Never accept an application we cannot keep. Without a database the form
  // says so instead of pretending to work.
  if (!process.env.DATABASE_URL) {
    console.error('[brand-audit] DATABASE_URL is not set; refusing to accept applications');
    return NextResponse.json(
      { error: 'Applications cannot be received right now. Please email info@claudiusco.co.zw.' },
      { status: 503 },
    );
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'unknown';
  if (throttled(ip)) {
    return NextResponse.json(
      { error: 'Too many attempts from this connection. Please wait a few minutes and try again.' },
      { status: 429 },
    );
  }

  const parsed = applicationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  const { company_url, elapsedMs, ...data } = parsed.data;

  // Bot signals: accept silently so a script learns nothing, store nothing.
  if (company_url || (elapsedMs !== undefined && elapsedMs < MIN_FILL_MS)) {
    console.info('[brand-audit] discarded a likely automated submission');
    return NextResponse.json({ ok: true });
  }

  const { prisma } = await import('@/lib/db/client');

  try {
    // Same person, same business, inside 30 minutes: treat as a resubmission
    // of the application we already hold, not a second application.
    const recent = await prisma.brandAuditApplication.findFirst({
      where: {
        email: data.email,
        businessName: { equals: data.businessName, mode: 'insensitive' },
        createdAt: { gte: new Date(Date.now() - 30 * 60_000) },
      },
      select: { id: true },
    });
    if (recent) return NextResponse.json({ ok: true, duplicate: true });

    const saved = await prisma.brandAuditApplication.create({
      data: { ...data, contactConsent: true },
      select: { id: true },
    });

    // Email the team after the response is sent, so the applicant never waits
    // on the mail provider and a mail failure can never lose an application.
    after(() => notifyNewApplication(data, absoluteUrl(`/admin/applications/${saved.id}`)));

    await prisma.campaignEvent
      .create({
        data: {
          campaign: CAMPAIGN,
          type: 'submit',
          utmSource: data.utmSource,
          utmMedium: data.utmMedium,
          utmCampaign: data.utmCampaign,
        },
      })
      .catch(() => undefined);

    return NextResponse.json({ ok: true });
  } catch (error) {
    // A retried request with the same key already landed. That is a success.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    console.error('[brand-audit] failed to store application', error);
    return NextResponse.json(
      { error: 'We could not save your application. Your answers are still here, so please try again.' },
      { status: 500 },
    );
  }
}

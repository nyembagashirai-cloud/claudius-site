import { NextResponse } from 'next/server';
import { z } from 'zod';
import { CAMPAIGN } from '@/content/brand-audit';

export const dynamic = 'force-dynamic';

const schema = z.object({
  type: z.enum(['view', 'start']),
  utmSource: z.string().trim().max(200).optional(),
  utmMedium: z.string().trim().max(200).optional(),
  utmCampaign: z.string().trim().max(200).optional(),
});

/**
 * First-party, anonymous campaign counter. Stores the event type and the UTM
 * tags only: no IP address, no cookie, no identifier. That keeps it outside
 * anything a visitor would need to consent to, and it is enough to compare
 * visits, form starts and submissions by campaign source.
 */
export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return new NextResponse(null, { status: 204 });

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new NextResponse(null, { status: 204 });

  try {
    const { prisma } = await import('@/lib/db/client');
    await prisma.campaignEvent.create({
      data: {
        campaign: CAMPAIGN,
        type: parsed.data.type,
        utmSource: parsed.data.utmSource || null,
        utmMedium: parsed.data.utmMedium || null,
        utmCampaign: parsed.data.utmCampaign || null,
      },
    });
  } catch (error) {
    console.warn('[brand-audit] could not record event', error);
  }
  return new NextResponse(null, { status: 204 });
}

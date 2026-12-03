import type { Application } from '@/lib/brand-audit';

/**
 * Team alert for each brand audit application, sent through Resend
 * (https://resend.com). Off until RESEND_API_KEY is set: without it nothing is
 * sent and nothing pretends to be. A failed send is logged and never blocks
 * the application, which is already saved by the time this runs.
 *
 *   RESEND_API_KEY   required to send
 *   NOTIFY_FROM      verified sender, e.g. "Claudius & Co. <website@claudiusco.co.zw>"
 *   NOTIFY_TO        defaults to info@claudiusco.co.zw (comma-separate for more)
 */
export function notificationsConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

type Saved = Omit<Application, 'company_url' | 'elapsedMs' | 'submissionKey'>;

export async function notifyNewApplication(a: Saved, adminUrl: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false, reason: 'not-configured' as const };

  const to = (process.env.NOTIFY_TO || 'info@claudiusco.co.zw').split(',').map((s) => s.trim()).filter(Boolean);
  const from = process.env.NOTIFY_FROM || 'Claudius & Co. Website <website@claudiusco.co.zw>';

  const rows: [string, string | undefined][] = [
    ['Name', a.fullName],
    ['Role', a.role],
    ['Business', a.businessName],
    ['Industry', a.industry],
    ['Email', a.email],
    ['Phone / WhatsApp', a.phone],
    ['Location', a.location],
    ['Website', a.website],
    ['Social media', a.socialLinks],
    ['What they do', a.businessSummary],
    ['Biggest challenge', a.challenge],
    ['Goals for 2027', a.goals2027],
    ['Investing in 2027', a.investmentPlans],
    ['Monthly budget', a.monthlyBudget],
    ['Heard about it', a.heardAbout],
    ['Marketing updates', a.marketingConsent ? 'Opted in' : 'Not opted in'],
    ['Source', [a.utmSource, a.utmMedium, a.utmCampaign].filter(Boolean).join(' / ') || undefined],
  ];
  const filled = rows.filter(([, v]) => v);

  const text = [
    `New free brand audit application: ${a.businessName}`,
    '',
    ...filled.map(([k, v]) => `${k}: ${v}`),
    '',
    `Review and update the status: ${adminUrl}`,
  ].join('\n');

  const html = `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5;color:#0A0A0A">
<p style="font-size:16px"><strong>New free brand audit application</strong></p>
<table cellpadding="6" style="border-collapse:collapse">${filled
    .map(
      ([k, v]) =>
        `<tr><td style="color:#5A6166;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v!)}</td></tr>`,
    )
    .join('')}</table>
<p><a href="${esc(adminUrl)}" style="color:#075467">Review in the website admin</a></p></div>`;

  try {
    const res = await fetch(process.env.RESEND_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to,
        reply_to: a.email,
        subject: `Brand audit application: ${a.businessName}`,
        text,
        html,
      }),
    });
    if (!res.ok) {
      console.error('[notify] Resend rejected the email', res.status, await res.text().catch(() => ''));
      return { sent: false, reason: 'rejected' as const };
    }
    return { sent: true as const };
  } catch (error) {
    console.error('[notify] could not reach Resend', error);
    return { sent: false, reason: 'unreachable' as const };
  }
}

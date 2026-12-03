import { z } from 'zod';
import { budgetOptions, heardAboutOptions, industries, investmentOptions } from '@/content/brand-audit';

const required = (label: string, max: number, min = 1) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(min, min > 1 ? `${label} needs at least ${min} characters.` : `${label} is required.`)
    .max(max, `${label} must be ${max} characters or fewer.`);

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const oneOf = (options: string[]) =>
  z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => v === undefined || options.includes(v), 'Please choose an option from the list.');

/** Accepts "example.com" as well as "https://example.com"; stores the full URL. */
const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .optional()
  .transform((v) => (v ? (/^https?:\/\//i.test(v) ? v : `https://${v}`) : undefined))
  .refine((v) => {
    if (v === undefined) return true;
    try {
      const url = new URL(v);
      return url.hostname.includes('.');
    } catch {
      return false;
    }
  }, 'Please enter a valid website address.');

const utm = z.string().trim().max(200).optional().transform((v) => (v ? v : undefined));

/**
 * The single source of truth for what an application must contain. The API
 * validates against this; the form mirrors the same rules so people see the
 * error before they press submit, but the server never trusts the browser.
 */
export const applicationSchema = z.object({
  submissionKey: z.string().trim().min(16).max(64),

  fullName: required('Full name', 120, 2),
  role: required('Job title or role', 120),
  businessName: required('Business name', 160),
  industry: z
    .string({ error: 'Industry is required.' })
    .trim()
    .refine((v) => industries.includes(v), 'Industry is required.'),
  email: z
    .string({ error: 'Email address is required.' })
    .trim()
    .toLowerCase()
    .max(200)
    .email('Please enter a valid email address.'),
  phone: required('Phone or WhatsApp number', 40, 7).refine(
    (v) => /^[+()\d\s-]{7,}$/.test(v) && v.replace(/\D/g, '').length >= 7,
    'Please enter a valid phone or WhatsApp number.',
  ),
  businessSummary: required('Business description', 2000, 10),
  challenge: required('Biggest branding or marketing challenge', 2000, 10),
  goals2027: required('Goals for 2027', 2000, 10),
  contactConsent: z.literal(true, { error: 'Please confirm that we may contact you about your application.' }),
  marketingConsent: z.boolean().default(false),

  website: optionalUrl,
  socialLinks: optional(600),
  location: optional(160),
  investmentPlans: oneOf(investmentOptions),
  monthlyBudget: oneOf(budgetOptions),
  heardAbout: oneOf(heardAboutOptions),

  utmSource: utm,
  utmMedium: utm,
  utmCampaign: utm,
  utmTerm: utm,
  utmContent: utm,
  referrer: z.string().trim().max(500).optional().transform((v) => (v ? v : undefined)),
  landingUrl: z.string().trim().max(1000).optional().transform((v) => (v ? v : undefined)),

  /** Honeypot. A real person never sees this field. */
  company_url: z.string().max(500).optional(),
  /** ms since the form rendered. Bots submit in under a second. */
  elapsedMs: z.number().int().nonnegative().optional(),
});

export type Application = z.infer<typeof applicationSchema>;

/** First error per field, keyed by field name, for the form to show inline. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/**
 * Free brand audit campaign, December 2026.
 *
 * Everything that might change between now and the deadline lives here: the
 * closing time, the copy lists and the form options. The page, the API and the
 * homepage link all read from this one file, so the form can never be open on
 * the page while the API is closed, or the other way round.
 */

export const CAMPAIGN = 'brand-audit-2027';

/**
 * Applications close after 11:59 p.m. Zimbabwe time (CAT, UTC+2, no daylight
 * saving) on 15 December 2026. Stored as the first instant they are closed.
 */
export const BRAND_AUDIT_CLOSES_AT = new Date('2026-12-16T00:00:00+02:00');

export const DEADLINE_LABEL = '15 December 2026';

export function brandAuditOpen(now: Date = new Date()) {
  return now.getTime() < BRAND_AUDIT_CLOSES_AT.getTime();
}

export const auditCovers = [
  { title: 'Identity', text: 'Brand identity and how consistently it is applied.' },
  { title: 'Message', text: 'Brand messaging and positioning.' },
  { title: 'Social', text: 'Social media presence and content.' },
  { title: 'Digital', text: 'Website and digital presence, where applicable.' },
  { title: 'Enquiry', text: 'How easily potential customers can enquire or take the next step.' },
  { title: 'Next steps', text: 'Key strengths, opportunities and recommended next steps.' },
];

export const auditProcess = [
  { step: 'APPLY', text: 'Tell us about your business and what you want to achieve.' },
  { step: 'REVIEW', text: 'Our team reviews every application and selects businesses for an audit.' },
  { step: 'DISCOVER', text: 'Selected businesses receive a focused review and feedback on opportunities for their brand.' },
];

export const industries = [
  'Agriculture',
  'Automotive & tyres',
  'Banking & financial services',
  'Construction & property',
  'Education',
  'Energy & solar',
  'FMCG & consumer goods',
  'Healthcare & pharmaceuticals',
  'Hospitality & tourism',
  'Insurance',
  'Manufacturing',
  'Media & entertainment',
  'Mining',
  'NGO & non-profit',
  'Professional services',
  'Retail',
  'Technology & telecoms',
  'Transport & logistics',
  'Other',
];

export const investmentOptions = ['Yes', 'No', 'Still deciding'];

export const budgetOptions = [
  'Under US$500',
  'US$500 to US$1,000',
  'US$1,000 to US$2,500',
  'US$2,500 to US$5,000',
  'Over US$5,000',
  'Prefer not to say',
];

export const heardAboutOptions = [
  'Facebook',
  'Instagram',
  'LinkedIn',
  'WhatsApp',
  'Google search',
  'Referral or word of mouth',
  'Claudius & Co. website',
  'Event',
  'Other',
];

export const STATUSES = [
  'NEW',
  'CONTACTED',
  'SHORTLISTED',
  'SELECTED',
  'NOT_SELECTED',
  'CLIENT',
] as const;

export type ApplicationStatus = (typeof STATUSES)[number];

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  SHORTLISTED: 'Shortlisted',
  SELECTED: 'Selected for audit',
  NOT_SELECTED: 'Not selected',
  CLIENT: 'Became a client',
};

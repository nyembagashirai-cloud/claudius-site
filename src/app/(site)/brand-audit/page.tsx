import type { Metadata } from 'next';
import Link from 'next/link';
import Media from '@/components/primitives/Media';
import Reveal from '@/components/primitives/Reveal';
import SplitLines from '@/components/primitives/SplitLines';
import ApplicationForm from '@/components/brand-audit/ApplicationForm';
import ViewTracker from '@/components/brand-audit/ViewTracker';
import {
  DEADLINE_LABEL,
  auditCovers,
  auditProcess,
  brandAuditOpen,
} from '@/content/brand-audit';
import { getSiteSettings } from '@/lib/content';

/**
 * Re-rendered every five minutes so the page swaps to its closed state soon
 * after the deadline. The API enforces the deadline to the second regardless,
 * and the form shows the closed message if it is submitted after the cut-off.
 */
export const revalidate = 300;

const title = 'Free Brand Audit 2027';
const description =
  'How strong is your brand, really? Claudius & Co. is offering free brand audits to selected Zimbabwean businesses ready to grow in 2027. Applications close 15 December 2026.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/brand-audit' },
  openGraph: {
    type: 'website',
    title: 'How strong is your brand, really? | Free Brand Audit by Claudius & Co.',
    description,
    url: '/brand-audit',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'How strong is your brand, really?',
    description,
  },
};

const FRAMES = [
  {
    media: {
      src: '/images/opal/shelf-facings.jpg',
      alt: 'Opal washing powder packs on a supermarket shelf',
      ratio: '4:5' as const,
      slot: 'Shelf',
    },
    note: 'Shelf presence',
  },
  {
    media: {
      src: '/images/medtech/roadshow-promoters.jpg',
      alt: 'Brand promoters at a consumer roadshow',
      ratio: '4:5' as const,
      slot: 'Roadshow',
    },
    note: 'In the street',
  },
  {
    media: {
      src: '/images/medtech/eilts-still-life.jpg',
      alt: 'E.IL.T’s perfume bottles in a styled still life',
      ratio: '4:5' as const,
      slot: 'Packaging',
    },
    note: 'On the pack',
  },
];

export default async function BrandAuditPage() {
  const open = brandAuditOpen();
  // Only offer the form when applications can actually be stored.
  const accepting = open && Boolean(process.env.DATABASE_URL);
  const site = await getSiteSettings();

  return (
    <>
      <ViewTracker />

      {/* ---------------------------------------------------------- HERO */}
      <section className="ba-hero wrap" data-ground="light">
        <div className="ba-hero-top">
          <p className="t-label text-teal-700">Free brand audit · 2027</p>
          <p className="t-label ba-deadline">
            {open ? <>Applications close {DEADLINE_LABEL}</> : <>Applications closed {DEADLINE_LABEL}</>}
          </p>
        </div>

        <SplitLines
          as="h1"
          immediate
          className="ba-headline"
          lines={['HOW STRONG IS', 'YOUR BRAND,', <span key="r" className="text-teal-700">REALLY?</span>]}
        />

        <div className="ba-hero-foot">
          <Reveal delay={260} className="ba-hero-left">
            <p className="cta-sub">Let’s find out.</p>
            <ul className="ba-thumbs" aria-label="Examples of our work">
              {FRAMES.map((f) => (
                <li key={f.note} className="ba-thumb">
                  <Media media={f.media} fill sizes="120px" />
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={340} className="ba-hero-copy">
            <p className="t-body-l">
              Before you plan your next big move, take a closer look at how your brand is showing up.
            </p>
            <p className="t-body mt-4 text-graphite">
              Claudius &amp; Co. is offering free brand audits to selected businesses ready to strengthen
              their presence and grow in 2027.
            </p>
            {accepting ? (
              <a href="#apply" className="btn btn-primary ba-cta mt-8">
                Apply for your free brand audit <span className="arrow" aria-hidden>→</span>
              </a>
            ) : open ? null : (
              <p className="t-label mt-8 text-teal-700">Applications for this round have closed.</p>
            )}
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- COVERS */}
      <section className="ground-ink wrap ba-section" data-ground="dark">
        <div className="ba-split">
          <div>
            <p className="t-label mb-4 text-teal-300">The audit</p>
            <h2 className="t-heading-m">What we look at</h2>
          </div>
          <ol className="ba-covers">
            {auditCovers.map((c, i) => (
              <li key={c.title} className="ba-cover">
                <span className="t-index text-teal-300">{String(i + 1).padStart(2, '0')}</span>
                <span>{c.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* -------------------------------------------------- WHO + HOW */}
      <section className="wrap ba-section" data-ground="light">
        <div className="ba-split">
          <div>
            <p className="t-label mb-4 text-teal-700">Who should apply</p>
            <h2 className="t-heading-m max-w-[18ch]">Brands already in market, ready to grow</h2>
          </div>
          <p className="t-body-l">
            Businesses and organisations in Zimbabwe that already have a product or service on the market,
            have an existing brand presence and want to grow, reposition or improve their marketing in 2027.
          </p>
        </div>

        <div className="ba-split mt-[clamp(56px,9vh,104px)]">
          <div>
            <p className="t-label mb-4 text-teal-700">How it works</p>
            <h2 className="t-heading-m">Three steps</h2>
          </div>
          <div>
            <ol className="ba-steps">
              {auditProcess.map((p, i) => (
                <li key={p.step} className="ba-step">
                  <span className="t-index text-graphite">{String(i + 1).padStart(2, '0')}</span>
                  <span className="ba-step-word">{p.step.charAt(0) + p.step.slice(1).toLowerCase()}</span>
                  <span className="t-body text-graphite">{p.text}</span>
                </li>
              ))}
            </ol>
            <p className="ba-note">
              Applying does not guarantee selection. Our team reviews every application and chooses a limited
              number of businesses for a full audit.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------- APPLY */}
      <section
        id="apply"
        className="wrap ba-section bg-teal-700 text-white"
        data-ground="dark"
        aria-labelledby="apply-heading"
      >
        {open && !accepting ? (
          <div className="ba-closed">
            <p className="t-label mb-5 text-teal-100">Free brand audit · 2027</p>
            <h2 id="apply-heading" className="t-display-l max-w-[14ch]">
              APPLICATIONS OPEN SOON.
            </h2>
            <p className="t-body-l mt-8 max-w-[50ch] text-white/85">
              In the meantime, email{' '}
              <a href={`mailto:${site.email}`} className="text-white underline underline-offset-4">
                {site.email}
              </a>{' '}
              to register your interest.
            </p>
          </div>
        ) : open ? (
          <>
            <p className="t-label mb-5 text-teal-100">Apply by {DEADLINE_LABEL}</p>
            <SplitLines
              as="h2"
              className="t-display-l"
              lines={['SEE YOUR BRAND', <span key="c" className="text-teal-100">CLEARLY.</span>]}
            />
            <span id="apply-heading" className="sr-only">Apply for your free brand audit</span>
            <Reveal delay={160}>
              <p className="t-body mb-[clamp(32px,5vh,56px)] mt-5 max-w-[52ch] text-white/85">
                It takes about five minutes. Applications close at 11:59 p.m. on {DEADLINE_LABEL}, Zimbabwe time.
              </p>
            </Reveal>
            <div className="ba-apply">
              <ApplicationForm />
            </div>
          </>
        ) : (
          <div className="ba-closed">
            <p className="t-label mb-5 text-teal-100">Free brand audit · 2027</p>
            <h2 id="apply-heading" className="t-display-l max-w-[14ch]">
              APPLICATIONS HAVE CLOSED.
            </h2>
            <p className="t-body-l mt-8 max-w-[50ch] text-white/85">
              Applications for the free brand audit closed at 11:59 p.m. on {DEADLINE_LABEL}. Thank you to
              everyone who applied. Our team is reviewing applications and will be in touch.
            </p>
            <p className="t-body-l mt-6 max-w-[50ch] text-white/85">
              Still want to talk about your brand?{' '}
              <Link href="/contact" className="text-white underline underline-offset-4">
                Start a conversation
              </Link>{' '}
              or email{' '}
              <a href={`mailto:${site.email}`} className="text-white underline underline-offset-4">
                {site.email}
              </a>
              .
            </p>
          </div>
        )}
      </section>
    </>
  );
}

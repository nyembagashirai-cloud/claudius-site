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
          <Reveal delay={260}>
            <p className="cta-sub">Let’s find out.</p>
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

        <ul className="ba-frames" aria-label="Where a brand shows up">
          {FRAMES.map((f, i) => (
            <Reveal as="li" key={f.note} delay={420 + i * 90} className="ba-frame">
              <div className="ba-frame-media">
                <Media media={f.media} fill sizes="(max-width: 700px) 46vw, 26vw" priority={i === 0} />
                <span className="ph-corner tl" aria-hidden />
                <span className="ph-corner br" aria-hidden />
              </div>
              <p className="t-index ba-frame-note">
                {String(i + 1).padStart(2, '0')} · {f.note}
              </p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------- COVERS */}
      <section className="ground-ink wrap py-[var(--section)]" data-ground="dark">
        <p className="t-label mb-5 text-teal-300">What the audit covers</p>
        <SplitLines className="t-display-xl max-w-[14ch]" lines={['SIX THINGS', 'WE LOOK AT.']} />
        <ol className="ba-covers">
          {auditCovers.map((c, i) => (
            <Reveal as="li" key={c.title} delay={i * 60} className="ba-cover">
              <span className="t-index text-teal-300">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="ba-cover-title">{c.title}</h3>
              <p className="t-body text-white/75">{c.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* -------------------------------------------------- WHO + HOW */}
      <section className="wrap py-[var(--section)]" data-ground="light">
        <div className="ba-who">
          <div>
            <p className="t-label mb-5 text-teal-700">Who should apply</p>
            <SplitLines className="t-display-l max-w-[15ch]" lines={['BRANDS ALREADY', 'IN MARKET,', 'READY TO GROW.']} />
          </div>
          <Reveal className="ba-who-copy">
            <p className="t-body-l">
              Businesses and organisations in Zimbabwe that already have a product or service on the market,
              have an existing brand presence and want to grow, reposition or improve their marketing in 2027.
            </p>
          </Reveal>
        </div>

        <p className="t-label mb-6 mt-[clamp(72px,12vh,150px)] text-teal-700">How it works</p>
        <ol className="approach-list">
          {auditProcess.map((p, i) => (
            <li key={p.step} className="approach-row">
              <span className="t-index text-graphite">{String(i + 1).padStart(2, '0')}</span>
              <span className="approach-word">{p.step}</span>
              <span className="approach-note t-body">{p.text}</span>
            </li>
          ))}
        </ol>
        <Reveal>
          <p className="ba-note">
            Applying does not guarantee selection. Our team reviews every application and chooses a limited
            number of businesses for a full audit.
          </p>
        </Reveal>
      </section>

      {/* ---------------------------------------------------- APPLY */}
      <section
        id="apply"
        className="wrap scroll-mt-0 bg-teal-700 pb-[var(--section)] pt-[var(--section)] text-white"
        data-ground="dark"
        aria-labelledby="apply-heading"
      >
        {open && !accepting ? (
          <div className="ba-closed">
            <p className="t-label mb-5 text-teal-100">Free brand audit · 2027</p>
            <h2 id="apply-heading" className="t-display-xl max-w-[14ch]">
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
              className="t-display-xl"
              lines={['SEE YOUR BRAND', <span key="c" className="text-teal-100">CLEARLY.</span>]}
            />
            <span id="apply-heading" className="sr-only">Apply for your free brand audit</span>
            <Reveal delay={160}>
              <p className="t-body-l mb-[clamp(40px,7vh,80px)] mt-6 max-w-[52ch] text-white/85">
                Tell us about your business and where you want it to go in 2027. It takes about five minutes.
                Applications close at 11:59 p.m. on {DEADLINE_LABEL}, Zimbabwe time.
              </p>
            </Reveal>
            <div className="ba-apply">
              <ApplicationForm />
            </div>
          </>
        ) : (
          <div className="ba-closed">
            <p className="t-label mb-5 text-teal-100">Free brand audit · 2027</p>
            <h2 id="apply-heading" className="t-display-xl max-w-[14ch]">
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

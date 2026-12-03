import { ImageResponse } from 'next/og';
import { DEADLINE_LABEL } from '@/content/brand-audit';

export const alt = 'How strong is your brand, really? Free brand audit by Claudius & Co.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Social preview for ads and shares. Same type system as the site card. */
export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#075467',
          padding: 72,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#B6E2EA', fontSize: 24, letterSpacing: 4 }}>
          <span>CLAUDIUS &amp; CO.</span>
          <span>FREE BRAND AUDIT</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', color: '#FFFFFF', fontSize: 100, lineHeight: 0.95, letterSpacing: -3 }}>
          <span>HOW STRONG</span>
          <span>IS YOUR BRAND,</span>
          <span style={{ color: '#B6E2EA' }}>REALLY?</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#FFFFFF', fontSize: 26, letterSpacing: 2 }}>
          <span>LET’S FIND OUT.</span>
          <span style={{ color: '#B6E2EA' }}>APPLY BY {DEADLINE_LABEL.toUpperCase()}</span>
        </div>
      </div>
    ),
    size,
  );
}

import { ImageResponse } from 'next/og';
import { ANSWERS } from '@/lib/catch';
import { site } from '@/lib/site';

const host = site.url.replace(/^https?:\/\//, '');

export const ogSize = { width: 1200, height: 630 };

export function ogImage(title: string, kicker: string) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#FAF6EE', padding: 72, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', fontSize: 30, color: '#555148' }}>{kicker}</div>
        <div style={{ display: 'flex', fontSize: title.length > 60 ? 64 : 78, lineHeight: 1.05, color: '#151410', fontWeight: 500, letterSpacing: -2 }}>{title}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 30, color: '#151410' }}>
          <span>Sai Prakash</span>
          <span style={{ display: 'flex', background: '#FFC528', padding: '8px 20px', borderRadius: 6 }}>{host}</span>
        </div>
      </div>
    ),
    ogSize,
  );
}

/** The challenge, small enough to try from the preview in a chat. */
export function catchImage() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#FAF6EE', color: '#151410', padding: 64, fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', fontSize: 70, lineHeight: 1.05, letterSpacing: -2 }}>One of these AI answers is wrong.</div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {ANSWERS.map((a) => <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #D3CBBD', padding: '18px 0', fontSize: 38 }}><span style={{ color: '#555148' }}>{a.question}</span><span>{a.value}</span></div>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 32 }}>
        <span>Sai Prakash</span><span style={{ display: 'flex', background: '#FFC528', padding: '10px 24px', borderRadius: 6 }}>Can you catch it?</span>
      </div>
    </div>, ogSize);
}

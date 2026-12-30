import { ImageResponse } from 'next/og';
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

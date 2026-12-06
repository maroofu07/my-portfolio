import { ImageResponse } from 'next/og';
import { site } from '@/data/site';

export const alt = 'Maroof Uddin — Java Backend Developer & Aspiring DevOps Engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#1E1E1E', color: '#D4D4D4', fontFamily: 'monospace' }}>
        <div style={{ display: 'flex', alignItems: 'center', height: 56, background: '#323233', padding: '0 28px', fontSize: 24, color: '#A0A0A0' }}>
          {site.brand}  ·  {site.windowTitle}
        </div>
        <div style={{ display: 'flex', flex: 1 }}>
          <div style={{ display: 'flex', flexDirection: 'column', width: 300, background: '#252526', padding: 28, fontSize: 24, gap: 14, color: '#A0A0A0' }}>
            <div>v MAROOF.DEV</div><div>  terminal</div><div>  about.md</div><div>  projects/</div><div>  skills/</div><div>  linux/</div><div>  devops/</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, background: '#0C0C0C', padding: '48px 56px', justifyContent: 'center' }}>
            <div style={{ display: 'flex', fontSize: 30 }}><span style={{ color: '#6A9955' }}>maroof@portfolio</span><span>:</span><span style={{ color: '#9CDCFE' }}>~</span><span>$ whoami</span></div>
            <div style={{ fontSize: 76, fontWeight: 700, color: '#4EC9B0', marginTop: 28 }}>{site.name}</div>
            <div style={{ fontSize: 38, marginTop: 14 }}>{site.role}</div>
            <div style={{ fontSize: 32, color: '#CE9178' }}>{site.roleSecondary}</div>
          </div>
        </div>
        <div style={{ display: 'flex', height: 36, background: '#007ACC', color: '#fff', fontSize: 20, alignItems: 'center', padding: '0 28px' }}>{site.url.replace('https://', '')}</div>
      </div>
    ),
    size,
  );
}

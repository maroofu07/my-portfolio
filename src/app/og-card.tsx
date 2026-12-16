import { ImageResponse } from 'next/og';
import { site } from '@/data/site';

export const ogSize = { width: 1200, height: 630 };
export const ogAlt = 'MAROOF.DEV: Maroof Uddin, Aspiring DevOps Engineer | Linux, Cloud, Automation';

const CHIPS = ['Java', 'Spring Boot', 'MySQL', 'Linux'];

/** Social-sharing card: IDE-style, text only (no photograph). */
export function renderOgCard() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#1E1E1E', color: '#D4D4D4', fontFamily: 'monospace' }}>
        {/* title bar */}
        <div style={{ display: 'flex', alignItems: 'center', height: 64, background: '#323233', padding: '0 32px', fontSize: 26, color: '#A0A0A0', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', width: 34, height: 34, background: '#007ACC', borderRadius: 6, color: '#fff', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700 }}>M</div>
            <div style={{ display: 'flex', marginLeft: 16, color: '#D4D4D4', fontWeight: 700 }}>{site.brand}</div>
          </div>
          <div style={{ display: 'flex' }}>Engineering Portfolio</div>
          <div style={{ display: 'flex', width: 120 }} />
        </div>
        <div style={{ display: 'flex', flex: 1 }}>
          {/* activity bar + explorer */}
          <div style={{ display: 'flex', width: 64, background: '#333333' }} />
          <div style={{ display: 'flex', flexDirection: 'column', width: 280, background: '#252526', padding: '30px 28px', fontSize: 24, gap: 16, color: '#A0A0A0' }}>
            <div style={{ display: 'flex', fontSize: 20, letterSpacing: 2 }}>EXPLORER</div>
            <div style={{ display: 'flex', color: '#D4D4D4' }}>v MAROOF.DEV</div>
            <div style={{ display: 'flex' }}>   terminal</div>
            <div style={{ display: 'flex' }}>   about.md</div>
            <div style={{ display: 'flex' }}>   projects/</div>
            <div style={{ display: 'flex' }}>   skills/</div>
            <div style={{ display: 'flex' }}>   linux/</div>
            <div style={{ display: 'flex' }}>   devops/</div>
          </div>
          {/* editor / terminal */}
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, background: '#0C0C0C', padding: '0 64px', justifyContent: 'center' }}>
            <div style={{ display: 'flex', fontSize: 28 }}>
              <span style={{ color: '#6A9955' }}>maroof@portfolio</span><span>:</span><span style={{ color: '#9CDCFE' }}>~</span><span>$ whoami</span>
            </div>
            <div style={{ display: 'flex', fontSize: 92, fontWeight: 700, color: '#4EC9B0', marginTop: 26, lineHeight: 1.05 }}>{site.name}</div>
            <div style={{ display: 'flex', fontSize: 40, marginTop: 20, color: '#D4D4D4' }}>{site.role}</div>
            <div style={{ display: 'flex', fontSize: 30, marginTop: 6, color: '#CE9178' }}>{site.roleSecondary}</div>
            <div style={{ display: 'flex', marginTop: 34 }}>
              {CHIPS.map((c) => (
                <div key={c} style={{ display: 'flex', fontSize: 24, color: '#9CDCFE', border: '2px solid #3C3C3C', borderRadius: 6, padding: '6px 16px', marginRight: 14 }}>{c}</div>
              ))}
            </div>
          </div>
        </div>
        {/* status bar */}
        <div style={{ display: 'flex', height: 44, background: '#007ACC', color: '#fff', fontSize: 22, alignItems: 'center', padding: '0 32px', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex' }}>{site.url.replace('https://', '')}</div>
          <div style={{ display: 'flex' }}>{site.location}</div>
        </div>
      </div>
    ),
    ogSize,
  );
}

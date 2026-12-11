import fs from 'node:fs';
import path from 'node:path';
import { BootSplash } from '@/components/Boot/BootSplash';
import { DesktopGate } from '@/components/IDE/DesktopGate';
import { MobileSite } from '@/components/Mobile/MobileSite';
import { seo, site } from '@/data/site';

export default function Home() {
  // Resume is optional: the UI adapts if /public/resume.pdf is missing.
  const resumeAvailable = !!site.resume && fs.existsSync(path.join(process.cwd(), 'public', site.resume.replace(/^\//, '')));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    address: { '@type': 'PostalAddress', addressLocality: 'Bhopal', addressCountry: 'IN' },
    url: site.url,
    description: seo.description,
    sameAs: [site.github, site.linkedin, site.instagram].filter(Boolean),
  };

  return (
    <>
      {/* Entry splash: server-rendered overlay, removed by the client; hidden without JS (see globals.css). */}
      <BootSplash />
      <noscript><style>{'.boot-splash{display:none!important}'}</style></noscript>
      {/* Below 1024px: the purpose-built mobile site (server-rendered, also the crawler-friendly content). */}
      <div className="lg:hidden">
        <MobileSite resumeAvailable={resumeAvailable} />
      </div>
      {/* From 1024px: the interactive IDE workspace, loaded on demand. */}
      <div className="hidden lg:block">
        <DesktopGate resumeAvailable={resumeAvailable} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

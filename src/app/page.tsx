import fs from 'node:fs';
import path from 'node:path';
import { IDELayout } from '@/components/IDE/IDELayout';
import { content } from '@/data/content.generated';
import { projects } from '@/data/projects';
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
      <IDELayout resumeAvailable={resumeAvailable} />
      {/* Crawler- and screen-reader-friendly summary of the content shown in the workspace. */}
      <section className="sr-only" aria-label="Portfolio summary">
        <h1>{site.name} — {site.headline}</h1>
        {(content.about ?? '').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => <p key={l}>{l.replace(/\*\*/g, '')}</p>)}
        <h2>Projects</h2>
        <ul>{projects.map((p) => <li key={p.id}>{p.name}: {p.overview}</li>)}</ul>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}

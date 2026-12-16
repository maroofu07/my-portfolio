'use client';

import { VscGithub, VscLinkExternal } from 'react-icons/vsc';
import { FaInstagram, FaLinkedin } from 'react-icons/fa';
import { site } from '@/data/site';
import { useWorkspace } from '@/hooks/useWorkspace';
import { EmailButton, ResumeActions, WhatsAppButton } from '../Contact/Actions';

type Icon = React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;

export function ContactView() {
  const { resumeAvailable, openFile } = useWorkspace();
  const links = [
    site.github && { label: 'GitHub', value: site.github.replace('https://', ''), href: site.github, Icon: VscGithub },
    site.linkedin && { label: 'LinkedIn', value: site.linkedin.replace('https://www.', '').replace(/\/$/, ''), href: site.linkedin, Icon: FaLinkedin },
    site.instagram && { label: 'Instagram', value: site.instagram.replace('https://www.', '').replace(/\/$/, ''), href: site.instagram, Icon: FaInstagram },
    site.repo && { label: 'This portfolio (repo)', value: site.repo.replace('https://', ''), href: site.repo, Icon: VscGithub },
    { label: 'Portfolio', value: site.url.replace('https://', ''), href: site.url, Icon: VscLinkExternal },
  ].filter(Boolean) as { label: string; value: string; href: string; Icon: Icon }[];

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-6 md:px-10">
      <h1 className="mb-2 border-b border-line pb-2 text-3xl font-semibold text-syn-keyword">Let&apos;s Connect</h1>
      <p className="mb-6 text-[15px] leading-7">Interested in discussing Java Backend, Linux, DevOps, or other technical opportunities? Feel free to reach out.</p>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <EmailButton />
        <WhatsAppButton />
      </div>
      {site.email && <p className="mb-8 text-sm text-fg2">Opens your email app with a short message ready to send to <span className="font-mono text-fg">{site.email}</span>.</p>}
      <div className="mb-8">
        <ResumeActions available={resumeAvailable} onPreview={() => openFile('resume.pdf')} />
      </div>
      <h2 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Elsewhere</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {links.map(({ label, value, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-sm border border-line bg-sidebar px-3 py-2.5 text-sm transition-colors hover:bg-hover"
            >
              <Icon size={18} aria-hidden />
              <span className="min-w-0">
                <span className="block text-xs text-muted">{label}</span>
                <span className="block truncate text-syn-keyword">{value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

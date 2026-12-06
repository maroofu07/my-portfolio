'use client';

import { VscCloudDownload, VscGithub, VscLinkExternal, VscMail } from 'react-icons/vsc';
import { FaInstagram, FaLinkedin } from 'react-icons/fa';
import { site } from '@/data/site';
import { useWorkspace } from '@/hooks/useWorkspace';
import { ContactForm } from './ContactForm';

export function ContactView() {
  const { resumeAvailable } = useWorkspace();
  const links = [
    site.github && { label: 'GitHub', value: site.github.replace('https://', ''), href: site.github, Icon: VscGithub },
    site.linkedin && { label: 'LinkedIn', value: site.linkedin.replace('https://www.', '').replace(/\/$/, ''), href: site.linkedin, Icon: FaLinkedin },
    site.instagram && { label: 'Instagram', value: site.instagram.replace('https://www.', '').replace(/\/$/, ''), href: site.instagram, Icon: FaInstagram },
    site.repo && { label: 'This portfolio (repo)', value: site.repo.replace('https://', ''), href: site.repo, Icon: VscGithub },
    site.email && { label: 'Email', value: site.email, href: `mailto:${site.email}`, Icon: VscMail },
    { label: 'Portfolio', value: site.url.replace('https://', ''), href: site.url, Icon: VscLinkExternal },
  ].filter(Boolean) as { label: string; value: string; href: string; Icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }> }[];

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-6 md:px-10">
      <h1 className="mb-2 border-b border-line pb-2 text-3xl font-semibold text-syn-keyword">Contact</h1>
      <p className="mb-5 text-[15px] leading-7">I&apos;m open to conversations about backend, DevOps and cloud opportunities. The quickest way to reach me is below.</p>
      <ul className="mb-4 grid gap-2 sm:grid-cols-2">
        {links.map(({ label, value, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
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
      {resumeAvailable && site.resume && (
        <a href={site.resume} download="Maroof-Uddin-Resume.pdf" className="mb-8 inline-flex items-center gap-2 rounded-sm border border-line px-3 py-2 text-sm hover:bg-hover">
          <VscCloudDownload aria-hidden /> Download resume
        </a>
      )}
      <h2 className="mb-3 mt-6 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Send a message</h2>
      <ContactForm />
    </div>
  );
}

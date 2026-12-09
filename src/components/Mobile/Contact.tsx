import { FaInstagram, FaLinkedin } from 'react-icons/fa';
import { VscFilePdf, VscGithub, VscMail } from 'react-icons/vsc';
import { site } from '@/data/site';
import { ContactForm } from '../Features/ContactForm';
import { Reveal } from './Reveal';
import { Section } from './Section';

type Icon = React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;

export function Contact({ resumeAvailable }: { resumeAvailable: boolean }) {
  const primary = [
    site.email && { label: 'Email', value: site.email, href: `mailto:${site.email}`, Icon: VscMail },
    site.github && { label: 'GitHub', value: site.github.replace('https://', ''), href: site.github, Icon: VscGithub },
    site.linkedin && { label: 'LinkedIn', value: 'Maroof Uddin', href: site.linkedin, Icon: FaLinkedin },
  ].filter(Boolean) as { label: string; value: string; href: string; Icon: Icon }[];
  const secondary = [
    site.instagram && { label: 'Instagram', href: site.instagram, Icon: FaInstagram },
    resumeAvailable && site.resume && { label: 'Resume (PDF)', href: site.resume, Icon: VscFilePdf },
    site.repo && { label: 'This site on GitHub', href: site.repo, Icon: VscGithub },
  ].filter(Boolean) as { label: string; href: string; Icon: Icon }[];

  return (
    <Section id="contact" kicker="contact" title="Get in touch" intro="I'm open to conversations about backend, DevOps and cloud opportunities. Email is the quickest way to reach me.">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
        <Reveal>
          <ul className="space-y-2.5">
            {primary.map(({ label, value, href, Icon }) => (
              <li key={label}>
                <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="flex min-h-14 items-center gap-3.5 rounded-xl border border-ink-line bg-ink-800 px-4 transition-all duration-150 hover:border-ink-line2 hover:bg-ink-700 active:scale-[0.99]">
                  <Icon size={20} aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-xs text-dim">{label}</span>
                    <span className="block truncate text-[15px] text-snow">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="mt-3 flex flex-wrap gap-2">
            {secondary.map(({ label, href, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-ink-line px-3.5 text-[13px] text-mist transition-colors hover:border-ink-line2 hover:text-snow">
                  <Icon size={16} aria-hidden /> {label}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={80}>
          <div className="rounded-2xl border border-ink-line bg-ink-800 p-4 sm:p-5">
            <h3 className="mb-4 text-[15px] font-semibold text-snow">Send a message</h3>
            <ContactForm />
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

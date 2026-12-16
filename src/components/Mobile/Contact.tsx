import { FaInstagram, FaLinkedin } from 'react-icons/fa';
import { VscGithub } from 'react-icons/vsc';
import { site } from '@/data/site';
import { EmailButton, ResumeActions, WhatsAppButton } from '../Contact/Actions';
import { Reveal } from './Reveal';
import { Section } from './Section';

type Icon = React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;

export function Contact({ resumeAvailable }: { resumeAvailable: boolean }) {
  const links = [
    site.github && { label: 'GitHub', href: site.github, Icon: VscGithub },
    site.linkedin && { label: 'LinkedIn', href: site.linkedin, Icon: FaLinkedin },
    site.instagram && { label: 'Instagram', href: site.instagram, Icon: FaInstagram },
  ].filter(Boolean) as { label: string; href: string; Icon: Icon }[];

  return (
    <Section id="contact" kicker="contact" title="Let's Connect" intro="Interested in discussing Java Backend, Linux, DevOps, or other technical opportunities? Feel free to reach out.">
      <Reveal>
        <div className="flex max-w-md flex-col gap-3">
          <EmailButton className="w-full" />
          <WhatsAppButton className="w-full" />
          <ResumeActions available={resumeAvailable} className="w-full [&>a:first-child]:flex-1" />
        </div>
        <ul className="mt-6 flex flex-wrap gap-2">
          {links.map(({ label, href, Icon }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-ink-line px-3.5 text-[13px] text-mist transition-colors hover:border-ink-line2 hover:text-strong">
                <Icon size={16} aria-hidden /> {label}
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

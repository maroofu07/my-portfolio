'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { FaInstagram, FaLinkedin } from 'react-icons/fa';
import { VscClose, VscFilePdf, VscGithub, VscMail, VscMenu } from 'react-icons/vsc';
import { site } from '@/data/site';
import { mailtoHref } from '@/lib/contact';
import { ThemeToggle } from '../Theme/ThemeToggle';
import { cn } from '@/lib/utils';
import { SECTIONS } from './sections';
import { useActiveSection } from './useActiveSection';

function Logo() {
  return (
    <span className="flex items-center gap-2 font-mono text-[14px] font-bold tracking-tight text-strong">
      <svg width="22" height="22" viewBox="0 0 18 18" aria-hidden>
        <rect width="18" height="18" rx="4" fill="#007ACC" />
        <path d="M5 13V5l4 5 4-5v8" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      {site.brand}
    </span>
  );
}

export function MobileHeader({ resumeAvailable }: { resumeAvailable: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const social = [
    site.email && { label: 'Email', href: mailtoHref(site.email), Icon: VscMail },
    site.github && { label: 'GitHub', href: site.github, Icon: VscGithub },
    site.linkedin && { label: 'LinkedIn', href: site.linkedin, Icon: FaLinkedin },
    site.instagram && { label: 'Instagram', href: site.instagram, Icon: FaInstagram },
  ].filter(Boolean) as { label: string; href: string; Icon: React.ComponentType<{ size?: number; 'aria-hidden'?: boolean }> }[];

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b bg-ink-950 pt-[env(safe-area-inset-top)] transition-colors duration-200',
        scrolled || open ? 'border-ink-line' : 'border-transparent',
      )}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] short:h-11">
        <a href="#home" aria-label={`${site.brand}: back to top`} className="flex h-11 items-center rounded-md outline-offset-4">
          <Logo />
        </a>
        <div className="flex items-center">
        <ThemeToggle large className="text-mist" />
        <button
          ref={button}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-mist transition-colors hover:bg-wash/5 hover:text-strong active:bg-wash/10"
        >
          {open ? <VscClose size={22} /> : <VscMenu size={22} />}
        </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              className="fixed inset-0 top-[calc(3.5rem+env(safe-area-inset-top))] -z-10 bg-black/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setOpen(false)}
            />
            <motion.nav
              id="mobile-menu"
              aria-label="Sections"
              className="border-t border-ink-line bg-ink-950 pb-4"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <ul className="mx-auto max-w-5xl px-3 pt-2">
                {SECTIONS.filter((s) => s.id !== 'experience').map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      onClick={() => setOpen(false)}
                      aria-current={('navKey' in s ? s.navKey : s.id) === active ? 'true' : undefined}
                      className="flex min-h-12 items-center justify-between rounded-lg px-3 text-[17px] text-snow transition-colors hover:bg-wash/5 active:bg-wash/10 aria-[current=true]:text-syn-cyan"
                    >
                      {s.id === 'about' ? 'About & Experience' : s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mx-auto mt-2 flex max-w-5xl items-center gap-2 border-t border-ink-line px-5 pt-4">
                {social.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-ink-line text-mist transition-colors hover:border-ink-line2 hover:text-strong"
                  >
                    <Icon size={18} aria-hidden />
                  </a>
                ))}
                {resumeAvailable && site.resume && (
                  <a
                    href={site.resume}
                    download="Maroof-Uddin-Resume.pdf"
                    className="ml-auto inline-flex h-11 items-center gap-2 rounded-lg border border-ink-line px-4 text-sm text-snow transition-colors hover:border-ink-line2"
                  >
                    <VscFilePdf aria-hidden /> Download Resume
                  </a>
                )}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

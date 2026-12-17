'use client';

import { FaWhatsapp } from 'react-icons/fa';
import { VscCloudDownload, VscMail } from 'react-icons/vsc';
import { site } from '@/data/site';
import { mailtoHref, whatsappHref } from '@/lib/contact';
import { cn } from '@/lib/utils';

export const RESUME_FILENAME = 'Maroof-Uddin-Resume.pdf';

const base = 'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline-offset-2';

/** Real mailto: link with the subject and message pre-filled. */
export function EmailButton({ className, label = 'Email Me' }: { className?: string; label?: string }) {
  if (!site.email) return null;
  return (
    <a href={mailtoHref(site.email)} data-testid="email-link" className={cn(base, 'min-h-11 bg-status px-5 py-2.5 text-[15px] text-white hover:brightness-110', className)}>
      <VscMail aria-hidden size={18} /> {label}
    </a>
  );
}

/**
 * Official click-to-chat link (wa.me works for the mobile app and WhatsApp Web).
 * Without a configured number it is hidden in production; in development a dashed placeholder shows what to set.
 */
export function WhatsAppButton({ className }: { className?: string }) {
  if (!site.whatsapp) {
    if (process.env.NODE_ENV === 'production') return null;
    return (
      <span data-testid="whatsapp-missing" className={cn(base, 'min-h-11 cursor-not-allowed border border-dashed border-line px-5 py-2.5 text-[13px] text-muted', className)} title="Set NEXT_PUBLIC_WHATSAPP_NUMBER in .env.local (see .env.example)">
        <FaWhatsapp aria-hidden size={18} /> WhatsApp: number not set
      </span>
    );
  }
  return (
    <a href={whatsappHref(site.whatsapp)} target="_blank" rel="noopener noreferrer" data-testid="whatsapp-link" className={cn(base, 'min-h-11 border border-line bg-wash/5 px-5 py-2.5 text-[15px] text-fg hover:bg-wash/10', className)}>
      <FaWhatsapp aria-hidden size={18} className="text-[#25a244]" /> WhatsApp
    </a>
  );
}

/** Primary resume action: a plain download link. */
export function ResumeActions({ available, size = 'md', className }: { available: boolean; size?: 'sm' | 'md'; className?: string }) {
  if (!available || !site.resume) return null;
  const sm = size === 'sm';
  return (
    <span className={cn('inline-flex max-w-full flex-wrap items-center gap-2', className)}>
      <a
        href={site.resume}
        download={RESUME_FILENAME}
        data-testid="resume-download"
        className={cn(base, 'shrink-0 bg-syn-cyan font-semibold text-onaccent shadow-sm hover:brightness-110', sm ? 'h-7 px-3 text-xs' : 'min-h-11 px-5 text-[15px]')}
      >
        <VscCloudDownload aria-hidden size={sm ? 14 : 18} /> Download Resume
      </a>
    </span>
  );
}

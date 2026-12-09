'use client';

import { site } from '@/data/site';
import { TerminalPanel } from '../Terminal/TerminalPanel';
import type { TerminalAction } from '../Terminal/types';
import { useTerminalSession } from '../Terminal/useTerminalSession';

/** Where a file the terminal "opens" lives on the mobile page. */
function sectionFor(id: string): string | null {
  if (id.startsWith('projects/')) return 'projects';
  if (id.startsWith('skills/') || id.startsWith('devops/') || id.startsWith('linux/')) return 'skills';
  if (id === 'experience.md' || id === 'education.md') return 'experience';
  if (id === 'contact.md') return 'contact';
  if (id === 'about.md' || id === 'profile.txt') return 'about';
  return null;
}

export function MobileTerminalInner({ resumeAvailable }: { resumeAvailable: boolean }) {
  const onAction = (a: TerminalAction) => {
    if (a.type === 'external') window.open(a.url, '_blank', 'noopener,noreferrer');
    else if (a.type === 'open-file') {
      if (a.id === 'resume.pdf' && site.resume) window.open(site.resume, '_blank', 'noopener,noreferrer');
      else {
        const s = sectionFor(a.id);
        if (s) document.getElementById(s)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };
  const session = useTerminalSession({ resumeAvailable, onAction, intro: 'compact' });
  return (
    <div className="h-[min(70dvh,480px)] overflow-hidden rounded-xl border border-ink-line bg-term" data-testid="mobile-terminal">
      <TerminalPanel session={session} variant="tab" />
    </div>
  );
}

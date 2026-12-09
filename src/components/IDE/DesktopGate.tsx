'use client';

import dynamic from 'next/dynamic';
import { useMediaQuery } from '@/hooks/useMediaQuery';

// The workspace is large and desktop-only, so phones and tablets never download or run it.
const IDELayout = dynamic(() => import('./IDELayout').then((m) => m.IDELayout), { ssr: false });

/** Renders the IDE workspace from 1024px up. Below that, the mobile site (rendered on the server) is shown instead. */
export function DesktopGate({ resumeAvailable }: { resumeAvailable: boolean }) {
  const desktop = useMediaQuery('(min-width: 1024px)');
  return desktop ? <IDELayout resumeAvailable={resumeAvailable} /> : null;
}

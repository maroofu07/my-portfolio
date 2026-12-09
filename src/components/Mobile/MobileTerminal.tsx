'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { VscTerminal } from 'react-icons/vsc';

// Loaded only when the visitor asks for it, so the page stays light.
const Inner = dynamic(() => import('./MobileTerminalInner').then((m) => m.MobileTerminalInner), {
  ssr: false,
  loading: () => <div className="h-[min(70dvh,480px)] rounded-xl border border-ink-line bg-term" aria-busy="true" />,
});

export function MobileTerminal({ resumeAvailable }: { resumeAvailable: boolean }) {
  const [open, setOpen] = useState(false);
  if (open) return <Inner resumeAvailable={resumeAvailable} />;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="flex min-h-14 w-full items-center gap-3.5 rounded-xl border border-ink-line bg-ink-800 px-4 text-left transition-all duration-150 hover:border-ink-line2 hover:bg-ink-700 active:scale-[0.99]"
    >
      <VscTerminal size={20} aria-hidden className="text-syn-cyan" />
      <span>
        <span className="block text-[15px] text-snow">Open the terminal</span>
        <span className="block text-xs text-dim">A simulated shell with a Command Guide and a few surprises</span>
      </span>
    </button>
  );
}

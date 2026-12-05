'use client';

import { VscMenu, VscSearch } from 'react-icons/vsc';
import { site } from '@/data/site';
import { useWorkspace } from '@/hooks/useWorkspace';

function Logo() {
  return (
    <span className="flex items-center gap-2 font-mono text-[13px] font-bold tracking-tight text-white">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
        <rect width="18" height="18" rx="3" fill="#007ACC" />
        <path d="M5 13V5l4 5 4-5v8" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      {site.brand}
    </span>
  );
}

export function TitleBar({ mobile }: { mobile: boolean }) {
  const { setPaletteOpen, setDrawerOpen } = useWorkspace();
  return (
    <header className="flex h-9 shrink-0 items-center justify-between gap-3 bg-titlebar px-3 text-fg2">
      <div className="flex min-w-0 items-center gap-3">
        {mobile && (
          <button type="button" aria-label="Open file explorer" onClick={() => setDrawerOpen(true)} className="-ml-1 flex h-9 w-9 items-center justify-center rounded hover:bg-white/10 hover:text-white">
            <VscMenu size={20} />
          </button>
        )}
        <Logo />
      </div>
      <p className="hidden truncate text-xs md:block">{site.windowTitle}</p>
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        aria-label="Open command palette"
        className="flex h-7 items-center gap-2 rounded border border-line bg-black/20 px-2.5 text-xs hover:bg-black/40 hover:text-white"
      >
        <VscSearch aria-hidden />
        <span className="hidden sm:inline">Command palette</span>
        <kbd className="hidden rounded bg-white/10 px-1.5 font-mono text-[10px] sm:inline">Ctrl K</kbd>
      </button>
    </header>
  );
}

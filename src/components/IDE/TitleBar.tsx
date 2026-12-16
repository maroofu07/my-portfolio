'use client';

import { VscSearch } from 'react-icons/vsc';
import { site } from '@/data/site';
import { useWorkspace } from '@/hooks/useWorkspace';
import { ResumeActions } from '../Contact/Actions';
import { ThemeToggle } from '../Theme/ThemeToggle';

function Logo() {
  return (
    <span className="flex items-center gap-2 font-mono text-[13px] font-bold tracking-tight text-strong">
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
        <rect width="18" height="18" rx="3" fill="#007ACC" />
        <path d="M5 13V5l4 5 4-5v8" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      {site.brand}
    </span>
  );
}

export function TitleBar() {
  const { setPaletteOpen, resumeAvailable, openFile } = useWorkspace();
  return (
    <header className="flex h-9 shrink-0 items-center justify-between gap-3 bg-titlebar px-3 text-fg2">
      <div className="flex min-w-0 items-center gap-3">
        <Logo />
      </div>
      <p className="hidden truncate text-xs md:block">{site.windowTitle}</p>
      <div className="flex items-center gap-2">
      <ResumeActions available={resumeAvailable} size="sm" onPreview={() => openFile('resume.pdf')} />
      <ThemeToggle />
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        aria-label="Open command palette"
        className="flex h-7 items-center gap-2 rounded border border-line bg-searchbox/60 px-2.5 text-xs hover:bg-searchbox hover:text-strong"
      >
        <VscSearch aria-hidden />
        <span className="hidden sm:inline">Command palette</span>
        <kbd className="hidden rounded bg-wash/10 px-1.5 font-mono text-[10px] sm:inline">Ctrl K</kbd>
      </button>
      </div>
    </header>
  );
}

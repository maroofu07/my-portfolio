'use client';

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useEffect } from 'react';
import { VscClose, VscFiles, VscSearch, VscTerminal, VscFile } from 'react-icons/vsc';
import { site } from '@/data/site';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { WorkspaceProvider, useWorkspace } from '@/hooks/useWorkspace';
import { cn } from '@/lib/utils';
import { TerminalPanel } from '../Terminal/TerminalPanel';
import { useTerminalSession } from '../Terminal/useTerminalSession';
import type { TerminalAction } from '../Terminal/types';
import { ActivityBar } from './ActivityBar';
import { CommandPalette } from './CommandPalette';
import { Editor } from './Editor';
import { EditorTabs } from './EditorTabs';
import { Sidebar } from './Sidebar';
import { StatusBar } from './StatusBar';
import { TitleBar } from './TitleBar';

function Workbench() {
  const ws = useWorkspace();
  const { active, tabs, sidebar, panelOpen, setPanelOpen, togglePanel, setPaletteOpen, paletteOpen, drawerOpen, setDrawerOpen, openFile, lastEditorFile, resumeAvailable } = ws;
  const mobile = useMediaQuery('(max-width: 767px)');

  const onAction = useCallback(
    (a: TerminalAction) => {
      if (a.type === 'open-file') openFile(a.id);
      else if (a.type === 'external') window.open(a.url, '_blank', 'noopener,noreferrer');
    },
    [openFile],
  );
  const session = useTerminalSession({ resumeAvailable, onAction });

  // Global shortcuts: Ctrl/Cmd+K palette, Ctrl+` terminal panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(!paletteOpen);
      } else if (e.ctrlKey && e.key === '`' && !mobile) {
        e.preventDefault();
        togglePanel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen, setPaletteOpen, togglePanel, mobile]);

  const terminalInEditor = active === 'terminal';
  const showPanel = !mobile && panelOpen && !terminalInEditor;

  return (
    <div className="flex h-dvh flex-col bg-app text-fg">
      <TitleBar mobile={mobile} />
      <div className="flex min-h-0 flex-1">
        {!mobile && <ActivityBar />}
        {!mobile && (
          <AnimatePresence initial={false}>
            {sidebar && (
              <motion.div
                key="sidebar"
                initial={{ width: 0 }}
                animate={{ width: 290 }}
                exit={{ width: 0 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="shrink-0 overflow-hidden border-r border-line"
              >
                <div className="h-full w-[290px]"><Sidebar /></div>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        <main className="flex min-w-0 flex-1 flex-col" aria-label="Editor">
          <EditorTabs />
          <div className="min-h-0 flex-1 bg-editor">
            {terminalInEditor ? (
              <TerminalPanel session={session} variant="tab" autoFocus={!mobile} />
            ) : (
              <div className="h-full overflow-y-auto">
                <Editor id={active} />
              </div>
            )}
          </div>
          {showPanel && (
            <div className="h-[230px] shrink-0">
              <TerminalPanel session={session} variant="panel" onClose={() => setPanelOpen(false)} />
            </div>
          )}
          {!mobile && !terminalInEditor && !panelOpen && (
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              className="flex h-7 shrink-0 items-center gap-2 border-t border-line bg-sidebar px-3 text-xs text-fg2 hover:text-white"
            >
              <VscTerminal aria-hidden /> Show terminal <kbd className="font-mono text-[10px] text-muted">Ctrl `</kbd>
            </button>
          )}
        </main>
      </div>

      <StatusBar />

      {mobile && (
        <nav aria-label="Primary" className="grid h-12 shrink-0 grid-cols-4 border-t border-line bg-sidebar text-[11px] text-fg2">
          {[
            { label: 'Files', Icon: VscFiles, on: drawerOpen, run: () => setDrawerOpen(true) },
            { label: 'Editor', Icon: VscFile, on: !terminalInEditor && !drawerOpen, run: () => openFile(lastEditorFile ?? tabs.find((t) => t !== 'terminal') ?? 'about.md') },
            { label: 'Terminal', Icon: VscTerminal, on: terminalInEditor && !drawerOpen, run: () => openFile('terminal') },
            { label: 'Search', Icon: VscSearch, on: paletteOpen, run: () => setPaletteOpen(true) },
          ].map(({ label, Icon, on, run }) => (
            <button key={label} type="button" onClick={run} aria-current={on ? 'page' : undefined} className={cn('flex flex-col items-center justify-center gap-0.5', on ? 'text-white' : 'hover:text-white')}>
              <Icon size={20} aria-hidden /> {label}
            </button>
          ))}
        </nav>
      )}

      <AnimatePresence>
        {mobile && drawerOpen && (
          <motion.div key="drawer" className="fixed inset-0 z-40 flex" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="File explorer"
              className="flex h-full w-[85%] max-w-sm flex-col bg-sidebar shadow-2xl"
              initial={{ x: -40 }} animate={{ x: 0 }} exit={{ x: -40 }} transition={{ duration: 0.15 }}
            >
              <div className="flex h-9 items-center justify-between bg-titlebar px-3 text-sm">
                <span className="font-mono font-bold text-white">{site.brand}</span>
                <button type="button" aria-label="Close file explorer" onClick={() => setDrawerOpen(false)} className="flex h-9 w-9 items-center justify-center hover:text-white"><VscClose size={20} /></button>
              </div>
              <ActivityBar orientation="horizontal" />
              <div className="flex min-h-0 flex-1"><Sidebar /></div>
            </motion.div>
            <button type="button" aria-label="Close file explorer" className="flex-1 bg-black/50" onClick={() => setDrawerOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <CommandPalette />
    </div>
  );
}

export function IDELayout({ resumeAvailable }: { resumeAvailable: boolean }) {
  return (
    <MotionConfig reducedMotion="user">
      <WorkspaceProvider resumeAvailable={resumeAvailable}>
        <Workbench />
      </WorkspaceProvider>
    </MotionConfig>
  );
}

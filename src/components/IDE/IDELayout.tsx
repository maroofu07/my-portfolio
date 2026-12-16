'use client';

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useEffect } from 'react';
import { VscTerminal } from 'react-icons/vsc';
import { WorkspaceProvider, useWorkspace } from '@/hooks/useWorkspace';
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
  const { active, sidebar, panelOpen, setPanelOpen, togglePanel, setPaletteOpen, paletteOpen, openFile, resumeAvailable } = ws;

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
      } else if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        togglePanel();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen, setPaletteOpen, togglePanel]);

  const terminalInEditor = active === 'terminal';
  const showPanel = panelOpen && !terminalInEditor;

  return (
    <div className="flex h-dvh flex-col bg-app text-fg">
      <TitleBar />
      <div className="flex min-h-0 flex-1">
        <ActivityBar />
        {(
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
              <TerminalPanel session={session} variant="tab" autoFocus />
            ) : (
              <motion.div key={active ?? 'none'} className="h-full overflow-y-auto" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16, ease: 'easeOut' }}>
                <Editor id={active} />
              </motion.div>
            )}
          </div>
          {showPanel && (
            <div className="h-[260px] shrink-0">
              <TerminalPanel session={session} variant="panel" onClose={() => setPanelOpen(false)} />
            </div>
          )}
          {!terminalInEditor && !panelOpen && (
            <button
              type="button"
              onClick={() => setPanelOpen(true)}
              className="flex h-7 shrink-0 items-center gap-2 border-t border-line bg-sidebar px-3 text-xs text-fg2 hover:text-strong"
            >
              <VscTerminal aria-hidden /> Show terminal <kbd className="font-mono text-[10px] text-muted">Ctrl `</kbd>
            </button>
          )}
        </main>
      </div>

      <StatusBar />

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

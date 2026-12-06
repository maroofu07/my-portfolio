'use client';

import { useEffect, useRef } from 'react';
import { VscClearAll, VscClose, VscTerminal } from 'react-icons/vsc';
import { cn } from '@/lib/utils';
import { TerminalInput, type TerminalInputHandle } from './TerminalInput';
import { TerminalOutput } from './TerminalOutput';
import type { TerminalSession } from './useTerminalSession';

interface Props {
  session: TerminalSession;
  variant: 'tab' | 'panel';
  onClose?: () => void;
  autoFocus?: boolean;
}

export function TerminalPanel({ session, variant, onClose, autoFocus }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<TerminalInputHandle>(null);
  const { entries, ready, booting, history, submit, clear, skipIntro } = session;

  // Auto-scroll to the newest output.
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  useEffect(() => {
    if (autoFocus && ready) input.current?.focus();
  }, [autoFocus, ready]);

  // Any key press skips the boot animation.
  useEffect(() => {
    if (!booting) return;
    const h = () => skipIntro();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [booting, skipIntro]);

  return (
    <section
      aria-label="Terminal"
      className={cn('flex min-h-0 flex-col bg-term', variant === 'tab' ? 'h-full' : 'h-full border-t border-line')}
    >
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-line/60 px-3 text-[11px] uppercase tracking-wide text-fg2">
        <span className="flex items-center gap-2 border-b border-fg/60 py-2.5 text-fg">
          <VscTerminal aria-hidden /> Terminal
        </span>
        <div className="flex items-center gap-1">
          {booting && (
            <button type="button" onClick={skipIntro} className="mr-1 rounded border border-line px-2 py-0.5 text-[11px] normal-case tracking-normal text-fg2 hover:bg-white/10 hover:text-fg">
              Skip intro <kbd className="ml-1 font-mono text-[10px] text-muted">Esc</kbd>
            </button>
          )}
          <button type="button" onClick={clear} title="Clear terminal" aria-label="Clear terminal" className="rounded p-1.5 hover:bg-white/10 hover:text-fg">
            <VscClearAll size={15} />
          </button>
          {onClose && (
            <button type="button" onClick={onClose} title="Close panel" aria-label="Close terminal panel" className="rounded p-1.5 hover:bg-white/10 hover:text-fg">
              <VscClose size={15} />
            </button>
          )}
        </div>
      </div>
      <div
        ref={scroller}
        role="log"
        aria-live="polite"
        className="min-h-0 flex-1 cursor-text overflow-y-auto px-4 py-3 font-mono text-[13px] leading-6 text-fg"
        onMouseUp={() => { if (!window.getSelection()?.toString()) input.current?.focus(); }}
        onKeyDownCapture={() => { if (!ready) skipIntro(); }}
        onClick={() => { if (!ready) skipIntro(); }}
        tabIndex={ready ? -1 : 0}
      >
        <TerminalOutput entries={entries} onRun={(c) => { submit(c); input.current?.focus(); }} />
        <TerminalInput ref={input} disabled={!ready} history={history} onSubmit={submit} onClear={clear} />
      </div>
    </section>
  );
}

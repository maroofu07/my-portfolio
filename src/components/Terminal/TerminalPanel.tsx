'use client';

import { useEffect, useRef } from 'react';
import { VscClearAll, VscClose, VscDebugRestart, VscQuestion, VscTerminal } from 'react-icons/vsc';
import { cn } from '@/lib/utils';
import { CommandGuide } from './CommandGuide';
import { TOTAL_EGGS, type TerminalSession } from './useTerminalSession';
import { TerminalInput, type TerminalInputHandle } from './TerminalInput';
import { TerminalOutput } from './TerminalOutput';

interface Props {
  session: TerminalSession;
  variant: 'tab' | 'panel';
  onClose?: () => void;
  autoFocus?: boolean;
}

export function TerminalPanel({ session, variant, onClose, autoFocus }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<TerminalInputHandle>(null);
  const { entries, ready, booting, busy, history, cwd, submit, clear, skipIntro, restart, restartCount, guideOpen, setGuideOpen, eggs, hint, konami } = session;

  // Ctrl+/ toggles the Command Guide.
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '/') { e.preventDefault(); setGuideOpen(!guideOpen); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [guideOpen, setGuideOpen]);

  // Return focus to the prompt when a command finishes or the guide closes.
  useEffect(() => {
    if (ready && !busy && !guideOpen && autoFocus) input.current?.focus();
  }, [busy, guideOpen, ready, autoFocus]);

  const tryCommand = (cmd: string) => {
    setGuideOpen(false);
    submit(cmd);
    requestAnimationFrame(() => { const el = scroller.current; if (el) el.scrollTop = el.scrollHeight; });
  };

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
      className={cn('relative flex min-h-0 flex-col bg-term', variant === 'tab' ? 'h-full' : 'h-full border-t border-line')}
    >
      <div className="flex h-11 shrink-0 items-center justify-between lg:h-9 border-b border-line/60 px-3 text-[11px] uppercase tracking-wide text-fg2">
        <span className="flex items-center gap-2 border-b border-fg/60 py-2.5 text-fg">
          <VscTerminal aria-hidden /> Terminal
        </span>
        <div className="flex items-center gap-1">
          {booting && (
            <button type="button" onClick={skipIntro} className="mr-1 rounded border border-line px-2 py-0.5 text-[11px] normal-case tracking-normal text-fg2 hover:bg-white/10 hover:text-fg">
              Skip intro <kbd className="ml-1 font-mono text-[10px] text-muted">Esc</kbd>
            </button>
          )}
          <button
            type="button"
            onClick={() => setGuideOpen(!guideOpen)}
            aria-expanded={guideOpen}
            title="Command Guide (Ctrl+/)"
            className="flex items-center gap-1 rounded px-2 py-1 normal-case tracking-normal hover:bg-white/10 hover:text-fg min-h-10 lg:min-h-0"
          >
            <VscQuestion size={14} aria-hidden /> Commands
          </button>
          <button type="button" onClick={restart} title="Restart terminal" aria-label="Restart terminal" className="flex h-10 w-10 items-center justify-center rounded hover:bg-white/10 hover:text-fg lg:h-auto lg:w-auto lg:p-1.5">
            <VscDebugRestart key={restartCount} size={15} className={restartCount ? 'spin-once' : ''} />
          </button>
          <button type="button" onClick={clear} title="Clear terminal" aria-label="Clear terminal" className="flex h-10 w-10 items-center justify-center rounded hover:bg-white/10 hover:text-fg lg:h-auto lg:w-auto lg:p-1.5">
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
        <div key={restartCount} className={restartCount ? 'term-refresh' : undefined}>
        <TerminalOutput compact={variant === 'panel'} entries={entries} onRun={(c) => { submit(c); input.current?.focus(); }} />
        <TerminalInput ref={input} disabled={!ready || busy} history={history} cwd={cwd} onHint={hint} onKonami={konami} onSubmit={submit} onClear={clear} />
        </div>
      </div>
      {guideOpen && <CommandGuide eggsFound={eggs.length} eggsTotal={TOTAL_EGGS} onTry={tryCommand} onClose={() => setGuideOpen(false)} />}
    </section>
  );
}

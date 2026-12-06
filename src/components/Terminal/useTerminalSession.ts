'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { site } from '@/data/site';
import { runCommand } from './commandParser';
import type { Entry, Line, NewEntry, TerminalAction } from './types';

const SEEN_KEY = 'maroofdev:boot-seen';

const g = (t: string, tone?: 'green' | 'cyan' | 'muted' | 'yellow'): Line[number] => ({ t, tone });
const BOOT_STEPS = ['Loading developer profile...', 'Initializing visual renderer...', 'Processing facial image...', 'Generating terminal portrait...'];

export interface TerminalSession {
  entries: Entry[];
  ready: boolean;
  /** True while the boot sequence is still playing. */
  booting: boolean;
  history: string[];
  submit: (cmd: string) => void;
  clear: () => void;
  skipIntro: () => void;
}

interface Options {
  resumeAvailable: boolean;
  onAction: (a: TerminalAction) => void;
}

export function useTerminalSession({ resumeAvailable, onAction }: Options): TerminalSession {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const idRef = useRef(0);
  const skipRef = useRef(false);
  const actionRef = useRef(onAction);
  const resumeRef = useRef(resumeAvailable);
  useEffect(() => {
    actionRef.current = onAction;
    resumeRef.current = resumeAvailable;
  });

  const push = useCallback((e: NewEntry) => {
    setEntries((prev) => [...prev, { ...e, id: idRef.current++ } as Entry]);
  }, []);

  const exec = useCallback(
    (cmd: string, record: boolean) => {
      const { lines, actions, portrait } = runCommand(cmd, { resumeAvailable: resumeRef.current });
      if (actions.some((a) => a.type === 'clear')) {
        setEntries([]);
      } else {
        push({ kind: 'input', text: cmd });
        if (lines.length) push({ kind: 'output', lines });
        if (portrait) push({ kind: 'portrait', animate: true });
      }
      if (record && cmd.trim()) setHistory((h) => (h[h.length - 1] === cmd ? h : [...h, cmd]));
      actions.filter((a) => a.type !== 'clear').forEach((a) => actionRef.current(a));
    },
    [push],
  );

  // Boot sequence. First visit plays a short animation (~3s); returning visitors,
  // reduced-motion users and anyone who skips get the same content instantly.
  useEffect(() => {
    let cancelled = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = window.localStorage.getItem(SEEN_KEY) === '1';
    } catch {
      /* storage unavailable: treat as first visit */
    }
    skipRef.current = reduce || seen;
    setEntries([]);
    setReady(false);

    const sleep = (ms: number) =>
      new Promise<void>((res) => {
        if (skipRef.current) return res();
        setTimeout(res, ms);
      });

    (async () => {
      await sleep(300);
      if (cancelled) return;
      push({ kind: 'output', lines: [[g(`${site.brand} :: PROFILE INITIALIZATION`, 'cyan')], [g('')]] });
      for (const step of BOOT_STEPS) {
        await sleep(330);
        if (cancelled) return;
        push({ kind: 'output', lines: [[g('[ OK ] ', 'green'), g(step)]] });
      }
      await sleep(300);
      if (cancelled) return;
      push({ kind: 'output', lines: [[g('')]] });
      await sleep(200);
      if (cancelled) return;
      push({ kind: 'portrait', animate: !skipRef.current });
      await sleep(900);
      if (cancelled) return;
      push({
        kind: 'output',
        lines: [
          [g('')],
          [{ t: site.name, tone: 'yellow', bold: true }],
          [g('Java Backend Developer')],
          [g('Linux Enthusiast | Aspiring DevOps Engineer', 'muted')],
          [g('')],
          [g("Type 'help' to explore the workspace.", 'green')],
        ],
      });
      try {
        window.localStorage.setItem(SEEN_KEY, '1');
      } catch {
        /* ignore */
      }
      setReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [push]);

  return {
    entries,
    ready,
    booting: !ready,
    history,
    submit: (cmd) => exec(cmd, true),
    clear: () => setEntries([]),
    skipIntro: () => {
      skipRef.current = true;
    },
  };
}

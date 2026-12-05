'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { runCommand } from './commandParser';
import type { Entry, TerminalAction } from './types';

const INTRO = ['whoami', 'help'];

export interface TerminalSession {
  entries: Entry[];
  typing: string | null;
  ready: boolean;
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
  const [typing, setTyping] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const idRef = useRef(0);
  const skipRef = useRef(false);
  const actionRef = useRef(onAction);
  actionRef.current = onAction;
  const resumeRef = useRef(resumeAvailable);
  resumeRef.current = resumeAvailable;

  const exec = useCallback((cmd: string, record: boolean) => {
    const { lines, actions } = runCommand(cmd, { resumeAvailable: resumeRef.current });
    const cleared = actions.some((a) => a.type === 'clear');
    setEntries((prev) => {
      const base = cleared ? [] : [...prev, { id: idRef.current++, kind: 'input' as const, text: cmd }];
      return lines.length && !cleared ? [...base, { id: idRef.current++, kind: 'output' as const, lines }] : base;
    });
    if (record && cmd.trim()) setHistory((h) => (h[h.length - 1] === cmd ? h : [...h, cmd]));
    actions.filter((a) => a.type !== 'clear').forEach((a) => actionRef.current(a));
  }, []);

  // Intro: type `whoami` and `help` at a human-ish pace. Skipped instantly for reduced motion or on any key.
  useEffect(() => {
    let cancelled = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    skipRef.current = reduce;
    setEntries([]);
    const sleep = (ms: number) =>
      new Promise<void>((res) => {
        if (skipRef.current) return res();
        setTimeout(res, ms);
      });
    (async () => {
      await sleep(350);
      for (const cmd of INTRO) {
        for (let i = 1; i <= cmd.length && !skipRef.current; i++) {
          if (cancelled) return;
          setTyping(cmd.slice(0, i));
          await sleep(55);
        }
        if (cancelled) return;
        setTyping(null);
        exec(cmd, false);
        await sleep(450);
      }
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [exec]);

  return {
    entries,
    typing,
    ready,
    history,
    submit: (cmd) => exec(cmd, true),
    clear: () => setEntries([]),
    skipIntro: () => {
      skipRef.current = true;
    },
  };
}

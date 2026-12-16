'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { site } from '@/data/site';
import { mailtoHref, whatsappHref } from '@/lib/contact';
import { runCommand } from './commandParser';
import { EGG_IDS } from './funCommands';
import { splash } from '@/lib/splash';
import type { Ctx } from './kit';
import type { Entry, Line, NewEntry, ParseResult, TerminalAction } from './types';

const SEEN_KEY = 'maroofdev:boot-seen';
const EGG_KEY = 'maroofdev:eggs';

const g = (t: string, tone?: 'green' | 'cyan' | 'muted' | 'yellow'): Line[number] => ({ t, tone });
const BOOT_STEPS = ['Loading developer profile...', 'Initializing visual renderer...', 'Processing facial image...', 'Generating terminal portrait...'];

export const TOTAL_EGGS = EGG_IDS.length;

export interface TerminalSession {
  entries: Entry[];
  ready: boolean;
  /** True while the boot sequence is still playing. */
  booting: boolean;
  /** True while a command is still "running" (delayed output). */
  busy: boolean;
  history: string[];
  cwd: string;
  guideOpen: boolean;
  setGuideOpen: (open: boolean) => void;
  /** Hidden Easter eggs found so far in this browser session. */
  eggs: string[];
  /** Bumps on every restart; used to replay the refresh animation. */
  restartCount: number;
  submit: (cmd: string) => void;
  clear: () => void;
  restart: () => void;
  hint: (matches: string[]) => void;
  konami: () => void;
  skipIntro: () => void;
}

interface Options {
  resumeAvailable: boolean;
  onAction: (a: TerminalAction) => void;
  /** 'compact' skips the portrait (the mobile page already shows it). */
  intro?: 'full' | 'compact';
}

function readEggs(): string[] {
  try {
    const v = JSON.parse(window.sessionStorage.getItem(EGG_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function useTerminalSession({ resumeAvailable, onAction, intro = 'full' }: Options): TerminalSession {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [cwd, setCwd] = useState('');
  const [guideOpen, setGuideOpen] = useState(false);
  const [eggs, setEggs] = useState<string[]>([]);
  const [restartCount, setRestartCount] = useState(0);

  const idRef = useRef(0);
  const genRef = useRef(0);
  const skipRef = useRef(false);
  const historyRef = useRef<string[]>([]);
  const cwdRef = useRef('');
  const bagsRef = useRef<Record<string, number[]>>({});
  const eggsRef = useRef<string[]>([]);
  const busyRef = useRef(false);
  const actionRef = useRef(onAction);
  const resumeRef = useRef(resumeAvailable);
  useEffect(() => {
    actionRef.current = onAction;
    resumeRef.current = resumeAvailable;
  });

  const push = useCallback((e: NewEntry): number => {
    const id = idRef.current++;
    setEntries((prev) => [...prev, { ...e, id } as Entry]);
    return id;
  }, []);

  const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const registerEgg = useCallback(
    (id: string) => {
      if (eggsRef.current.includes(id)) return;
      const next = [...eggsRef.current, id];
      eggsRef.current = next;
      setEggs(next);
      try {
        window.sessionStorage.setItem(EGG_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      push({ kind: 'achievement', title: 'Secret discovered', text: `${next.length} of ${TOTAL_EGGS} hidden commands found` });
      if (next.length === 3) push({ kind: 'achievement', title: 'Achievement unlocked: Curious Developer', text: 'Three secrets found. You read the footnotes, too.' });
      if (next.length === TOTAL_EGGS) push({ kind: 'achievement', title: 'Achievement unlocked: Secret Keeper', text: 'Every hidden command found. Please keep it to yourself.' });
    },
    [push],
  );

  const playSteps = useCallback(
    async (res: ParseResult, gen: number) => {
      let lastId: number | null = null;
      for (const s of res.then ?? []) {
        if (!reduced()) await new Promise((r) => setTimeout(r, s.delay));
        if (gen !== genRef.current) return false;
        if (s.replace && lastId !== null) {
          const target = lastId;
          setEntries((prev) => prev.map((e) => (e.id === target && e.kind === 'output' ? { ...e, lines: s.lines } : e)));
        } else {
          lastId = push({ kind: 'output', lines: s.lines });
        }
      }
      return true;
    },
    [push],
  );

  const exec = useCallback(
    async (cmd: string) => {
      if (busyRef.current) return;
      const gen = genRef.current;
      const nextHistory = cmd.trim() && historyRef.current[historyRef.current.length - 1] !== cmd ? [...historyRef.current, cmd] : historyRef.current;
      const ctx: Ctx = { resumeAvailable: resumeRef.current, cwd: cwdRef.current, history: nextHistory, bags: bagsRef.current, animate: !reduced() };
      const res = runCommand(cmd, ctx);
      historyRef.current = nextHistory;
      setHistory(nextHistory);

      if (res.actions.some((a) => a.type === 'clear')) {
        setEntries([]);
      } else {
        push({ kind: 'input', text: cmd, cwd: cwdRef.current });
        if (res.lines.length) push({ kind: 'output', lines: res.lines });
        if (res.portrait) push({ kind: 'portrait' });
      }
      if (res.cwd !== undefined) {
        cwdRef.current = res.cwd;
        setCwd(res.cwd);
      }
      res.actions.forEach((a) => {
        if (a.type === 'open-guide') setGuideOpen(true);
        else if (a.type === 'restart') setTimeout(() => restartRef.current(), 600);
        else if (a.type !== 'clear') actionRef.current(a);
      });
      if (res.then?.length) {
        busyRef.current = true;
        setBusy(true);
        const done = await playSteps(res, gen);
        if (gen === genRef.current) {
          busyRef.current = false;
          setBusy(false);
        }
        if (!done) return;
      }
      if (res.egg) registerEgg(res.egg);
    },
    [push, playSteps, registerEgg],
  );

  const startBoot = useCallback(
    async (instant: boolean) => {
      const gen = ++genRef.current;
      skipRef.current = instant;
      busyRef.current = false;
      setBusy(false);
      setEntries([]);
      setReady(false);
      const sleep = (ms: number) => new Promise<void>((res) => (skipRef.current ? res() : setTimeout(res, ms)));
      const dead = () => gen !== genRef.current;
      const compact = intro === 'compact';

      await sleep(300);
      if (dead()) return;
      push({ kind: 'output', lines: [[g(`${site.brand} :: ${compact ? 'TERMINAL' : 'PROFILE INITIALIZATION'}`, 'cyan')], [g('')]] });
      for (const stepText of compact ? BOOT_STEPS.slice(0, 1) : BOOT_STEPS) {
        await sleep(330);
        if (dead()) return;
        push({ kind: 'output', lines: [[g('[ OK ] ', 'green'), g(stepText)]] });
      }
      await sleep(300);
      if (dead()) return;
      if (!compact) {
        push({ kind: 'output', lines: [[g('')]] });
        await sleep(200);
        if (dead()) return;
        push({ kind: 'portrait' });
        await sleep(900);
        if (dead()) return;
      }
      push({
        kind: 'output',
        lines: [
          [g('')],
          [{ t: site.name, tone: 'yellow', bold: true }],
          [g(site.role)],
          [g(site.roleSecondary, 'muted')],
          [g('')],
          [
            g('Connect: ', 'muted'),
            ...([
              site.github && { t: 'GitHub', tone: 'cyan' as const, href: site.github },
              site.linkedin && { t: 'LinkedIn', tone: 'cyan' as const, href: site.linkedin },
              site.email && { t: 'Email', tone: 'cyan' as const, href: mailtoHref(site.email) },
              site.whatsapp && { t: 'WhatsApp', tone: 'cyan' as const, href: whatsappHref(site.whatsapp) },
            ].filter(Boolean) as { t: string; tone: 'cyan'; href: string }[]).flatMap((l, i) => (i ? [g('  ·  ', 'muted'), l] : [l])),
          ],
          ...(resumeRef.current && site.resume ? [[g('Resume: ', 'muted'), { t: '⬇ Download Resume', tone: 'cyan' as const, bold: true, href: site.resume }], [g('')]] : []),
          [g('This is a simulated terminal: type commands, explore, find surprises.', 'muted')],
          [g("Type 'help' to start, or open the ", 'green'), { t: 'Command Guide', tone: 'cyan', run: 'guide' }, g('.', 'green')],
        ],
      });
      try {
        window.localStorage.setItem(SEEN_KEY, '1');
      } catch {
        /* ignore */
      }
      setReady(true);
    },
    [push, intro],
  );

  const restart = useCallback(() => {
    genRef.current++;
    historyRef.current = [];
    cwdRef.current = '';
    bagsRef.current = {};
    setHistory([]);
    setCwd('');
    setGuideOpen(false);
    setRestartCount((n) => n + 1);
    startBoot(true);
  }, [startBoot]);

  const restartRef = useRef(restart);
  useEffect(() => {
    restartRef.current = restart;
  });

  // First load. First visit plays the short animation; returning visitors and reduced-motion users get the content instantly.
  useEffect(() => {
    let seen = false;
    try {
      seen = window.localStorage.getItem(SEEN_KEY) === '1';
    } catch {
      /* treat as first visit */
    }
    eggsRef.current = readEggs();
    setEggs(eggsRef.current);
    const gen = genRef;
    let live = true;
    // The entry splash already played the boot text; wait for it, then show the text at once and let the portrait assemble.
    splash.whenDone().then(() => {
      if (!live) return;
      const viaSplash = splash.mode === 'full';
      startBoot(reduced() || seen || viaSplash);
    });
    return () => {
      live = false;
      gen.current++;
    };
  }, [startBoot]);

  return {
    entries,
    ready,
    booting: !ready,
    busy,
    history,
    cwd,
    guideOpen,
    setGuideOpen,
    eggs,
    restartCount,
    submit: (cmd) => void exec(cmd),
    clear: () => setEntries([]),
    restart,
    hint: (matches) => push({ kind: 'output', lines: [matches.map((m, i) => ({ t: (i ? '  ' : '') + m, tone: 'muted' as const }))] }),
    konami: () => {
      push({ kind: 'output', lines: [[g('↑ ↑ ↓ ↓ ← → ← → B A', 'yellow')], [g('+30 lives. Cheat codes are not required here,', 'cyan')], [g('but the effort is respected.', 'cyan')]] });
      registerEgg('konami');
    },
    skipIntro: () => {
      skipRef.current = true;
    },
  };
}

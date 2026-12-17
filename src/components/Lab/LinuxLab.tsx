'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { VscDebugRestart, VscClearAll, VscCheck, VscCircleLarge, VscSend } from 'react-icons/vsc';
import { execute, initialState, type LabState } from '@/lib/linuxlab/engine';
import { CHALLENGES, EXAMPLES } from '@/lib/linuxlab/challenges';
import { COMMANDS, DOCS, explainLine } from '@/lib/linuxlab/explain';
import { HOME } from '@/lib/linuxlab/vfs';
import { cn } from '@/lib/utils';

export const LAB_BANNER = 'SIMULATED LINUX ENVIRONMENT — commands run in a safe educational simulation.';

type Entry =
  | { id: number; kind: 'cmd'; prompt: string; cmd: string; lines: string[]; ok: boolean; explain?: string[] }
  | { id: number; kind: 'note'; lines: string[]; tone?: 'ok' | 'muted' };

const WELCOME = ['Welcome to the Linux Lab. Nothing here touches a real computer or server.', 'Try: ls -la   ·   cat welcome.txt   ·   help   ·   or pick an example on the right.'];

const promptOf = (s: LabState) => `maroof@lab-server:${s.cwd === HOME ? '~' : s.cwd.startsWith(HOME + '/') ? '~' + s.cwd.slice(HOME.length) : s.cwd}$`;

const GROUPS: [string, string[]][] = [
  ['Files', ['pwd', 'ls', 'cd', 'mkdir', 'touch', 'cat', 'cp', 'mv', 'rm']],
  ['Permissions', ['chmod', 'chown']],
  ['System', ['whoami', 'hostname', 'uname', 'ps', 'top', 'kill']],
  ['Disk and memory', ['df', 'du', 'free']],
  ['Network', ['ip', 'ping', 'ss']],
  ['Services', ['systemctl', 'journalctl']],
  ['Text and shell', ['echo', 'grep', 'clear', 'history', 'help', 'sudo', 'explain']],
];

export function LinuxLab({ embedded = false }: { embedded?: boolean }) {
  const lab = useRef<LabState>(initialState());
  const idRef = useRef(1);
  const [entries, setEntries] = useState<Entry[]>([{ id: 0, kind: 'note', lines: WELCOME, tone: 'muted' }]);
  const [input, setInput] = useState('');
  const [prompt, setPrompt] = useState(() => promptOf(lab.current));
  const [done, setDone] = useState<string[]>([]);
  const [learning, setLearning] = useState(false);
  const typed = useRef<string[]>([]);
  const cursor = useRef(0); // index into typed; typed.length = fresh line
  const draft = useRef('');
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  const run = useCallback(
    (raw: string) => {
      const s = lab.current;
      const p = promptOf(s);
      const trimmed = raw.trim();
      if (trimmed) {
        typed.current.push(raw);
      }
      cursor.current = typed.current.length;
      draft.current = '';
      const before = new Set(CHALLENGES.filter((c) => c.done(s)).map((c) => c.id));
      const res = execute(s, raw);
      if (res.clear) {
        setEntries([]);
        setPrompt(promptOf(s));
        return;
      }
      const argv = trimmed.split(/\s+/);
      const added: Entry[] = [{ id: idRef.current++, kind: 'cmd', prompt: p, cmd: raw, lines: res.lines, ok: res.ok, explain: learning && trimmed ? explainLine(argv) : undefined }];
      const after = CHALLENGES.filter((c) => c.done(s));
      const fresh = after.filter((c) => !before.has(c.id));
      fresh.forEach((c) => added.push({ id: idRef.current++, kind: 'note', tone: 'ok', lines: [`✔ Challenge complete: ${c.title}`] }));
      if (fresh.length && after.length === CHALLENGES.length) added.push({ id: idRef.current++, kind: 'note', tone: 'ok', lines: ['All challenges complete. Keep exploring: try systemctl, journalctl and grep.'] });
      setEntries((e) => [...e, ...added]);
      setDone(after.map((c) => c.id));
      setPrompt(promptOf(s));
    },
    [learning],
  );

  const reset = () => {
    lab.current = initialState();
    typed.current = [];
    cursor.current = 0;
    draft.current = '';
    setEntries([{ id: idRef.current++, kind: 'note', lines: ['Lab reset: files, processes, services and challenges are back to their starting state.', ...WELCOME], tone: 'muted' }]);
    setDone([]);
    setInput('');
    setPrompt(promptOf(lab.current));
    field.current?.focus();
  };

  const clear = () => {
    setEntries([]);
    field.current?.focus();
  };

  const submit = () => {
    run(input);
    setInput('');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault(); // keep the page from scrolling while browsing history
      if (cursor.current === typed.current.length) draft.current = input;
      if (cursor.current > 0) cursor.current -= 1;
      setInput(typed.current[cursor.current] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cursor.current < typed.current.length) cursor.current += 1;
      setInput(cursor.current === typed.current.length ? draft.current : typed.current[cursor.current]);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      clear();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      setEntries((x) => [...x, { id: idRef.current++, kind: 'cmd', prompt, cmd: input + '^C', lines: [], ok: true }]);
      setInput('');
      cursor.current = typed.current.length;
    } else if (e.key === 'Tab' && input && !input.includes(' ')) {
      const hits = COMMANDS.filter((c) => c.startsWith(input));
      if (hits.length === 1) {
        e.preventDefault();
        setInput(hits[0] + ' ');
      }
    }
  };

  const insert = (text: string, runIt: boolean) => {
    if (runIt) {
      run(text);
      setInput('');
    } else setInput(text);
    field.current?.focus({ preventScroll: true });
  };

  const doneCount = done.length;
  const uid = useId();
  const learningId = `${uid}-learning`;
  const inputId = `${uid}-input`;
  const examples = useMemo(() => EXAMPLES, []);

  return (
    <div className={cn('w-full', embedded ? '' : 'mx-auto max-w-6xl px-4 py-6 md:px-8')}>
      {!embedded && <h1 className="text-2xl font-semibold text-syn-keyword">Linux Lab</h1>}
      <p role="note" className={cn('rounded-md border border-syn-orange/50 bg-syn-orange/10 px-3 py-2 font-mono text-[11.5px] leading-5 tracking-wide text-syn-orange', !embedded && 'mt-3')}>
        {LAB_BANNER}
      </p>
      {!embedded && <p className="mt-3 max-w-3xl text-sm leading-6 text-fg2">A browser-side practice environment with a virtual filesystem. It runs entirely in this page: no commands reach a server or your computer, and Reset puts everything back.</p>}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section aria-label="Linux Lab terminal" className="min-w-0 overflow-hidden rounded-lg border border-line bg-term">
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2 text-xs text-fg2">
            <span className="mr-auto font-mono text-muted">lab-server (simulated)</span>
            <label htmlFor={learningId} className="flex min-h-11 cursor-pointer lg:min-h-9 items-center gap-2 rounded px-1">
              <input id={learningId} type="checkbox" role="switch" checked={learning} onChange={(e) => setLearning(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--syn-cyan))]" />
              Learning mode
            </label>
            <button type="button" onClick={clear} className="inline-flex min-h-11 items-center gap-1.5 lg:min-h-9 rounded border border-line px-2.5 hover:bg-hover" aria-label="Clear screen">
              <VscClearAll aria-hidden /> Clear
            </button>
            <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-1.5 lg:min-h-9 rounded border border-line px-2.5 hover:bg-hover" aria-label="Reset lab to its starting state">
              <VscDebugRestart aria-hidden /> Reset lab
            </button>
          </div>

          <div
            ref={log}
            role="log"
            aria-label="Terminal output"
            aria-live="polite"
            tabIndex={0}
            onClick={() => window.getSelection()?.toString() || field.current?.focus({ preventScroll: true })}
            className="h-[min(22rem,48vh)] overflow-y-auto overscroll-contain px-3 py-3 font-mono text-[13px] leading-6 text-fg sm:h-[min(26rem,48vh)]"
            data-testid="lab-log"
          >
            {entries.map((e) =>
              e.kind === 'note' ? (
                <div key={e.id} className={cn('mb-2 whitespace-pre-wrap break-words', e.tone === 'ok' ? 'text-syn-green' : 'text-muted')}>
                  {e.lines.join('\n')}
                </div>
              ) : (
                <div key={e.id} className="mb-2" data-testid="lab-entry">
                  <div className="whitespace-pre-wrap break-words">
                    <span className="text-syn-green">{e.prompt.replace(/:.*$/, '')}</span>
                    <span className="text-muted">:</span>
                    <span className="text-syn-blue">{e.prompt.replace(/^[^:]*:/, '').replace(/\$$/, '')}</span>
                    <span className="text-muted">$</span> {e.cmd}
                  </div>
                  {e.lines.length > 0 && <pre className={cn('font-[inherit]', !e.ok || /^(sudo\s+)?(help|explain|echo|history)\b/.test(e.cmd.trim()) ? 'whitespace-pre-wrap break-words' : 'overflow-x-auto whitespace-pre', e.ok ? 'text-fg2' : 'text-err')}>{e.lines.join('\n')}</pre>}
                  {e.explain && e.explain.length > 0 && (
                    <div className="mt-1 whitespace-pre-wrap break-words border-l-2 border-syn-cyan/60 pl-3 text-[12.5px] leading-5 text-syn-cyan" data-testid="lab-explain">
                      <span className="font-semibold">Explanation</span>
                      {'\n' + e.explain.join('\n')}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>

          <form
            onSubmit={(ev) => {
              ev.preventDefault();
              submit();
            }}
            className="flex flex-wrap items-center gap-x-2 border-t border-line px-3 py-2 font-mono text-[13px] sm:flex-nowrap"
          >
            <label htmlFor={inputId} data-testid="lab-prompt" className="max-w-full shrink-0 basis-full truncate pt-1 text-syn-green sm:basis-auto sm:pt-0">
              {prompt}
            </label>
            <input
              id={inputId}
              ref={field}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (cursor.current === typed.current.length) draft.current = e.target.value;
              }}
              onKeyDown={onKeyDown}
              type="text"
              inputMode="text"
              enterKeyHint="send"
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              aria-label="Linux Lab command input"
              placeholder="type a command"
              className="min-h-11 min-w-0 flex-1 bg-transparent text-[16px] text-fg caret-[rgb(var(--syn-cyan))] outline-none placeholder:text-muted sm:text-[13px]"
              data-testid="lab-input"
            />
            <button type="submit" aria-label="Run command" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-line text-fg2 hover:bg-hover lg:h-9 lg:w-9">
              <VscSend aria-hidden />
            </button>
          </form>
        </section>

        <aside className="min-w-0 space-y-4">
          <section aria-label="Example commands" className="rounded-lg border border-line bg-sidebar p-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Try an example</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {examples.map((x) => (
                <li key={x}>
                  <button type="button" onClick={() => insert(x, true)} className="min-h-11 rounded border border-line px-2.5 font-mono lg:min-h-9 text-[12.5px] text-syn-yellow hover:bg-hover" data-testid="lab-example">
                    {x}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Challenges" className="rounded-lg border border-line bg-sidebar p-3">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">
              Challenges <span className="text-muted" data-testid="lab-progress">{doneCount}/{CHALLENGES.length}</span>
            </h2>
            <p className="mt-1 text-xs text-muted">Optional. Do them in any order.</p>
            <ol className="mt-2 space-y-2">
              {CHALLENGES.map((c) => {
                const ok = done.includes(c.id);
                return (
                  <li key={c.id} className="flex gap-2 text-[13px] leading-5" data-testid="lab-challenge" data-done={ok}>
                    {ok ? <VscCheck aria-label="done" className="mt-0.5 shrink-0 text-syn-green" /> : <VscCircleLarge aria-label="not done" className="mt-0.5 shrink-0 text-muted" />}
                    <span>
                      <span className={ok ? 'text-fg2 line-through decoration-muted' : 'text-fg'}>{c.title}</span>
                      {!ok && <span className="block font-mono text-[11.5px] text-muted">hint: {c.hint}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>

          <details className="rounded-lg border border-line bg-sidebar p-3" data-testid="lab-guide">
            <summary className="flex min-h-11 cursor-pointer items-center font-mono lg:block lg:min-h-0 text-xs font-semibold uppercase tracking-wider text-syn-purple">Command guide ({COMMANDS.length})</summary>
            <div className="mt-3 space-y-3">
              {GROUPS.map(([title, cmds]) => (
                <div key={title}>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wide text-fg2">{title}</h3>
                  <ul className="mt-1 space-y-0 lg:space-y-1.5">
                    {cmds.map((c) => (
                      <li key={c} className="flex items-center gap-2 text-[12.5px] leading-5 lg:block">
                        <button type="button" onClick={() => insert(DOCS[c].examples[0], false)} className="inline-flex min-h-11 min-w-11 shrink-0 items-center font-mono text-syn-yellow underline decoration-dotted lg:inline lg:min-h-0 lg:min-w-0 underline-offset-2 hover:text-strong" aria-label={`${c}: put the example "${DOCS[c].examples[0]}" in the input`}>
                          {c}
                        </button>{' '}
                        <span className="text-fg2">{DOCS[c].summary.split('. ')[0].replace(/\.$/, '')}.</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </aside>
      </div>
    </div>
  );
}

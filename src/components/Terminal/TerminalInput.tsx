'use client';

import { forwardRef, useImperativeHandle, useRef, useState, type KeyboardEvent } from 'react';
import { complete } from './commandParser';
import { Prompt } from './TerminalOutput';

export interface TerminalInputHandle { focus: () => void }

interface Props {
  disabled: boolean;
  history: string[];
  cwd: string;
  onHint: (matches: string[]) => void;
  onKonami: () => void;
  onSubmit: (cmd: string) => void;
  onClear: () => void;
}

/**
 * A real <input> (for accessibility, mobile keyboards and IME) with transparent text,
 * mirrored by a styled span so we can draw a blinking block cursor.
 */
export const TerminalInput = forwardRef<TerminalInputHandle, Props>(function TerminalInput(
  { disabled, history, cwd, onHint, onKonami, onSubmit, onClear },
  ref,
) {
  const [value, setValue] = useState('');
  const [pos, setPos] = useState(0);
  const [focused, setFocused] = useState(false);
  const histIdx = useRef<number | null>(null);
  const draft = useRef('');
  const inputRef = useRef<HTMLInputElement>(null);
  const keys = useRef<string[]>([]);

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus({ preventScroll: true }) }));

  const set = (v: string, caret = v.length) => {
    setValue(v);
    setPos(caret);
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(caret, caret));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Hidden: the classic cheat code (arrows, then B and A).
    keys.current = [...keys.current, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-10);
    if (keys.current.join(',') === 'ArrowUp,ArrowUp,ArrowDown,ArrowDown,ArrowLeft,ArrowRight,ArrowLeft,ArrowRight,b,a') {
      keys.current = [];
      e.preventDefault();
      set('');
      onKonami();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit(value);
      histIdx.current = null;
      set('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      if (histIdx.current === null) { draft.current = value; histIdx.current = history.length - 1; }
      else histIdx.current = Math.max(0, histIdx.current - 1);
      set(history[histIdx.current]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx.current === null) return;
      if (histIdx.current >= history.length - 1) { histIdx.current = null; set(draft.current); }
      else { histIdx.current += 1; set(history[histIdx.current]); }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const r = complete(value, cwd);
      if (r.value !== value) set(r.value);
      else if (r.matches.length) onHint(r.matches);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      onClear();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      set('');
    }
  };

  const shown = value;
  const caret = Math.min(pos, shown.length);
  const showCursor = focused || disabled;

  return (
    <div className="relative">
      <div className="whitespace-pre-wrap break-all" aria-hidden="true">
        <Prompt cwd={cwd} />
        <span>{shown.slice(0, caret)}</span>
        <span className={showCursor ? 'animate-blink motion-reduce:animate-none' : 'opacity-40'}>
          <span className="inline-block h-[1.15em] w-[0.6em] translate-y-[0.2em] bg-fg/90 align-baseline">
            <span className="sr-only"> </span>
          </span>
        </span>
        <span>{shown.slice(caret)}</span>
      </div>
      <input
        ref={inputRef}
        aria-label="Terminal command input"
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-[16px] text-transparent caret-transparent opacity-0 outline-none"
        value={value}
        disabled={disabled}
        maxLength={200}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        onChange={(e) => { setValue(e.target.value); setPos(e.target.selectionStart ?? e.target.value.length); }}
        onSelect={(e) => setPos(e.currentTarget.selectionStart ?? 0)}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
});

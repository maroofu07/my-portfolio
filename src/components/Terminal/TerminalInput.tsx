'use client';

import { forwardRef, useImperativeHandle, useRef, useState, type KeyboardEvent } from 'react';
import { COMMAND_NAMES } from './commandParser';
import { Prompt } from './TerminalOutput';

export interface TerminalInputHandle { focus: () => void }

interface Props {
  disabled: boolean;
  typing: string | null;
  history: string[];
  onSubmit: (cmd: string) => void;
  onClear: () => void;
}

/**
 * A real <input> (for accessibility, mobile keyboards and IME) with transparent text,
 * mirrored by a styled span so we can draw a blinking block cursor.
 */
export const TerminalInput = forwardRef<TerminalInputHandle, Props>(function TerminalInput(
  { disabled, typing, history, onSubmit, onClear },
  ref,
) {
  const [value, setValue] = useState('');
  const [pos, setPos] = useState(0);
  const [focused, setFocused] = useState(false);
  const histIdx = useRef<number | null>(null);
  const draft = useRef('');
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus({ preventScroll: true }) }));

  const set = (v: string, caret = v.length) => {
    setValue(v);
    setPos(caret);
    requestAnimationFrame(() => inputRef.current?.setSelectionRange(caret, caret));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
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
      const v = value.trim().toLowerCase();
      if (!v || v.includes(' ')) return;
      const matches = COMMAND_NAMES.filter((c) => c.startsWith(v));
      if (matches.length === 1) set(matches[0]);
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      onClear();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      set('');
    }
  };

  const shown = typing ?? value;
  const caret = typing !== null ? shown.length : Math.min(pos, shown.length);
  const showCursor = typing !== null || focused || disabled;

  return (
    <div className="relative">
      <div className="whitespace-pre-wrap break-all" aria-hidden="true">
        <Prompt />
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
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent opacity-0 outline-none"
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

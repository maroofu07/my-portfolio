'use client';

import { useMemo, type MouseEvent } from 'react';
import { tokenizeLine, type Lang } from '@/lib/highlight';
import { cn } from '@/lib/utils';
import { useWorkspace } from '@/hooks/useWorkspace';

interface Props {
  code: string;
  lang: Lang;
  className?: string;
  /** Hide the gutter (for tiny inline snippets). */
  noLineNumbers?: boolean;
  label?: string;
}

/** Syntax-highlighted code with a line-number gutter. Clicking updates Ln/Col in the status bar. */
export function CodeView({ code, lang, className, noLineNumbers, label }: Props) {
  const { setCursor } = useWorkspace();
  const lines = useMemo(() => code.split('\n').map((l) => tokenizeLine(l, lang)), [code, lang]);

  const onMouseUp = (e: MouseEvent) => {
    const sel = window.getSelection();
    const node = sel?.anchorNode;
    const el = (node instanceof Element ? node : node?.parentElement)?.closest<HTMLElement>('[data-line]');
    if (!sel || !el || !e.currentTarget.contains(el)) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    range.setEnd(sel.anchorNode!, sel.anchorOffset);
    setCursor({ ln: Number(el.dataset.line), col: range.toString().length + 1 });
  };

  return (
    <pre
      className={cn('overflow-x-auto font-mono text-[13px] leading-6', className)}
      onMouseUp={onMouseUp}
      aria-label={label}
      tabIndex={0}
    >
      <code className="block min-w-max">
        {lines.map((toks, i) => (
          <div key={i} className="flex">
            {!noLineNumbers && (
              <span aria-hidden className="w-12 shrink-0 select-none pr-4 text-right text-[#6E7681]">{i + 1}</span>
            )}
            <span data-line={i + 1} className="whitespace-pre pr-6">
              {toks.length ? toks.map((t, j) => <span key={j} className={t.cls}>{t.text}</span>) : ' '}
            </span>
          </div>
        ))}
      </code>
    </pre>
  );
}

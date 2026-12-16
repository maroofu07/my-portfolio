'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { renderMarkdown } from '@/lib/markdown';
import { CodeView } from '../IDE/CodeView';
import { FileBanner } from '../IDE/Badge';

interface Props {
  source: string;
  banner?: 'learning' | 'example';
  children?: ReactNode;
}

export function MarkdownView({ source, banner, children }: Props) {
  const [mode, setMode] = useState<'preview' | 'source'>('preview');
  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-6 md:px-10">
      {banner && <FileBanner kind={banner} />}
      <div role="group" aria-label="View mode" className="mb-4 inline-flex overflow-hidden rounded-sm border border-line text-xs">
        {(['preview', 'source'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={cn('px-3 py-1 capitalize transition-colors', mode === m ? 'bg-selected text-strong' : 'text-fg2 hover:bg-hover')}
          >
            {m}
          </button>
        ))}
      </div>
      {mode === 'preview' ? (
        <>
          <div className="text-[15px]">{renderMarkdown(source)}</div>
          {children}
        </>
      ) : (
        <div className="overflow-x-auto"><CodeView code={source} lang="markdown" label="Markdown source" /></div>
      )}
    </article>
  );
}

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { VscClose, VscPlay, VscSearch } from 'react-icons/vsc';
import { cn } from '@/lib/utils';
import { CATEGORY_LABEL, guideCommands } from './registry';
import type { Category } from './kit';

type Filter = 'all' | Exclude<Category, 'hidden'>;
const FILTERS: Filter[] = ['all', 'portfolio', 'linux', 'dev', 'fun'];
const FILTER_LABEL: Record<Filter, string> = { all: 'All', ...CATEGORY_LABEL } as Record<Filter, string>;

interface Props {
  eggsFound: number;
  eggsTotal: number;
  onTry: (cmd: string) => void;
  onClose: () => void;
}

/** Searchable command library. Side panel on desktop, full-screen sheet on phones. */
export function CommandGuide({ eggsFound, eggsTotal, onTry, onClose }: Props) {
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    search.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return guideCommands.filter(
      (d) => (filter === 'all' || d.category === filter) && (!n || d.name.includes(n) || d.description.toLowerCase().includes(n) || CATEGORY_LABEL[d.category].toLowerCase().includes(n)),
    );
  }, [q, filter]);

  return (
    <>
    <div aria-hidden onClick={onClose} className="fixed inset-0 z-[59] hidden bg-black/40 sm:block" />
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Command Guide"
      data-testid="command-guide"
      className="term-pop fixed inset-0 z-[60] flex flex-col bg-[#14171B] pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] sm:left-auto sm:w-[400px] sm:border-l sm:border-line sm:p-0 sm:shadow-[-12px_0_30px_-12px_rgba(0,0,0,0.7)]"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3 font-sans">
        <div>
          <h2 className="text-[15px] font-semibold text-fg">Command Guide</h2>
          <p className="text-xs text-fg2">{guideCommands.length} commands · {eggsFound}/{eggsTotal} secrets found</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close Command Guide" className="flex h-10 w-10 items-center justify-center rounded-md text-fg2 hover:bg-white/10 hover:text-fg sm:h-8 sm:w-8">
          <VscClose size={18} />
        </button>
      </div>

      <div className="space-y-3 border-b border-line px-4 py-3 font-sans">
        <label className="relative block">
          <span className="sr-only">Search commands</span>
          <VscSearch aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            ref={search}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search commands…"
            autoComplete="off"
            className="w-full rounded-md border border-line bg-[#1B1F24] py-2.5 pl-9 pr-3 text-base text-fg placeholder:text-muted focus:border-status focus:outline-none sm:py-2 sm:text-sm"
          />
        </label>
        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5" role="tablist" aria-label="Command categories">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-xs transition-colors sm:py-1',
                filter === f ? 'border-status bg-status/15 text-fg' : 'border-line text-fg2 hover:bg-white/5 hover:text-fg',
              )}
            >
              {FILTER_LABEL[f]}
            </button>
          ))}
        </div>
      </div>

      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3 font-sans" data-testid="guide-list">
        {list.map((d) => {
          const cmd = d.example ?? d.name;
          return (
            <li key={d.name} className="rounded-lg border border-line bg-[#181C21] p-3" data-cmd={d.name}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <code className="break-all font-mono text-[13px] font-semibold text-syn-yellow">{d.name}</code>
                  <p className="mt-0.5 text-[13px] leading-5 text-fg2">{d.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onTry(cmd)}
                  aria-label={`Try ${cmd}`}
                  className="flex min-h-9 shrink-0 items-center gap-1 rounded-md border border-status/60 px-2.5 text-xs text-fg hover:bg-status/20"
                >
                  <VscPlay size={12} aria-hidden /> Try it
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
                <span>{CATEGORY_LABEL[d.category]}</span>
                {d.example && d.example !== d.name && <code className="truncate font-mono">e.g. {d.example}</code>}
              </div>
            </li>
          );
        })}
        {list.length === 0 && <li className="py-8 text-center text-sm text-fg2">No commands match “{q}”.</li>}
        <li className="pt-1 text-center text-xs text-muted">Some commands are hidden. Explore the terminal to discover them.</li>
      </ul>
    </div>
    </>
  );
}

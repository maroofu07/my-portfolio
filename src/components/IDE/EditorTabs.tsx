'use client';

import { useEffect, useRef } from 'react';
import { VscChevronRight, VscClose } from 'react-icons/vsc';
import { getFile, pathOf } from '@/data/files';
import { useWorkspace } from '@/hooks/useWorkspace';
import { cn } from '@/lib/utils';
import { FileIcon } from './FileIcon';

export function EditorTabs() {
  const { tabs, active, activate, closeTab } = useWorkspace();
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active]);

  const file = active ? getFile(active) : undefined;

  return (
    <div className="shrink-0">
      <div role="tablist" aria-label="Open editors" className="flex h-9 overflow-x-auto bg-sidebar [scrollbar-width:none]">
        {tabs.map((id) => {
          const f = getFile(id);
          if (!f) return null;
          const isActive = id === active;
          return (
            <div
              key={id}
              ref={isActive ? activeRef : undefined}
              className={cn(
                'group relative flex shrink-0 items-center border-r border-line text-[13px] transition-colors',
                isActive ? 'bg-editor text-white' : 'bg-sidebar text-fg2 hover:bg-hover',
              )}
            >
              {isActive && <span className="absolute inset-x-0 top-0 h-px bg-status" />}
              <button
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => activate(id)}
                className="flex h-9 items-center gap-2 pl-3 pr-1.5"
              >
                <FileIcon icon={f.icon} size={15} />
                <span>{f.name}</span>
              </button>
              <button
                type="button"
                aria-label={`Close ${f.name}`}
                onClick={() => closeTab(id)}
                className={cn(
                  'mr-1.5 flex h-6 w-6 items-center justify-center rounded hover:bg-white/10',
                  isActive ? 'opacity-100' : 'opacity-0 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100',
                )}
              >
                <VscClose size={15} />
              </button>
            </div>
          );
        })}
      </div>
      {file && (
        <nav aria-label="Breadcrumbs" className="flex h-6 items-center gap-0.5 overflow-hidden whitespace-nowrap border-b border-line/50 bg-editor px-3 text-xs text-muted">
          {pathOf(file).map((seg, i, arr) => (
            <span key={`${seg}-${i}`} className="flex items-center gap-0.5">
              <span className={i === arr.length - 1 ? 'text-fg2' : undefined}>{seg}</span>
              {i < arr.length - 1 && <VscChevronRight size={12} aria-hidden />}
            </span>
          ))}
        </nav>
      )}
    </div>
  );
}

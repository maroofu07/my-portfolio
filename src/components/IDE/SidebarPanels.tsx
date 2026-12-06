'use client';

import { useMemo, useState } from 'react';
import { files } from '@/data/files';
import { projects } from '@/data/projects';
import { useWorkspace } from '@/hooks/useWorkspace';
import { FileIcon } from './FileIcon';
import { FileRow } from './FileExplorer';

function PanelTitle({ children }: { children: React.ReactNode }) {
  return <div className="px-4 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-wide text-fg2">{children}</div>;
}

export function SearchPanel() {
  const [q, setQ] = useState('');
  const { openFile } = useWorkspace();
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    return files.filter((f) => `${f.id} ${f.searchText}`.toLowerCase().includes(needle));
  }, [q]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PanelTitle>Search</PanelTitle>
      <div className="px-3 pb-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search files and content"
          aria-label="Search files and content"
          className="w-full rounded-sm border border-line bg-[#3C3C3C] px-2 py-1.5 text-[13px] text-fg placeholder:text-muted focus:border-status focus:outline-none"
        />
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {results.map((f) => (
          <li key={f.id}>
            <button type="button" onClick={() => openFile(f.id)} className="flex w-full items-center gap-2 px-4 py-1.5 text-left text-[13px] hover:bg-hover">
              <FileIcon icon={f.icon} />
              <span className="truncate">{f.name}</span>
              {f.folder && <span className="truncate text-xs text-muted">{f.folder}/</span>}
            </button>
          </li>
        ))}
        {q.trim() && results.length === 0 && <li className="px-4 py-2 text-[13px] text-muted">No results for “{q.trim()}”.</li>}
      </ul>
    </div>
  );
}

export function ProjectsPanel() {
  const list = files.filter((f) => f.folder === 'projects');
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PanelTitle>Projects</PanelTitle>
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {list.map((f) => {
          const p = projects.find((x) => x.id === f.ref);
          return (
            <li key={f.id}>
              <FileRow file={f} />
              {p && <p className="truncate pb-1 pl-[46px] pr-3 text-[11px] text-muted">{p.stack.slice(0, 3).join(' · ')}</p>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function LabsPanel() {
  const groups = [
    { title: 'linux/', list: files.filter((f) => f.folder === 'linux') },
    { title: 'devops/', list: files.filter((f) => f.folder === 'devops') },
  ];
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PanelTitle>Linux and DevOps learning</PanelTitle>
      <p className="px-4 pb-3 text-xs leading-5 text-muted">Learning notes and illustrative examples. Not production experience.</p>
      <div className="min-h-0 flex-1 overflow-y-auto pb-4">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wide text-fg2">{g.title}</p>
            <ul>{g.list.map((f) => <li key={f.id}><FileRow file={f} /></li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  );
}

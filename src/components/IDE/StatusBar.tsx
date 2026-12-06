'use client';

import { VscSourceControl } from 'react-icons/vsc';
import { getFile, pathOf } from '@/data/files';
import { site } from '@/data/site';
import { useWorkspace } from '@/hooks/useWorkspace';

export function StatusBar() {
  const { active, cursor } = useWorkspace();
  const file = active ? getFile(active) : undefined;
  return (
    <footer className="flex h-[22px] shrink-0 items-center justify-between gap-3 bg-status px-3 text-[11px] text-white">
      <div className="flex min-w-0 items-center gap-4">
        <span className="flex items-center gap-1 whitespace-nowrap" title="Simulated branch label. Not live Git data.">
          <VscSourceControl aria-hidden /> {site.branch}
        </span>
        <span className="hidden whitespace-nowrap md:inline">Java Backend</span>
        <span className="hidden whitespace-nowrap md:inline">Linux</span>
        <span className="hidden whitespace-nowrap md:inline">Learning DevOps</span>
        {file && <span className="hidden truncate lg:inline">{pathOf(file).slice(1).join('/')}</span>}
      </div>
      <div className="flex items-center gap-4 whitespace-nowrap">
        {cursor && <span>Ln {cursor.ln}, Col {cursor.col}</span>}
        {file && <span>{file.language}</span>}
        <span className="hidden sm:inline">{site.location}</span>
        <span className="hidden sm:inline">UTF-8</span>
      </div>
    </footer>
  );
}

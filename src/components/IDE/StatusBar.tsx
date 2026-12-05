'use client';

import { getFile, pathOf } from '@/data/files';
import { useWorkspace } from '@/hooks/useWorkspace';

export function StatusBar() {
  const { active, cursor } = useWorkspace();
  const file = active ? getFile(active) : undefined;
  return (
    <footer className="flex h-[22px] shrink-0 items-center justify-between gap-3 bg-status px-3 text-[11px] text-white">
      <div className="flex min-w-0 items-center gap-4">
        <span className="whitespace-nowrap">● Portfolio ready</span>
        {file && <span className="hidden truncate sm:inline">{pathOf(file).slice(1).join('/')}</span>}
      </div>
      <div className="flex items-center gap-4 whitespace-nowrap">
        {cursor && <span>Ln {cursor.ln}, Col {cursor.col}</span>}
        {file && <span>{file.language}</span>}
        <span className="hidden sm:inline">UTF-8</span>
      </div>
    </footer>
  );
}

'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { VscChevronDown, VscChevronRight, VscFolder, VscFolderOpened } from 'react-icons/vsc';
import { buildTree, type FileDef } from '@/data/files';
import { useWorkspace } from '@/hooks/useWorkspace';
import { cn } from '@/lib/utils';
import { FileIcon } from './FileIcon';

const tree = buildTree();

export function FileRow({ file, depth = 0 }: { file: FileDef; depth?: number }) {
  const { openFile, active } = useWorkspace();
  const selected = active === file.id;
  return (
    <button
      type="button"
      onClick={() => openFile(file.id)}
      aria-current={selected ? 'page' : undefined}
      style={{ paddingLeft: 12 + depth * 14 + 18 }}
      className={cn(
        'flex h-[26px] w-full items-center gap-2 pr-2 text-left text-[13px] transition-colors',
        selected ? 'bg-selected text-white' : 'text-fg hover:bg-hover',
      )}
    >
      <FileIcon icon={file.icon} />
      <span className="truncate">{file.name}</span>
    </button>
  );
}

export function FileExplorer() {
  const { expanded, toggleFolder } = useWorkspace();
  return (
    <nav aria-label="File explorer" className="flex min-h-0 flex-1 flex-col">
      <div className="px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-fg2">Explorer</div>
      <div className="flex items-center gap-1 px-2 py-1 text-[11px] font-bold uppercase text-fg">
        <VscChevronDown size={14} aria-hidden /> MAROOF.DEV
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto pb-4">
        {tree.map((item) =>
          item.type === 'file' ? (
            <li key={item.file.id}><FileRow file={item.file} /></li>
          ) : (
            <li key={item.name}>
              <button
                type="button"
                aria-expanded={expanded[item.name]}
                onClick={() => toggleFolder(item.name)}
                className="flex h-[26px] w-full items-center gap-1.5 pl-3 pr-2 text-left text-[13px] text-fg hover:bg-hover"
              >
                {expanded[item.name] ? <VscChevronDown size={14} aria-hidden /> : <VscChevronRight size={14} aria-hidden />}
                {expanded[item.name] ? <VscFolderOpened className="text-[#DCB67A]" aria-hidden /> : <VscFolder className="text-[#DCB67A]" aria-hidden />}
                <span>{item.name}/</span>
              </button>
              <AnimatePresence initial={false}>
                {expanded[item.name] && (
                  <motion.ul
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    {item.children.map((f) => <li key={f.id}><FileRow file={f} depth={1} /></li>)}
                  </motion.ul>
                )}
              </AnimatePresence>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { files } from '@/data/files';
import { useWorkspace } from '@/hooks/useWorkspace';
import { cn } from '@/lib/utils';

interface Item { id: string; label: string; hint: string; run: () => void }

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen, openFile, showSidebar, setDrawerOpen } = useWorkspace();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const uid = useId();

  const items = useMemo<Item[]>(() => {
    const open = (id: string) => () => openFile(id);
    const sidebar = (v: 'projects') => () => { showSidebar(v); setDrawerOpen(true); };
    const curated: Item[] = [
      { id: 'about', label: 'About', hint: 'about.md', run: open('about.md') },
      { id: 'projects', label: 'Projects', hint: 'Browse projects', run: sidebar('projects') },
      { id: 'skills', label: 'Skills', hint: 'skills/backend.json', run: open('skills/backend.json') },
      { id: 'linux', label: 'Linux Lab', hint: 'labs/linux-lab.sh', run: open('labs/linux-lab.sh') },
      { id: 'docker', label: 'Docker Lab', hint: 'labs/docker-lab.yml', run: open('labs/docker-lab.yml') },
      { id: 'aws', label: 'AWS Lab', hint: 'labs/aws-lab.md', run: open('labs/aws-lab.md') },
      { id: 'cicd', label: 'CI/CD Lab', hint: 'labs/cicd-pipeline.yml', run: open('labs/cicd-pipeline.yml') },
      { id: 'resume', label: 'Resume', hint: 'resume.pdf', run: open('resume.pdf') },
      { id: 'contact', label: 'Contact', hint: 'contact.md', run: open('contact.md') },
      { id: 'terminal', label: 'Terminal', hint: 'Open the terminal', run: open('terminal') },
      { id: 'experience', label: 'Experience', hint: 'experience.md', run: open('experience.md') },
      { id: 'education', label: 'Education', hint: 'education.md', run: open('education.md') },
    ];
    const rest = files
      .filter((f) => f.folder === 'projects' || f.folder === 'skills')
      .map<Item>((f) => ({ id: f.id, label: f.name, hint: f.id, run: open(f.id) }));
    return [...curated, ...rest];
  }, [openFile, showSidebar, setDrawerOpen]);

  const results = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return items;
    return items.filter((i) => `${i.label} ${i.hint}`.toLowerCase().includes(n));
  }, [items, q]);

  const close = () => setPaletteOpen(false);

  useEffect(() => {
    if (paletteOpen) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setQ('');
      setSel(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      returnFocus.current?.focus?.();
      returnFocus.current = null;
    }
  }, [paletteOpen]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel, results]);

  const choose = (i: Item | undefined) => {
    if (!i) return;
    setPaletteOpen(false);
    // Run after the palette has released focus so the opened view can take it.
    setTimeout(i.run, 0);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => (results.length ? (s + 1) % results.length : 0)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => (results.length ? (s - 1 + results.length) % results.length : 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(results[sel]); }
    else if (e.key === 'Tab') { e.preventDefault(); } // keep focus inside the dialog
  };

  return (
    <AnimatePresence>
      {paletteOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-3 pt-[12vh]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            onKeyDown={onKeyDown}
            initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.12 }}
            className="w-full max-w-xl overflow-hidden rounded-md border border-line bg-[#252526] shadow-2xl"
          >
            <input
              ref={inputRef}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${uid}-list`}
              aria-activedescendant={results[sel] ? `${uid}-${results[sel].id}` : undefined}
              aria-label="Search commands and files"
              value={q}
              onChange={(e) => { setQ(e.target.value); setSel(0); }}
              placeholder="Type to search: about, docker, resume…"
              className="w-full border-b border-line bg-[#3C3C3C] px-4 py-3 text-sm text-fg placeholder:text-muted focus:outline-none"
            />
            <ul id={`${uid}-list`} ref={listRef} role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto py-1">
              {results.map((r, i) => (
                <li
                  key={r.id}
                  id={`${uid}-${r.id}`}
                  role="option"
                  aria-selected={i === sel}
                  onMouseMove={() => setSel(i)}
                  onClick={() => choose(r)}
                  className={cn('flex cursor-pointer items-center justify-between gap-4 px-4 py-2 text-sm', i === sel ? 'bg-[#04395E] text-white' : 'text-fg')}
                >
                  <span>{r.label}</span>
                  <span className="truncate font-mono text-xs text-muted">{r.hint}</span>
                </li>
              ))}
              {results.length === 0 && <li className="px-4 py-3 text-sm text-muted">No matching results.</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

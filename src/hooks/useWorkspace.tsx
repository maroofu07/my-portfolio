'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DEFAULT_FILE, getFile, type FolderName } from '@/data/files';

export type SidebarView = 'explorer' | 'search' | 'projects' | 'labs';

interface Cursor { ln: number; col: number }

interface Workspace {
  tabs: string[];
  active: string | null;
  openFile: (id: string) => void;
  closeTab: (id: string) => void;
  activate: (id: string) => void;
  sidebar: SidebarView | null;
  setSidebar: (v: SidebarView) => void;
  showSidebar: (v: SidebarView) => void;
  toggleSidebar: () => void;
  expanded: Record<FolderName, boolean>;
  toggleFolder: (f: FolderName) => void;
  panelOpen: boolean;
  togglePanel: () => void;
  setPanelOpen: (v: boolean) => void;
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  cursor: Cursor | null;
  setCursor: (c: Cursor | null) => void;
  lastEditorFile: string | null;
  resumeAvailable: boolean;
}

const Ctx = createContext<Workspace | null>(null);

export function useWorkspace(): Workspace {
  const v = useContext(Ctx);
  if (!v) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return v;
}

export function WorkspaceProvider({ children, resumeAvailable }: { children: ReactNode; resumeAvailable: boolean }) {
  const [tabs, setTabs] = useState<string[]>([DEFAULT_FILE]);
  const [active, setActive] = useState<string | null>(DEFAULT_FILE);
  const [sidebar, setSidebarState] = useState<SidebarView | null>('explorer');
  const [expanded, setExpanded] = useState<Record<FolderName, boolean>>({ projects: true, skills: false, linux: false, devops: false });
  const [panelOpen, setPanelOpen] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const [lastEditorFile, setLastEditorFile] = useState<string | null>(null);
  const hydrated = useRef(false);

  const openFile = useCallback((id: string) => {
    const f = getFile(id);
    if (!f) return;
    setTabs((t) => (t.includes(id) ? t : [...t, id]));
    setActive(id);
    setCursor(null);
    if (f.folder) setExpanded((e) => ({ ...e, [f.folder!]: true }));
    if (id !== 'terminal') setLastEditorFile(id);
    setDrawerOpen(false);
  }, []);

  const closeTab = useCallback((id: string) => {
    setTabs((t) => {
      const idx = t.indexOf(id);
      if (idx === -1) return t;
      const next = t.filter((x) => x !== id);
      setActive((cur) => (cur === id ? (next[idx] ?? next[idx - 1] ?? null) : cur));
      return next;
    });
    setCursor(null);
  }, []);

  const activate = useCallback((id: string) => {
    setActive(id);
    setCursor(null);
    if (id !== 'terminal') setLastEditorFile(id);
  }, []);

  const setSidebar = useCallback((v: SidebarView) => {
    setSidebarState((cur) => (cur === v ? null : v));
  }, []);

  // Deep link: #/about.md opens that file on first load.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.replace(/^#\/?/, ''));
      if (id && getFile(id)) openFile(id);
    };
    fromHash();
    hydrated.current = true;
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [openFile]);

  useEffect(() => {
    if (!hydrated.current) return;
    const url = active && active !== DEFAULT_FILE ? `#/${active}` : window.location.pathname + window.location.search;
    window.history.replaceState(null, '', url);
  }, [active]);

  const value = useMemo<Workspace>(
    () => ({
      tabs, active, openFile, closeTab, activate,
      sidebar, setSidebar, showSidebar: (v) => setSidebarState(v), toggleSidebar: () => setSidebarState((s) => (s ? null : 'explorer')),
      expanded, toggleFolder: (f) => setExpanded((e) => ({ ...e, [f]: !e[f] })),
      panelOpen, togglePanel: () => setPanelOpen((p) => !p), setPanelOpen,
      paletteOpen, setPaletteOpen, drawerOpen, setDrawerOpen,
      cursor, setCursor, lastEditorFile, resumeAvailable,
    }),
    [tabs, active, openFile, closeTab, activate, sidebar, setSidebar, expanded, panelOpen, paletteOpen, drawerOpen, cursor, lastEditorFile, resumeAvailable],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

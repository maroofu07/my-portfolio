'use client';

import { useWorkspace } from '@/hooks/useWorkspace';
import { FileExplorer } from './FileExplorer';
import { LabsPanel, ProjectsPanel, SearchPanel } from './SidebarPanels';

export function Sidebar() {
  const { sidebar } = useWorkspace();
  return (
    <aside className="flex h-full min-h-0 w-full flex-col bg-sidebar">
      {(sidebar === 'explorer' || sidebar === null) && <FileExplorer />}
      {sidebar === 'search' && <SearchPanel />}
      {sidebar === 'projects' && <ProjectsPanel />}
      {sidebar === 'labs' && <LabsPanel />}
    </aside>
  );
}

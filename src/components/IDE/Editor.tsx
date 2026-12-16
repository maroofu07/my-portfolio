'use client';

import { motion } from 'framer-motion';
import { getFile } from '@/data/files';
import { content } from '@/data/content.generated';
import { educationMarkdown } from '@/data/education';
import { useWorkspace } from '@/hooks/useWorkspace';
import { AWSLab } from '../Features/AWSLab';
import { CICDLab } from '../Features/CICDLab';
import { ContactView } from '../Features/ContactView';
import { DockerLab } from '../Features/DockerLab';
import { LinuxCommands } from '../Features/LinuxCommands';
import { LinuxLab } from '../Lab/LinuxLab';
import { ProfileView } from '../Features/ProfileView';
import { RoadmapView } from '../Features/RoadmapView';
import { ScriptView } from '../Features/ScriptView';
import { MarkdownView } from '../Features/MarkdownView';
import { ProjectViewer } from '../Features/ProjectViewer';
import { ResumeView } from '../Features/ResumeView';
import { SkillViewer } from '../Features/SkillViewer';


function EmptyState() {
  const { openFile, setPaletteOpen } = useWorkspace();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-fg2">
      <p className="font-mono text-4xl text-wash/10">{'{ }'}</p>
      <p className="text-sm">No file is open.</p>
      <div className="flex flex-wrap justify-center gap-2 text-sm">
        <button type="button" onClick={() => setPaletteOpen(true)} className="rounded-sm border border-line px-3 py-1.5 hover:bg-hover">Open command palette <kbd className="ml-1 font-mono text-xs text-muted">Ctrl K</kbd></button>
        <button type="button" onClick={() => openFile('about.md')} className="rounded-sm border border-line px-3 py-1.5 hover:bg-hover">Open about.md</button>
        <button type="button" onClick={() => openFile('terminal')} className="rounded-sm border border-line px-3 py-1.5 hover:bg-hover">Open terminal</button>
      </div>
    </div>
  );
}

function Content({ id }: { id: string }) {
  const f = getFile(id);
  if (!f) return null;
  switch (f.kind) {
    case 'about': return <MarkdownView source={content.about ?? ''}><RoadmapView /></MarkdownView>;
    case 'profile': return <ProfileView />;
    case 'notes': return <MarkdownView source={content[f.ref ?? ''] ?? ''} banner={f.banner} />;
    case 'education': return <MarkdownView source={educationMarkdown()} />;
    case 'script': return <ScriptView source={content[f.ref ?? ''] ?? ''} />;
    case 'skills': return <SkillViewer groupId={f.ref ?? ''} />;
    case 'project': return <ProjectViewer projectId={f.ref ?? ''} />;
    case 'linux-commands': return <LinuxCommands />;
    case 'linux-lab': return <LinuxLab />;
    case 'docker-lab': return <DockerLab />;
    case 'aws-lab': return <AWSLab />;
    case 'cicd-lab': return <CICDLab />;
    case 'resume': return <ResumeView />;
    case 'contact': return <ContactView />;
    default: return null;
  }
}

/** Renders the active non-terminal file. The terminal is rendered by IDELayout. */
export function Editor({ id }: { id: string | null }) {
  if (!id) return <EmptyState />;
  const resume = getFile(id)?.kind === 'resume';
  return (
    <motion.div
      key={id}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14 }}
      className={resume ? 'h-full' : 'min-h-full'}
    >
      <Content id={id} />
    </motion.div>
  );
}

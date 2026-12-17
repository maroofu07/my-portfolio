import { projects } from './projects';
import { skillGroups } from './skills';

export type FileKind =
  | 'terminal'
  | 'about'
  | 'profile'
  | 'notes'
  | 'script'
  | 'skills'
  | 'project'
  | 'linux-commands'
  | 'linux-lab'
  | 'docker-lab'
  | 'aws-lab'
  | 'cicd-lab'
  | 'education'
  | 'resume'
  | 'contact';

export type IconKey = 'terminal' | 'markdown' | 'json' | 'java' | 'text' | 'shell' | 'yaml' | 'pdf';

export const FOLDERS = ['projects', 'skills', 'linux', 'devops'] as const;
export type FolderName = (typeof FOLDERS)[number];

export interface FileDef {
  id: string;
  name: string;
  folder?: FolderName;
  kind: FileKind;
  icon: IconKey;
  /** Language mode shown in the status bar. */
  language: string;
  /** Extra data key: project id, skill group id or content key. */
  ref?: string;
  /** Shown as a banner above the content: learning notes are never presented as shipped work. */
  banner?: 'learning' | 'example';
  /** Short text used by the Search view. */
  searchText: string;
}

const projectFiles: FileDef[] = projects.map((p) => ({
  id: `projects/${p.fileName}`,
  name: p.fileName,
  folder: 'projects',
  kind: 'project',
  icon: p.fileName.endsWith('.md') ? 'markdown' : 'java',
  language: p.fileName.endsWith('.md') ? 'Markdown' : 'Java',
  ref: p.id,
  searchText: `${p.name} ${p.overview} ${p.stack.join(' ')} ${p.features.join(' ')}`,
}));

const skillFiles: FileDef[] = skillGroups.map((g) => ({
  id: `skills/${g.id}.json`,
  name: `${g.id}.json`,
  folder: 'skills',
  kind: 'skills',
  icon: 'json',
  language: 'JSON',
  ref: g.id,
  searchText: `${g.title} ${g.summary} ${g.categories.flatMap((c) => c.items.map((i) => i.name)).join(' ')}`,
}));

const note = (folder: FolderName, name: string, ref: string, search: string, banner: FileDef['banner'] = 'learning'): FileDef => ({
  id: `${folder}/${name}`, name, folder, kind: 'notes', icon: 'markdown', language: 'Markdown', ref, banner, searchText: search,
});

export const files: FileDef[] = [
  { id: 'terminal', name: 'terminal', kind: 'terminal', icon: 'terminal', language: 'Shell', searchText: 'terminal commands help whoami' },
  { id: 'about.md', name: 'about.md', kind: 'about', icon: 'markdown', language: 'Markdown', ref: 'about', searchText: 'about introduction Java Spring Boot Linux DevOps roadmap Bhopal' },
  { id: 'profile.txt', name: 'profile.txt', kind: 'profile', icon: 'text', language: 'Plain Text', searchText: 'profile portrait ascii sketch photo face' },
  { id: 'resume.pdf', name: 'resume.pdf', kind: 'resume', icon: 'pdf', language: 'PDF', searchText: 'resume cv download' },
  { id: 'experience.md', name: 'experience.md', kind: 'notes', icon: 'markdown', language: 'Markdown', ref: 'experience', searchText: 'experience Amazon VCS Associate US Customer Support Chat Process' },
  { id: 'education.md', name: 'education.md', kind: 'education', icon: 'markdown', language: 'Markdown', searchText: 'education RKDF University Bhopal' },
  ...projectFiles,
  ...skillFiles,
  { id: 'linux/linux-lab', name: 'linux-lab', folder: 'linux', kind: 'linux-lab', icon: 'terminal', language: 'Simulated Linux', searchText: 'linux lab simulator terminal practice commands virtual filesystem chmod ls mkdir systemctl challenges learning mode' },
  { ...note('linux', 'commands.md', '', 'linux commands playground pwd ls cd grep find chmod ps df free ping curl systemctl tar', 'learning'), kind: 'linux-commands' },
  note('linux', 'permissions.md', 'linux-permissions', 'permissions chmod chown chgrp sudo users groups rwx numeric symbolic'),
  note('linux', 'networking.md', 'linux-networking', 'networking ip ping curl wget ss netstat dns ports ssh troubleshooting'),
  note('linux', 'process-management.md', 'linux-process-management', 'process ps top htop kill systemctl journalctl services logs background'),
  { id: 'linux/bash-scripting.sh', name: 'bash-scripting.sh', folder: 'linux', kind: 'script', icon: 'shell', language: 'Shell Script', ref: 'bash-scripting', banner: 'example', searchText: 'bash scripting shell script variables loops tar grep' },
  note('linux', 'linux-learning-path.md', 'linux-learning-path', 'linux learning path fundamentals commands permissions packages networking bash'),
  note('devops', 'git-github.md', 'devops-git-github', 'git github branching merging pull requests commit merge conflicts'),
  { id: 'devops/docker.md', name: 'docker.md', folder: 'devops', kind: 'docker-lab', icon: 'markdown', language: 'Markdown', banner: 'example', searchText: 'docker containers images dockerfile compose volumes networks' },
  { id: 'devops/github-actions.yml', name: 'github-actions.yml', folder: 'devops', kind: 'cicd-lab', icon: 'yaml', language: 'YAML', banner: 'example', searchText: 'github actions workflow yaml build test docker pipeline' },
  { id: 'devops/aws-learning.md', name: 'aws-learning.md', folder: 'devops', kind: 'aws-lab', icon: 'markdown', language: 'Markdown', banner: 'learning', searchText: 'aws ec2 iam s3 vpc security groups cloud learning' },
  note('devops', 'kubernetes.md', 'devops-kubernetes', 'kubernetes pods deployments services namespaces yaml manifests orchestration'),
  note('devops', 'ci-cd.md', 'devops-ci-cd', 'ci cd continuous integration delivery deployment pipeline github actions'),
  { id: 'contact.md', name: 'contact.md', kind: 'contact', icon: 'markdown', language: 'Markdown', searchText: 'contact email github linkedin instagram message' },
];

export const DEFAULT_FILE = 'terminal';

export const getFile = (id: string) => files.find((f) => f.id === id);
export const findFileByName = (name: string) => {
  const n = name.trim().toLowerCase().replace(/^\.\//, '');
  return files.find((f) => f.id.toLowerCase() === n) ?? files.find((f) => f.name.toLowerCase() === n);
};
export const pathOf = (f: FileDef) => ['MAROOF.DEV', ...(f.folder ? [f.folder] : []), f.name];

export type TreeItem = { type: 'file'; file: FileDef } | { type: 'folder'; name: FolderName; children: FileDef[] };

export function buildTree(): TreeItem[] {
  const root = files.filter((f) => !f.folder);
  const byId = (id: string) => root.find((f) => f.id === id)!;
  const folder = (name: FolderName): TreeItem => ({ type: 'folder', name, children: files.filter((f) => f.folder === name) });
  return [
    { type: 'file', file: byId('terminal') },
    { type: 'file', file: byId('about.md') },
    { type: 'file', file: byId('profile.txt') },
    { type: 'file', file: byId('resume.pdf') },
    { type: 'file', file: byId('experience.md') },
    { type: 'file', file: byId('education.md') },
    folder('projects'),
    folder('skills'),
    folder('linux'),
    folder('devops'),
    { type: 'file', file: byId('contact.md') },
  ];
}

import { projects } from './projects';
import { skillGroups } from './skills';

export type FileKind =
  | 'terminal'
  | 'markdown'
  | 'skills'
  | 'project'
  | 'linux-lab'
  | 'docker-lab'
  | 'aws-lab'
  | 'cicd-lab'
  | 'resume'
  | 'contact';

export type IconKey = 'terminal' | 'markdown' | 'json' | 'java' | 'python' | 'shell' | 'yaml' | 'pdf';

export interface FileDef {
  id: string;
  name: string;
  /** Folder name, or undefined for root. */
  folder?: 'projects' | 'skills' | 'labs';
  kind: FileKind;
  icon: IconKey;
  /** Language mode shown in the status bar. */
  language: string;
  /** Extra data key, e.g. project id or markdown source id. */
  ref?: string;
  /** Short text used by the Search view. */
  searchText: string;
}

export const FOLDERS = ['projects', 'skills', 'labs'] as const;
export type FolderName = (typeof FOLDERS)[number];

const projectFiles: FileDef[] = projects.map((p) => ({
  id: `projects/${p.fileName}`,
  name: p.fileName,
  folder: 'projects',
  kind: 'project',
  icon: p.fileName.endsWith('.py') ? 'python' : 'java',
  language: p.fileName.endsWith('.py') ? 'Python' : 'Java',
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
  searchText: `${g.title} ${g.skills.map((s) => `${s.name} ${s.label}`).join(' ')}`,
}));

export const files: FileDef[] = [
  { id: 'terminal', name: 'terminal', kind: 'terminal', icon: 'terminal', language: 'Shell', searchText: 'terminal commands help whoami' },
  { id: 'about.md', name: 'about.md', kind: 'markdown', icon: 'markdown', language: 'Markdown', ref: 'about', searchText: 'about introduction Java Spring Boot REST APIs MySQL Linux Docker AWS DevOps' },
  { id: 'resume.pdf', name: 'resume.pdf', kind: 'resume', icon: 'pdf', language: 'PDF', searchText: 'resume cv download' },
  { id: 'experience.md', name: 'experience.md', kind: 'markdown', icon: 'markdown', language: 'Markdown', ref: 'experience', searchText: 'experience Amazon VCS Associate US Chat Support Startek Flipkart customer support' },
  { id: 'education.md', name: 'education.md', kind: 'markdown', icon: 'markdown', language: 'Markdown', ref: 'education', searchText: 'education BCA Bachelor of Computer Applications RKDF University Bhopal 2025' },
  ...projectFiles,
  ...skillFiles,
  { id: 'labs/linux-lab.sh', name: 'linux-lab.sh', folder: 'labs', kind: 'linux-lab', icon: 'shell', language: 'Shell Script', searchText: 'linux lab pwd whoami ls uname df free ps' },
  { id: 'labs/docker-lab.yml', name: 'docker-lab.yml', folder: 'labs', kind: 'docker-lab', icon: 'yaml', language: 'YAML', searchText: 'docker lab container dockerfile compose' },
  { id: 'labs/aws-lab.md', name: 'aws-lab.md', folder: 'labs', kind: 'aws-lab', icon: 'markdown', language: 'Markdown', searchText: 'aws lab ec2 iam vpc s3 security group' },
  { id: 'labs/cicd-pipeline.yml', name: 'cicd-pipeline.yml', folder: 'labs', kind: 'cicd-lab', icon: 'yaml', language: 'YAML', searchText: 'ci cd pipeline github actions build test docker image' },
  { id: 'contact.md', name: 'contact.md', kind: 'contact', icon: 'markdown', language: 'Markdown', searchText: 'contact email github linkedin message' },
];

export const DEFAULT_FILE = 'terminal';

export const getFile = (id: string) => files.find((f) => f.id === id);
export const findFileByName = (name: string) => {
  const n = name.trim().toLowerCase().replace(/^\.\//, '');
  return files.find((f) => f.id.toLowerCase() === n || f.name.toLowerCase() === n);
};
export const pathOf = (f: FileDef) => ['MAROOF.DEV', ...(f.folder ? [f.folder] : []), f.name];

/** Root-level order: files first as listed in the brief, then folders interleaved. */
export type TreeItem = { type: 'file'; file: FileDef } | { type: 'folder'; name: FolderName; children: FileDef[] };

export function buildTree(): TreeItem[] {
  const root = files.filter((f) => !f.folder);
  const byId = (id: string) => root.find((f) => f.id === id)!;
  const folder = (name: FolderName): TreeItem => ({
    type: 'folder',
    name,
    children: files.filter((f) => f.folder === name),
  });
  return [
    { type: 'file', file: byId('terminal') },
    { type: 'file', file: byId('about.md') },
    { type: 'file', file: byId('resume.pdf') },
    { type: 'file', file: byId('experience.md') },
    { type: 'file', file: byId('education.md') },
    folder('projects'),
    folder('skills'),
    folder('labs'),
    { type: 'file', file: byId('contact.md') },
  ];
}

/**
 * A tiny simulated file system built from the portfolio's own file list.
 * Nothing here touches the visitor's computer or any real file system.
 */
import { files, FOLDERS, type FileDef } from '@/data/files';

/** '' is the home directory ('~'); otherwise a folder name such as 'projects'. */
export type Cwd = string;

export const HOME_LABEL = '~';
export const promptPath = (cwd: Cwd) => (cwd ? `~/${cwd}` : '~');

const visible = files.filter((f) => f.id !== 'terminal');

export function isDir(path: string): boolean {
  return path === '' || (FOLDERS as readonly string[]).includes(path);
}

export function listDir(path: string): { dirs: string[]; files: FileDef[] } {
  if (path === '') return { dirs: [...FOLDERS], files: visible.filter((f) => !f.folder) };
  return { dirs: [], files: visible.filter((f) => f.folder === path) };
}

/** Resolve user input like '..', '~/projects' or 'skills/' against the current directory. Returns null if it is not a known path. */
export function resolvePath(cwd: Cwd, input: string): { kind: 'dir'; path: string } | { kind: 'file'; file: FileDef } | null {
  const raw = input.trim();
  if (raw === '' || raw === '~' || raw === '~/') return { kind: 'dir', path: '' };
  let parts: string[];
  if (raw.startsWith('~/') || raw.startsWith('/')) parts = raw.replace(/^~?\//, '').split('/');
  else parts = [...(cwd ? [cwd] : []), ...raw.split('/')];
  const out: string[] = [];
  for (const p of parts) {
    if (!p || p === '.') continue;
    if (p === '..') out.pop();
    else out.push(p);
  }
  if (out.length === 0) return { kind: 'dir', path: '' };
  if (out.length === 1 && isDir(out[0].toLowerCase())) return { kind: 'dir', path: out[0].toLowerCase() };
  const id = out.join('/');
  const f = visible.find((x) => x.id.toLowerCase() === id.toLowerCase());
  return f ? { kind: 'file', file: f } : null;
}

/** Entries of a directory as display names (folders get a trailing slash), used for tab completion. */
export function completions(cwd: Cwd, partial: string): string[] {
  const slash = partial.lastIndexOf('/');
  const dirPart = slash >= 0 ? partial.slice(0, slash + 1) : '';
  const prefix = (slash >= 0 ? partial.slice(slash + 1) : partial).toLowerCase();
  const target = resolvePath(cwd, dirPart || '.');
  if (!target || target.kind !== 'dir') return [];
  const { dirs, files: fl } = listDir(target.path);
  return [...dirs.map((d) => `${d}/`), ...fl.map((f) => f.name)]
    .filter((n) => n.toLowerCase().startsWith(prefix))
    .map((n) => dirPart + n);
}

/** A stable fake size so `ls -la` looks plausible and never changes between runs. */
export function fakeSize(name: string): number {
  let h = 7;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 9000;
  return 400 + h;
}

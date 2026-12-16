import type { LabState } from './state';
import { HOME, lookup } from './vfs';

export interface Challenge {
  id: string;
  title: string;
  hint: string;
  done: (s: LabState) => boolean;
}

const inProjects = (s: LabState, prefix: string) => [...s.events].some((e) => e.startsWith(prefix + `${HOME}/projects/`));

export const CHALLENGES: Challenge[] = [
  {
    id: 'mkdir',
    title: 'Create a directory called projects',
    hint: 'mkdir projects',
    done: (s) => lookup(s.root, `${HOME}/projects`)?.type === 'dir',
  },
  {
    id: 'file',
    title: 'Create a file inside it',
    hint: 'echo "hello lab" > projects/hello.txt   (or: touch projects/hello.txt)',
    done: (s) => {
      const d = lookup(s.root, `${HOME}/projects`);
      return !!d && Object.values(d.children).some((n) => n.type === 'file');
    },
  },
  {
    id: 'cat',
    title: 'Display its contents',
    hint: 'cat projects/hello.txt',
    done: (s) => inProjects(s, 'cat:'),
  },
  {
    id: 'chmod',
    title: 'Change its permissions',
    hint: 'chmod 755 projects/hello.txt   then   ls -l projects',
    done: (s) => inProjects(s, 'chmod:'),
  },
  {
    id: 'ps',
    title: 'Inspect the running processes',
    hint: 'ps aux   (or top)',
    done: (s) => s.events.has('ps') || s.events.has('top') || s.history.some((h) => /^(sudo\s+)?ps\b/.test(h) || h === 'top'),
  },
  {
    id: 'df',
    title: 'Check disk usage',
    hint: 'df -h   (or: du -sh ~)',
    done: (s) => s.events.has('df') || s.events.has('du'),
  },
];

export const EXAMPLES = ['pwd', 'ls -la', 'mkdir projects', 'cat welcome.txt', 'df -h', 'ps aux', 'systemctl status nginx', 'ss -tuln'];

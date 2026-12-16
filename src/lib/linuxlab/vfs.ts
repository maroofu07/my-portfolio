/**
 * In-memory virtual filesystem for the Linux Lab.
 * Pure data and functions: no DOM, no Node APIs, no network. Nothing here can touch a real filesystem.
 */
export type Who = 'maroof' | 'root';

export interface VNode {
  type: 'file' | 'dir';
  mode: number; // e.g. 0o755
  owner: string;
  group: string;
  mtime: string;
  content: string; // files only
  children: Record<string, VNode>; // dirs only
}

export const NOW = 'Dec 15 10:30';
export const HOME = '/home/maroof';

export const file = (content: string, mode = 0o644, owner = 'maroof', group = owner): VNode => ({ type: 'file', mode, owner, group, mtime: NOW, content, children: {} });
export const dir = (children: Record<string, VNode> = {}, mode = 0o755, owner = 'root', group = owner): VNode => ({ type: 'dir', mode, owner, group, mtime: NOW, content: '', children });

export function initialTree(): VNode {
  const nginxAccess = [
    '203.0.113.7 - - [15/Dec/2026:10:12:04 +0000] "GET / HTTP/1.1" 200 612 "-" "curl/8.5.0"',
    '203.0.113.7 - - [15/Dec/2026:10:12:09 +0000] "GET /missing HTTP/1.1" 404 153 "-" "curl/8.5.0"',
    '198.51.100.23 - - [15/Dec/2026:10:14:41 +0000] "GET /health HTTP/1.1" 200 2 "-" "kube-probe"',
  ].join('\n') + '\n';
  return dir({
    bin: dir({}),
    etc: dir({
      hostname: file('lab-server\n', 0o644, 'root'),
      'os-release': file('PRETTY_NAME="Ubuntu 24.04 LTS (simulated)"\nNAME="Ubuntu"\nVERSION_ID="24.04"\n', 0o644, 'root'),
      nginx: dir({ 'nginx.conf': file('worker_processes auto;\nevents { worker_connections 768; }\nhttp {\n  server {\n    listen 80;\n    root /var/www/html;\n  }\n}\n', 0o644, 'root') }),
      shadow: file('(not readable without root)\n', 0o640, 'root', 'shadow'),
    }),
    home: dir({
      maroof: dir(
        {
          '.bashrc': file('# ~/.bashrc (simulated)\nalias ll="ls -la"\n'),
          'welcome.txt': file('Welcome to the Linux Lab.\nThis is a simulated environment: try ls, cd, mkdir, cat, chmod.\nType "help" to see every command.\n'),
          'notes.md': file('# Notes\n- Practise one command at a time\n- Read the output carefully\n- Errors are information\n'),
          scripts: dir(
            {
              'backup.sh': file('#!/bin/bash\n# Simulated backup script\necho "backing up..."\n', 0o644),
            },
            0o755,
            'maroof',
          ),
        },
        0o750,
        'maroof',
      ),
    }),
    root: dir({ 'secret.txt': file('only root can read this\n', 0o600, 'root') }, 0o700, 'root'),
    tmp: dir({}, 0o777),
    usr: dir({ bin: dir({}) }),
    var: dir({
      log: dir({
        syslog: file('Dec 15 10:00:01 lab-server systemd[1]: Started Daily apt download activities.\nDec 15 10:05:12 lab-server CRON[1301]: (root) CMD (command -v debian-sa1)\n', 0o644, 'syslog', 'adm'),
        nginx: dir({ 'access.log': file(nginxAccess, 0o644, 'www-data', 'adm'), 'error.log': file('2026/12/15 10:12:09 [error] 689#689: *2 open() "/var/www/html/missing" failed (2: No such file or directory)\n', 0o644, 'www-data', 'adm') }),
      }),
      www: dir({ html: dir({ 'index.html': file('<h1>It works (simulated)</h1>\n', 0o644, 'root') }) }),
    }),
  });
}

export function normalize(path: string, cwd: string): string {
  let p = path;
  if (p === '~' || p.startsWith('~/')) p = HOME + p.slice(1);
  if (!p.startsWith('/')) p = `${cwd}/${p}`;
  const out: string[] = [];
  for (const part of p.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return '/' + out.join('/');
}

export const parts = (abs: string) => abs.split('/').filter(Boolean);
export const parentOf = (abs: string) => '/' + parts(abs).slice(0, -1).join('/');
export const baseOf = (abs: string) => parts(abs).slice(-1)[0] ?? '/';

export function lookup(root: VNode, abs: string): VNode | null {
  let n: VNode = root;
  for (const p of parts(abs)) {
    if (n.type !== 'dir') return null;
    const next = n.children[p];
    if (!next) return null;
    n = next;
  }
  return n;
}

/** Unix-style permission check using the owner / group / other classes (maroof's group is maroof). */
export function can(n: VNode, who: Who, bit: 'r' | 'w' | 'x'): boolean {
  if (who === 'root') return bit !== 'x' || n.type === 'dir' || (n.mode & 0o111) !== 0;
  const shift = n.owner === who ? 6 : n.group === who ? 3 : 0;
  const mask = bit === 'r' ? 4 : bit === 'w' ? 2 : 1;
  return ((n.mode >> shift) & mask) !== 0;
}

export function modeString(n: VNode): string {
  const f = (v: number) => (v & 4 ? 'r' : '-') + (v & 2 ? 'w' : '-') + (v & 1 ? 'x' : '-');
  return (n.type === 'dir' ? 'd' : '-') + f(n.mode >> 6) + f(n.mode >> 3) + f(n.mode);
}

export function sizeOf(n: VNode): number {
  return n.type === 'file' ? n.content.length : 4096;
}

/** Disk usage in bytes: files by content size, directories as 4096 plus children. */
export function usage(n: VNode): number {
  return n.type === 'file' ? n.content.length : 4096 + Object.values(n.children).reduce((s, c) => s + usage(c), 0);
}

export function cloneTree(n: VNode): VNode {
  return { ...n, children: Object.fromEntries(Object.entries(n.children).map(([k, v]) => [k, cloneTree(v)])) };
}

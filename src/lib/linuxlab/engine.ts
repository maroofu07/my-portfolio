/**
 * Linux Lab command engine. A pure, deterministic simulator: it reads and writes an in-memory LabState and returns
 * text. It never touches a real filesystem, process, network or shell (there is no eval, no child process and no I/O).
 */
import { COMMANDS, DOCS, explainLine } from './explain';
import { initialState, type LabState, type Proc, type ServiceName } from './state';
import { HOME, NOW, baseOf, can, dir, file, lookup, modeString, normalize, parentOf, sizeOf, type VNode, type Who, cloneTree } from './vfs';

export interface Result {
  lines: string[];
  ok: boolean;
  clear?: boolean;
}

type Out = { lines: string[]; ok: boolean };
const ok = (...lines: string[]): Out => ({ lines, ok: true });
const fail = (...lines: string[]): Out => ({ lines, ok: false });

interface Ctx {
  s: LabState;
  who: Who;
  stdin: string[] | null;
}

interface Tok {
  v: string;
  op: boolean;
  raw: boolean; // single-quoted: no expansion
}

const REAL_BUT_UNSUPPORTED = new Set(['vim', 'nano', 'vi', 'less', 'more', 'head', 'tail', 'find', 'curl', 'wget', 'ssh', 'scp', 'apt', 'apt-get', 'yum', 'docker', 'git', 'man', 'tar', 'awk', 'sed', 'sort', 'uniq', 'wc', 'cut', 'ln', 'which', 'env', 'export', 'bash', 'sh', 'python', 'python3', 'node', 'java', 'mount', 'lsblk', 'uptime', 'netstat', 'htop', 'killall', 'useradd', 'su', 'passwd', 'cron', 'crontab', 'date']);

export function tokenize(line: string, s: LabState): Tok[] | string {
  const toks: Tok[] = [];
  let cur = '';
  let has = false;
  let raw = false;
  const env: Record<string, string> = { HOME, USER: 'maroof', PWD: s.cwd, HOSTNAME: 'lab-server', SHELL: '/bin/bash' };
  const push = () => {
    if (has) toks.push({ v: cur, op: false, raw });
    cur = '';
    has = false;
    raw = false;
  };
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === "'") {
      const j = line.indexOf("'", i + 1);
      if (j < 0) return "bash: unexpected EOF while looking for matching `''";
      cur += line.slice(i + 1, j);
      has = true;
      raw = true;
      i = j;
    } else if (c === '"') {
      let j = i + 1;
      let seg = '';
      while (j < line.length && line[j] !== '"') {
        if (line[j] === '\\' && '"\\$'.includes(line[j + 1] ?? '')) { seg += line[j + 1]; j += 2; continue; }
        seg += line[j++];
      }
      if (j >= line.length) return 'bash: unexpected EOF while looking for matching `"\'';
      cur += seg.replace(/\$([A-Z_]+)/g, (_m, k: string) => env[k] ?? '');
      has = true;
      i = j;
    } else if (c === '\\' && i + 1 < line.length) {
      cur += line[++i];
      has = true;
    } else if (c === ' ' || c === '\t') push();
    else if (c === '|' || c === '>') {
      push();
      if (c === '>' && line[i + 1] === '>') { toks.push({ v: '>>', op: true, raw: false }); i++; } else toks.push({ v: c, op: true, raw: false });
    } else if (c === '$') {
      const m = /^\$([A-Z_]+)/.exec(line.slice(i));
      if (m) { cur += env[m[1]] ?? ''; i += m[0].length - 1; } else cur += c;
      has = true;
    } else {
      cur += c;
      has = true;
    }
  }
  push();
  return toks;
}

function expandGlobs(args: string[], s: LabState): string[] {
  return args.flatMap((a) => {
    if (!a.includes('*') || a.startsWith('-')) return [a];
    const abs = normalize(a, s.cwd);
    const parent = lookup(s.root, parentOf(abs));
    if (!parent || parent.type !== 'dir') return [a];
    const re = new RegExp('^' + baseOf(abs).replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$');
    const hits = Object.keys(parent.children).filter((n) => re.test(n) && (!n.startsWith('.') || baseOf(abs).startsWith('.'))).sort();
    if (!hits.length) return [a];
    const prefix = a.includes('/') ? a.slice(0, a.lastIndexOf('/') + 1) : '';
    return hits.map((n) => prefix + n);
  });
}

const GLOB_CMDS = new Set(['ls', 'cat', 'rm', 'cp', 'mv', 'chmod', 'chown', 'du', 'touch']);

const flagsOf = (args: string[]) => ({
  flags: new Set(args.filter((a) => /^-[A-Za-z]+$/.test(a)).flatMap((a) => a.slice(1).split(''))),
  rest: args.filter((a) => !/^-[A-Za-z]+$/.test(a)),
});

const human = (bytes: number) => {
  if (bytes < 1024) return `${bytes}`;
  const units = ['K', 'M', 'G'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${v < 10 ? v.toFixed(1) : Math.round(v)}${units[i]}`;
};

const tick = (s: LabState) => {
  s.clock += 3;
  return `10:${String(30 + Math.floor(s.clock / 60)).padStart(2, '0')}:${String(s.clock % 60).padStart(2, '0')}`;
};

// ---------- command implementations ----------

type Cmd = (c: Ctx, args: string[]) => Out;

function resolveDirParent(c: Ctx, abs: string): { parent: VNode; name: string } | string {
  const parent = lookup(c.s.root, parentOf(abs));
  if (!parent) return 'No such file or directory';
  if (parent.type !== 'dir') return 'Not a directory';
  return { parent, name: baseOf(abs) };
}

const pwd: Cmd = (c) => ok(c.s.cwd);

const cd: Cmd = (c, a) => {
  const target = a[0] === '-' ? c.s.prev : a[0] ?? HOME;
  const abs = normalize(target, c.s.cwd);
  const n = lookup(c.s.root, abs);
  if (!n) return fail(`bash: cd: ${a[0]}: No such file or directory`);
  if (n.type !== 'dir') return fail(`bash: cd: ${a[0]}: Not a directory`);
  if (!can(n, c.who, 'x')) return fail(`bash: cd: ${a[0]}: Permission denied`);
  c.s.prev = c.s.cwd;
  c.s.cwd = abs;
  return a[0] === '-' ? ok(abs) : ok();
};

const ls: Cmd = (c, a) => {
  const { flags, rest } = flagsOf(a);
  const long = flags.has('l');
  const all = flags.has('a');
  const hum = flags.has('h');
  const targets = rest.length ? rest : ['.'];
  const lines: string[] = [];
  let good = true;
  const fmtSize = (n: VNode) => (hum ? human(sizeOf(n)) : String(sizeOf(n)));
  const row = (n: VNode, name: string, w: number) => `${modeString(n)} ${n.type === 'dir' ? 2 : 1} ${n.owner.padEnd(8)} ${n.group.padEnd(8)} ${fmtSize(n).padStart(w)} ${n.mtime} ${name}`;
  const files: { n: VNode; name: string }[] = [];
  const dirs: { n: VNode; name: string; abs: string }[] = [];
  for (const t of targets) {
    const abs = normalize(t, c.s.cwd);
    const n = lookup(c.s.root, abs);
    if (!n) { lines.push(`ls: cannot access '${t}': No such file or directory`); good = false; continue; }
    if (n.type === 'dir') dirs.push({ n, name: t, abs });
    else files.push({ n, name: t });
  }
  if (files.length) {
    const w = Math.max(...files.map((f) => fmtSize(f.n).length));
    if (long) files.forEach((f) => lines.push(row(f.n, f.name, w)));
    else lines.push(files.map((f) => f.name).join('  '));
  }
  dirs.forEach((d, i) => {
    if (targets.length > 1 || files.length) { if (lines.length && (i > 0 || files.length)) lines.push(''); lines.push(`${d.name}:`); }
    if (!can(d.n, c.who, 'r')) { lines.push(`ls: cannot open directory '${d.name}': Permission denied`); good = false; return; }
    const names = Object.keys(d.n.children).filter((k) => all || !k.startsWith('.')).sort((x, y) => x.replace(/^\./, '').localeCompare(y.replace(/^\./, '')));
    const entries: { n: VNode; name: string }[] = [
      ...(all ? [{ n: d.n, name: '.' }, { n: lookup(c.s.root, parentOf(d.abs)) ?? d.n, name: '..' }] : []),
      ...names.map((k) => ({ n: d.n.children[k], name: k })),
    ];
    if (long) {
      const w = Math.max(1, ...entries.map((e) => fmtSize(e.n).length));
      lines.push(`total ${Math.max(0, entries.length * 4)}`);
      entries.forEach((e) => lines.push(row(e.n, e.name, w)));
    } else if (entries.length) lines.push(flags.has('1') ? entries.map((e) => e.name).join('\n') : entries.map((e) => e.name).join('  '));
  });
  return { lines: lines.flatMap((l) => l.split('\n')), ok: good };
};

const mkdir: Cmd = (c, a) => {
  const { flags, rest } = flagsOf(a);
  if (!rest.length) return fail("mkdir: missing operand", "Try 'mkdir projects' to create a directory called projects.");
  const out: string[] = [];
  let good = true;
  for (const name of rest) {
    const abs = normalize(name, c.s.cwd);
    if (lookup(c.s.root, abs)) { if (!flags.has('p')) { out.push(`mkdir: cannot create directory '${name}': File exists`); good = false; } continue; }
    let cur = c.s.root;
    const ps = abs.split('/').filter(Boolean);
    for (let i = 0; i < ps.length; i++) {
      const last = i === ps.length - 1;
      let next = cur.children[ps[i]];
      if (!next) {
        if (!last && !flags.has('p')) { out.push(`mkdir: cannot create directory '${name}': No such file or directory`); good = false; break; }
        if (!can(cur, c.who, 'w')) { out.push(`mkdir: cannot create directory '${name}': Permission denied`); good = false; break; }
        next = dir({}, 0o755, c.who);
        cur.children[ps[i]] = next;
      }
      if (next.type !== 'dir') { out.push(`mkdir: cannot create directory '${name}': Not a directory`); good = false; break; }
      cur = next;
    }
  }
  if (good) c.s.events.add('mkdir');
  return { lines: out, ok: good };
};

const touch: Cmd = (c, a) => {
  if (!a.length) return fail('touch: missing file operand');
  const out: string[] = [];
  let good = true;
  for (const name of a) {
    const abs = normalize(name, c.s.cwd);
    const ex = lookup(c.s.root, abs);
    if (ex) { ex.mtime = NOW; continue; }
    const p = resolveDirParent(c, abs);
    if (typeof p === 'string') { out.push(`touch: cannot touch '${name}': ${p}`); good = false; continue; }
    if (!can(p.parent, c.who, 'w')) { out.push(`touch: cannot touch '${name}': Permission denied`); good = false; continue; }
    p.parent.children[p.name] = file('', 0o644, c.who);
    c.s.events.add(`create:${abs}`);
  }
  return { lines: out, ok: good };
};

const cat: Cmd = (c, a) => {
  if (!a.length) return c.stdin ? ok(...c.stdin) : fail('cat: waiting for input is not supported here. Try: cat welcome.txt');
  const out: string[] = [];
  let good = true;
  for (const name of a) {
    const abs = normalize(name, c.s.cwd);
    const n = lookup(c.s.root, abs);
    if (!n) { out.push(`cat: ${name}: No such file or directory`); good = false; continue; }
    if (n.type === 'dir') { out.push(`cat: ${name}: Is a directory`); good = false; continue; }
    if (!can(n, c.who, 'r')) { out.push(`cat: ${name}: Permission denied`); good = false; continue; }
    out.push(...n.content.replace(/\n$/, '').split('\n').filter((_, i, arr) => !(arr.length === 1 && n.content === '')));
    c.s.events.add(`cat:${abs}`);
  }
  return { lines: out, ok: good };
};

function copyNode(n: VNode, who: Who): VNode {
  const k = cloneTree(n);
  const own = (x: VNode) => { x.owner = who; x.group = who; Object.values(x.children).forEach(own); };
  own(k);
  k.mtime = NOW;
  return k;
}

const cp: Cmd = (c, a) => {
  const { flags, rest } = flagsOf(a);
  if (rest.length < 2) return fail(rest.length ? `cp: missing destination file operand after '${rest[0]}'` : 'cp: missing file operand');
  const dst = rest[rest.length - 1];
  const srcs = rest.slice(0, -1);
  const dAbs = normalize(dst, c.s.cwd);
  const dNode = lookup(c.s.root, dAbs);
  if (srcs.length > 1 && !(dNode && dNode.type === 'dir')) return fail(`cp: target '${dst}' is not a directory`);
  const out: string[] = [];
  let good = true;
  for (const src of srcs) {
    const sAbs = normalize(src, c.s.cwd);
    const sn = lookup(c.s.root, sAbs);
    if (!sn) { out.push(`cp: cannot stat '${src}': No such file or directory`); good = false; continue; }
    if (sn.type === 'dir' && !flags.has('r') && !flags.has('R')) { out.push(`cp: -r not specified; omitting directory '${src}'`); good = false; continue; }
    if (!can(sn, c.who, 'r')) { out.push(`cp: cannot open '${src}' for reading: Permission denied`); good = false; continue; }
    const target = dNode && dNode.type === 'dir' ? `${dAbs}/${baseOf(sAbs)}` : dAbs;
    if (target === sAbs) { out.push(`cp: '${src}' and '${dst}' are the same file`); good = false; continue; }
    const p = resolveDirParent(c, target);
    if (typeof p === 'string') { out.push(`cp: cannot create regular file '${dst}': ${p}`); good = false; continue; }
    if (!can(p.parent, c.who, 'w')) { out.push(`cp: cannot create regular file '${dst}': Permission denied`); good = false; continue; }
    p.parent.children[p.name] = copyNode(sn, c.who);
  }
  return { lines: out, ok: good };
};

const mv: Cmd = (c, a) => {
  const { rest } = flagsOf(a);
  if (rest.length < 2) return fail(rest.length ? `mv: missing destination file operand after '${rest[0]}'` : 'mv: missing file operand');
  const dst = rest[rest.length - 1];
  const srcs = rest.slice(0, -1);
  const dAbs = normalize(dst, c.s.cwd);
  const dNode = lookup(c.s.root, dAbs);
  if (srcs.length > 1 && !(dNode && dNode.type === 'dir')) return fail(`mv: target '${dst}' is not a directory`);
  const out: string[] = [];
  let good = true;
  for (const src of srcs) {
    const sAbs = normalize(src, c.s.cwd);
    const sn = lookup(c.s.root, sAbs);
    if (!sn) { out.push(`mv: cannot stat '${src}': No such file or directory`); good = false; continue; }
    if (sAbs === '/') { out.push("mv: cannot move '/'"); good = false; continue; }
    const target = dNode && dNode.type === 'dir' ? `${dAbs}/${baseOf(sAbs)}` : dAbs;
    if (target === sAbs) { out.push(`mv: '${src}' and '${dst}' are the same file`); good = false; continue; }
    if (target.startsWith(sAbs + '/')) { out.push(`mv: cannot move '${src}' to a subdirectory of itself`); good = false; continue; }
    const sp = lookup(c.s.root, parentOf(sAbs));
    const p = resolveDirParent(c, target);
    if (typeof p === 'string') { out.push(`mv: cannot move '${src}' to '${dst}': ${p}`); good = false; continue; }
    if (!sp || !can(sp, c.who, 'w') || !can(p.parent, c.who, 'w')) { out.push(`mv: cannot move '${src}' to '${dst}': Permission denied`); good = false; continue; }
    p.parent.children[p.name] = sn;
    delete sp.children[baseOf(sAbs)];
    if (c.s.cwd === sAbs || c.s.cwd.startsWith(sAbs + '/')) c.s.cwd = target + c.s.cwd.slice(sAbs.length);
  }
  return { lines: out, ok: good };
};

const rm: Cmd = (c, a) => {
  const { flags, rest } = flagsOf(a);
  if (!rest.length) return flags.has('f') ? ok() : fail('rm: missing operand');
  const rec = flags.has('r') || flags.has('R');
  const out: string[] = [];
  let good = true;
  for (const name of rest) {
    const abs = normalize(name, c.s.cwd);
    if (abs === '/') { out.push("rm: it is dangerous to operate recursively on '/'", 'rm: use --no-preserve-root to override this failsafe (not available in the lab)'); good = false; continue; }
    if (name === '.' || name === '..' || name.endsWith('/.') || name.endsWith('/..')) { out.push(`rm: refusing to remove '.' or '..' directory: skipping '${name}'`); good = false; continue; }
    const n = lookup(c.s.root, abs);
    if (!n) { if (!flags.has('f')) { out.push(`rm: cannot remove '${name}': No such file or directory`); good = false; } continue; }
    if (n.type === 'dir' && !rec) { out.push(`rm: cannot remove '${name}': Is a directory`); good = false; continue; }
    const p = lookup(c.s.root, parentOf(abs));
    if (!p || !can(p, c.who, 'w')) { out.push(`rm: cannot remove '${name}': Permission denied`); good = false; continue; }
    delete p.children[baseOf(abs)];
    if (c.s.cwd === abs || c.s.cwd.startsWith(abs + '/')) c.s.cwd = parentOf(abs);
  }
  return { lines: out, ok: good };
};

function applyMode(spec: string, n: VNode): number | null {
  if (/^[0-7]{3,4}$/.test(spec)) return parseInt(spec.slice(-3), 8);
  let mode = n.mode;
  for (const clause of spec.split(',')) {
    const m = /^([ugoa]*)([+=-])([rwx]*)$/.exec(clause);
    if (!m) return null;
    const who = m[1] === '' || m[1].includes('a') ? 'ugo' : m[1];
    const bits = (m[3].includes('r') ? 4 : 0) | (m[3].includes('w') ? 2 : 0) | (m[3].includes('x') ? 1 : 0);
    for (const w of who) {
      const shift = w === 'u' ? 6 : w === 'g' ? 3 : 0;
      if (m[2] === '+') mode |= bits << shift;
      else if (m[2] === '-') mode &= ~(bits << shift);
      else mode = (mode & ~(7 << shift)) | (bits << shift);
    }
  }
  return mode & 0o777;
}

const chmod: Cmd = (c, a) => {
  const rec = a.includes('-R');
  const args = a.filter((x) => x !== '-R');
  if (args.length < 1) return fail('chmod: missing operand', 'Try: chmod 755 script.sh');
  if (args.length < 2) return fail(`chmod: missing operand after '${args[0]}'`);
  const spec = args[0];
  const out: string[] = [];
  let good = true;
  for (const name of args.slice(1)) {
    const abs = normalize(name, c.s.cwd);
    const n = lookup(c.s.root, abs);
    if (!n) { out.push(`chmod: cannot access '${name}': No such file or directory`); good = false; continue; }
    if (applyMode(spec, n) === null) return fail(`chmod: invalid mode: '${spec}'`, "Use a number like 755 or 644, or symbolic like u+x, go-w.");
    if (c.who !== 'root' && n.owner !== c.who) { out.push(`chmod: changing permissions of '${name}': Operation not permitted`); good = false; continue; }
    const apply = (x: VNode) => { x.mode = applyMode(spec, x) ?? x.mode; if (rec) Object.values(x.children).forEach(apply); };
    apply(n);
    c.s.events.add(`chmod:${abs}`);
  }
  return { lines: out, ok: good };
};

const chown: Cmd = (c, a) => {
  const { flags, rest } = flagsOf(a);
  if (rest.length < 2) return fail(rest.length ? `chown: missing operand after '${rest[0]}'` : 'chown: missing operand', 'Try: sudo chown maroof:maroof file');
  const [spec, ...names] = rest;
  const [u, g] = spec.split(':');
  const users = ['maroof', 'root', 'www-data'];
  if (u && !users.includes(u)) return fail(`chown: invalid user: '${spec}'`, `Known users in this lab: ${users.join(', ')}`);
  if (g && !users.includes(g)) return fail(`chown: invalid group: '${spec}'`);
  const out: string[] = [];
  let good = true;
  for (const name of names) {
    const abs = normalize(name, c.s.cwd);
    const n = lookup(c.s.root, abs);
    if (!n) { out.push(`chown: cannot access '${name}': No such file or directory`); good = false; continue; }
    if (c.who !== 'root') { out.push(`chown: changing ownership of '${name}': Operation not permitted`, "Changing the owner needs root. Try: sudo chown ..."); good = false; continue; }
    const apply = (x: VNode) => { if (u) x.owner = u; if (g) x.group = g; if (flags.has('R')) Object.values(x.children).forEach(apply); };
    apply(n);
    c.s.events.add(`chown:${abs}`);
  }
  return { lines: out, ok: good };
};

const whoami: Cmd = (c) => ok(c.who);
const hostname: Cmd = () => ok('lab-server');

const uname: Cmd = (_c, a) => {
  const f = flagsOf(a).flags;
  const parts: string[] = [];
  if (f.has('a')) return ok('Linux lab-server 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:02:04 UTC 2026 x86_64 x86_64 x86_64 GNU/Linux');
  if (f.has('s') || !f.size) parts.push('Linux');
  if (f.has('n')) parts.push('lab-server');
  if (f.has('r')) parts.push('6.8.0-45-generic');
  if (f.has('m')) parts.push('x86_64');
  return ok(parts.join(' '));
};

const visible = (c: Ctx) => c.s.procs;

const ps: Cmd = (c, a) => {
  c.s.events.add('ps');
  const joined = a.join(' ');
  const self: Proc = { pid: 2210, ppid: 1021, user: c.who === 'root' ? 'root' : 'maroof', cpu: '0.0', mem: '0.0', vsz: 8812, rss: 3072, tty: 'pts/0', stat: 'R+', start: '10:30', time: '0:00', cmd: 'ps ' + a.join(' ') };
  const list = [...visible(c), self].sort((x, y) => x.pid - y.pid);
  if (/aux|-ef|-e\b|-A/.test(joined)) {
    if (/-ef/.test(joined)) {
      return ok('UID          PID    PPID  C STIME TTY          TIME CMD', ...list.map((p) => `${p.user.padEnd(8)} ${String(p.pid).padStart(7)} ${String(p.ppid).padStart(7)}  0 ${p.start} ${p.tty.padEnd(8)} 00:00:00 ${p.cmd}`));
    }
    return ok('USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND', ...list.map((p) => `${p.user.padEnd(10)} ${String(p.pid).padStart(5)} ${p.cpu.padStart(4)} ${p.mem.padStart(4)} ${String(p.vsz).padStart(6)} ${String(p.rss).padStart(5)} ${p.tty.padEnd(8)} ${p.stat.padEnd(4)} ${p.start} ${p.time.padStart(6)} ${p.cmd}`));
  }
  return ok('    PID TTY          TIME CMD', ...list.filter((p) => p.tty === 'pts/0').map((p) => `${String(p.pid).padStart(7)} ${p.tty.padEnd(8)} 00:00:00 ${p.cmd.replace(/^-/, '').split(' ')[0]}`));
};

const top: Cmd = (c) => {
  c.s.events.add('top');
  const list = [...c.s.procs].sort((a, b) => a.pid - b.pid);
  return ok(
    'top - 10:30:00 up 2:30,  1 user,  load average: 0.08, 0.03, 0.01   (static snapshot)',
    `Tasks: ${list.length + 1} total,   1 running, ${list.length} sleeping,   0 stopped,   0 zombie`,
    '%Cpu(s):  0.3 us,  0.2 sy,  0.0 ni, 99.4 id,  0.0 wa,  0.0 hi,  0.1 si,  0.0 st',
    'MiB Mem :   3932.0 total,   1790.0 free,    812.0 used,   1330.0 buff/cache',
    'MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.   2905.0 avail Mem',
    '',
    '    PID USER      PR  NI    VIRT    RES  %CPU  %MEM     TIME+ COMMAND',
    ...list.map((p) => `${String(p.pid).padStart(7)} ${p.user.padEnd(9)} 20   0 ${String(p.vsz).padStart(7)} ${String(p.rss).padStart(6)}   ${p.cpu.padStart(3)}  ${p.mem.padStart(4)}   0:00.0${p.pid % 10} ${p.cmd.split(' ')[0].replace(/^-/, '').replace(/:$/, '')}`),
    '',
    '(In a real terminal top refreshes live and q quits. Here it is one snapshot.)',
  );
};

const kill: Cmd = (c, a) => {
  const sig = a.find((x) => /^-(\d+|[A-Z]+)$/.test(x));
  const pids = a.filter((x) => x !== sig);
  if (!pids.length) return fail('kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ...');
  const out: string[] = [];
  let good = true;
  for (const t of pids) {
    const pid = Number(t);
    const p = c.s.procs.find((x) => x.pid === pid);
    if (!Number.isInteger(pid)) { out.push(`bash: kill: ${t}: arguments must be process or job IDs`); good = false; continue; }
    if (!p) { out.push(`bash: kill: (${pid}) - No such process`); good = false; continue; }
    if (c.who !== 'root' && p.user !== c.who) { out.push(`bash: kill: (${pid}) - Operation not permitted`, 'You can only signal your own processes. Try: sudo kill ' + pid); good = false; continue; }
    if (pid === 1) { out.push('(simulated) PID 1 ignores signals it has not asked for; nothing happened.'); continue; }
    if (pid === 1021) { out.push("(simulated) That's your own shell: the lab keeps it so you can keep typing."); continue; }
    const svc = p.svc as ServiceName | undefined;
    const doomed = svc ? c.s.procs.filter((x) => x.svc === svc) : [p];
    c.s.procs = c.s.procs.filter((x) => !doomed.includes(x));
    if (svc) { c.s.active[svc] = false; c.s.journal.push({ unit: svc, time: tick(c.s), line: `lab-server systemd[1]: ${svc}.service: Main process killed (signal ${sig ? sig.slice(1) : '15'})` }); }
    c.s.events.add('kill');
  }
  return { lines: out, ok: good };
};

const df: Cmd = (c, a) => {
  const h = flagsOf(a).flags.has('h');
  c.s.events.add('df');
  if (h) {
    return ok(
      'Filesystem      Size  Used Avail Use% Mounted on',
      'tmpfs           394M  1.2M  393M   1% /run',
      '/dev/sda1        20G  8.1G   11G  43% /',
      'tmpfs           2.0G     0  2.0G   0% /dev/shm',
      'tmpfs           5.0M     0  5.0M   0% /run/lock',
      '/dev/sda15      105M  6.1M   99M   6% /boot/efi',
    );
  }
  return ok(
    'Filesystem     1K-blocks     Used Available Use% Mounted on',
    'tmpfs             403048     1228    401820   1% /run',
    '/dev/sda1       20466256  8493568  11956688  43% /',
    'tmpfs            2015236        0   2015236   0% /dev/shm',
    'tmpfs               5120        0      5120   0% /run/lock',
    '/dev/sda15        106858     6186    100672   6% /boot/efi',
  );
};

const blocksKB = (n: VNode): number => (n.type === 'file' ? (n.content.length === 0 ? 0 : Math.ceil(n.content.length / 4096) * 4) : 4 + Object.values(n.children).reduce((s, x) => s + blocksKB(x), 0));

const du: Cmd = (c, a) => {
  const { flags, rest } = flagsOf(a);
  c.s.events.add('du');
  const fmt = (kb: number) => (flags.has('h') ? human(kb * 1024) : String(kb));
  const lines: string[] = [];
  let good = true;
  for (const t of rest.length ? rest : ['.']) {
    const abs = normalize(t, c.s.cwd);
    const n = lookup(c.s.root, abs);
    if (!n) { lines.push(`du: cannot access '${t}': No such file or directory`); good = false; continue; }
    if (!can(n, c.who, 'r')) { lines.push(`du: cannot read directory '${t}': Permission denied`); good = false; continue; }
    const walk = (x: VNode, shown: string) => {
      if (x.type === 'dir' && !flags.has('s')) Object.keys(x.children).sort().forEach((k) => { if (x.children[k].type === 'dir') walk(x.children[k], `${shown}/${k}`); });
      lines.push(`${fmt(blocksKB(x)).padEnd(6)}${shown}`);
    };
    walk(n, t === '.' ? '.' : t.replace(/\/$/, ''));
  }
  return { lines, ok: good };
};

const free: Cmd = (c, a) => {
  c.s.events.add('free');
  const f = flagsOf(a).flags;
  const mem = { total: 3932, used: 812, free: 1790, shared: 12, cache: 1330, avail: 2905 };
  const swap = { total: 2048, used: 0, free: 2048 };
  const hum = (mi: number) => (mi >= 1024 ? `${(mi / 1024).toFixed(1)}Gi` : `${mi}Mi`);
  const conv = (mi: number) => (f.has('h') ? hum(mi) : f.has('m') ? String(mi) : String(mi * 1024));
  const w = 12;
  const r = (...v: string[]) => v.map((x) => x.padStart(w)).join('');
  return ok(
    ' '.repeat(8) + ['total', 'used', 'free', 'shared', 'buff/cache', 'available'].map((x) => x.padStart(12)).join(''),
    'Mem:'.padEnd(8) + r(conv(mem.total), conv(mem.used), conv(mem.free), conv(mem.shared), conv(mem.cache), conv(mem.avail)),
    'Swap:'.padEnd(8) + r(conv(swap.total), conv(swap.used), conv(swap.free)),
  );
};

const ip: Cmd = (_c, a) => {
  const sub = a.find((x) => !x.startsWith('-')) ?? '';
  if (['a', 'addr', 'address'].includes(sub))
    return ok(
      '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000',
      '    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00',
      '    inet 127.0.0.1/8 scope host lo',
      '       valid_lft forever preferred_lft forever',
      '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000',
      '    link/ether 52:54:00:12:34:56 brd ff:ff:ff:ff:ff:ff',
      '    inet 10.0.2.15/24 brd 10.0.2.255 scope global dynamic eth0',
      '       valid_lft 86213sec preferred_lft 86213sec',
    );
  if (['r', 'route'].includes(sub)) return ok('default via 10.0.2.2 dev eth0 proto dhcp src 10.0.2.15 metric 100', '10.0.2.0/24 dev eth0 proto kernel scope link src 10.0.2.15 metric 100');
  if (['l', 'link'].includes(sub))
    return ok('1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 state UNKNOWN mode DEFAULT', '    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00', '2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 state UP mode DEFAULT', '    link/ether 52:54:00:12:34:56 brd ff:ff:ff:ff:ff:ff');
  return fail(sub ? `Object "${sub}" is unknown, try "ip help".` : 'Usage: ip a | ip route | ip link', 'This lab supports: ip a, ip route, ip link');
};

const HOSTS: Record<string, { ip: string; ms: number }> = {
  localhost: { ip: '127.0.0.1', ms: 0.04 },
  '127.0.0.1': { ip: '127.0.0.1', ms: 0.04 },
  '8.8.8.8': { ip: '8.8.8.8', ms: 12.4 },
  '1.1.1.1': { ip: '1.1.1.1', ms: 9.8 },
  'example.com': { ip: '93.184.216.34', ms: 21.7 },
  'google.com': { ip: '142.250.190.46', ms: 14.2 },
};

const ping: Cmd = (_c, a) => {
  const ci = a.indexOf('-c');
  const count = ci >= 0 ? Math.min(10, Math.max(1, Number(a[ci + 1]) || 4)) : 4;
  const host = a.filter((x, i) => !x.startsWith('-') && (ci < 0 || i !== ci + 1))[0];
  if (!host) return fail('ping: usage error: Destination address required');
  const h = HOSTS[host];
  if (!h) return fail(`ping: ${host}: Name or service not known`, 'Hosts known to this lab: ' + Object.keys(HOSTS).join(', '));
  const lines = [`PING ${host} (${h.ip}) 56(84) bytes of data.   [simulated: no packets are sent]`];
  const times: number[] = [];
  for (let i = 0; i < count; i++) {
    const t = +(h.ms + (i % 3) * 0.3).toFixed(2);
    times.push(t);
    lines.push(`64 bytes from ${h.ip}: icmp_seq=${i + 1} ttl=64 time=${t} ms`);
  }
  const mn = Math.min(...times), mx = Math.max(...times), avg = times.reduce((x, y) => x + y, 0) / times.length;
  lines.push('', `--- ${host} ping statistics ---`, `${count} packets transmitted, ${count} received, 0% packet loss, time ${count * 1000 - 1}ms`, `rtt min/avg/max/mdev = ${mn.toFixed(3)}/${avg.toFixed(3)}/${mx.toFixed(3)}/0.100 ms`);
  return ok(...lines);
};

const ss: Cmd = (c, a) => {
  const f = flagsOf(a).flags;
  const showP = f.has('p');
  const listen = f.has('l');
  const nginx = c.s.procs.find((p) => p.svc === 'nginx' && p.user === 'root');
  const sshd = c.s.procs.find((p) => p.svc === 'ssh');
  const head = ['Netid State  Recv-Q Send-Q      Local Address:Port    Peer Address:Port' + (showP ? ' Process' : '')];
  const rows: string[] = [];
  if (listen) {
    if (sshd) rows.push(`tcp   LISTEN 0      128           0.0.0.0:22         0.0.0.0:*` + (showP ? `    users:(("sshd",pid=${sshd.pid},fd=3))` : ''));
    if (nginx) rows.push(`tcp   LISTEN 0      511           0.0.0.0:80         0.0.0.0:*` + (showP ? `    users:(("nginx",pid=${nginx.pid},fd=5))` : ''));
    rows.push('udp   UNCONN 0      0       127.0.0.53%lo:53         0.0.0.0:*');
  } else rows.push('tcp   ESTAB  0      0             10.0.2.15:22   203.0.113.50:51734');
  if (listen && f.has('t') && !f.has('u')) return ok(...head, ...rows.filter((r) => r.startsWith('tcp')));
  if (listen && f.has('u') && !f.has('t')) return ok(...head, ...rows.filter((r) => r.startsWith('udp')));
  return ok(...head, ...rows);
};

const SERVICES: Record<ServiceName, { desc: string; unit: string; cmd: string }> = {
  nginx: { desc: 'A high performance web server and a reverse proxy server', unit: 'nginx.service', cmd: 'nginx: master process /usr/sbin/nginx -g daemon on; master_process on;' },
  ssh: { desc: 'OpenBSD Secure Shell server', unit: 'ssh.service', cmd: 'sshd: /usr/sbin/sshd -D' },
  cron: { desc: 'Regular background program processing daemon', unit: 'cron.service', cmd: '/usr/sbin/cron -f' },
};

const svcName = (x: string): ServiceName | null => {
  const n = x.replace(/\.service$/, '');
  if (n === 'sshd') return 'ssh';
  return n in SERVICES ? (n as ServiceName) : null;
};

function spawn(c: Ctx, svc: ServiceName) {
  const pid = c.s.nextPid++;
  c.s.procs.push({ pid, ppid: 1, user: 'root', cpu: '0.0', mem: '0.1', vsz: 11240, rss: 4992, tty: '?', stat: 'Ss', start: '10:30', time: '0:00', cmd: SERVICES[svc].cmd, svc });
  if (svc === 'nginx') c.s.procs.push({ pid: c.s.nextPid++, ppid: pid, user: 'www-data', cpu: '0.0', mem: '0.1', vsz: 11932, rss: 5632, tty: '?', stat: 'S', start: '10:30', time: '0:00', cmd: 'nginx: worker process', svc });
  return pid;
}

const systemctl: Cmd = (c, a) => {
  const [verb, unit] = a.filter((x) => !x.startsWith('--'));
  if (!verb) return fail('systemctl: missing command', 'Try: systemctl status nginx');
  c.s.events.add('systemctl');
  if (!unit) return fail(`systemctl: ${verb} needs a service name, e.g. systemctl ${verb} nginx`);
  const svc = svcName(unit);
  const full = unit.includes('.') ? unit : `${unit}.service`;
  if (!svc) return verb === 'status' ? fail(`Unit ${full} could not be found.`, `(Services in this lab: ${Object.keys(SERVICES).join(', ')})`) : fail(`Failed to ${verb} ${full}: Unit ${full} not found.`, `(Services in this lab: ${Object.keys(SERVICES).join(', ')})`);
  const def = SERVICES[svc];
  if (verb === 'is-active') return c.s.active[svc] ? ok('active') : fail('inactive');
  if (verb === 'is-enabled') return c.s.enabled[svc] ? ok('enabled') : fail('disabled');
  if (verb === 'status') {
    const main = c.s.procs.find((p) => p.svc === svc && p.user === 'root');
    const group = c.s.procs.filter((p) => p.svc === svc);
    const act = c.s.active[svc];
    const lines = [
      `${act ? '●' : '○'} ${def.unit} - ${def.desc}`,
      `     Loaded: loaded (/lib/systemd/system/${def.unit}; ${c.s.enabled[svc] ? 'enabled' : 'disabled'}; preset: enabled)`,
      act ? '     Active: active (running) since Mon 2026-12-15 08:02:11 UTC; 2h 28min ago' : '     Active: inactive (dead) since Mon 2026-12-15 10:30:30 UTC; just now',
    ];
    if (act && main) {
      lines.push(`   Main PID: ${main.pid} (${def.cmd.split(':')[0].split(' ')[0].replace('/usr/sbin/', '')})`, `      Tasks: ${group.length} (limit: 4551)`, '     Memory: 5.1M', '     CGroup: ' + `/system.slice/${def.unit}`);
      group.forEach((p, i) => lines.push(`             ${i === group.length - 1 ? '└─' : '├─'}${p.pid} "${p.cmd}"`));
    }
    const tail = c.s.journal.filter((j) => j.unit === svc).slice(-3);
    if (tail.length) lines.push('', ...tail.map((j) => `Dec 15 ${j.time} ${j.line}`));
    return { lines, ok: true };
  }
  const priv = ['start', 'stop', 'restart', 'reload', 'enable', 'disable'];
  if (!priv.includes(verb)) return fail(`Unknown command verb '${verb}'.`, 'Supported here: status, start, stop, restart, reload, enable, disable, is-active, is-enabled');
  if (c.who !== 'root') return fail(`Failed to ${verb} ${full}: Interactive authentication required.`, `See system logs and 'systemctl status ${full}' for details.`, `Changing a service needs root. Try: sudo systemctl ${verb} ${unit}`);
  const time = tick(c.s);
  const stopIt = () => { c.s.procs = c.s.procs.filter((p) => p.svc !== svc); c.s.active[svc] = false; };
  if (verb === 'stop') { stopIt(); c.s.journal.push({ unit: svc, time, line: `lab-server systemd[1]: Stopped ${def.unit} - ${def.desc}.` }); }
  else if (verb === 'start') { if (!c.s.active[svc]) { spawn(c, svc); c.s.active[svc] = true; c.s.journal.push({ unit: svc, time, line: `lab-server systemd[1]: Started ${def.unit} - ${def.desc}.` }); } }
  else if (verb === 'restart' || verb === 'reload') {
    if (verb === 'restart') { stopIt(); spawn(c, svc); c.s.active[svc] = true; }
    c.s.journal.push({ unit: svc, time, line: `lab-server systemd[1]: ${verb === 'restart' ? 'Restarted' : 'Reloaded'} ${def.unit} - ${def.desc}.` });
  } else if (verb === 'enable') { c.s.enabled[svc] = true; return ok(`Created symlink /etc/systemd/system/multi-user.target.wants/${def.unit} → /lib/systemd/system/${def.unit}.`); }
  else if (verb === 'disable') { c.s.enabled[svc] = false; return ok(`Removed /etc/systemd/system/multi-user.target.wants/${def.unit}.`); }
  c.s.events.add(`systemctl:${verb}:${svc}`);
  return ok();
};

const journalctl: Cmd = (c, a) => {
  c.s.events.add('journalctl');
  let unit: string | null = null;
  let n = 20;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '-u') unit = a[++i] ?? null;
    else if (a[i] === '-n') n = Number(a[++i]) || 20;
  }
  let list = c.s.journal;
  if (unit) {
    const svc = svcName(unit);
    if (!svc) return fail('-- No entries --', `(Units in this lab: ${Object.keys(SERVICES).join(', ')})`);
    list = list.filter((j) => j.unit === svc);
  }
  const rows = list.slice(-n).map((j) => `Dec 15 ${j.time} ${j.line}`);
  return ok('-- Logs begin at Mon 2026-12-15 08:00:00 UTC (simulated journal) --', ...rows);
};

const echo: Cmd = (_c, a) => {
  const noNl = a[0] === '-n';
  return ok((noNl ? a.slice(1) : a).join(' '));
};

const grep: Cmd = (c, a) => {
  const { flags, rest } = flagsOf(a);
  const [pat, ...files] = rest;
  if (pat === undefined) return fail('Usage: grep [OPTION]... PATTERN [FILE]...');
  let re: RegExp;
  try { re = new RegExp(pat, flags.has('i') ? 'i' : ''); } catch { re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags.has('i') ? 'i' : ''); }
  const out: string[] = [];
  let good = true;
  let matched = false;
  const scan = (text: string[], label: string | null) => {
    let count = 0;
    text.forEach((line, i) => {
      if (re.test(line) !== flags.has('v')) {
        count++;
        matched = true;
        if (!flags.has('c')) out.push(`${label ? label + ':' : ''}${flags.has('n') ? i + 1 + ':' : ''}${line}`);
      }
    });
    if (flags.has('c')) out.push(`${label ? label + ':' : ''}${count}`);
  };
  const lines = (s: string) => s.replace(/\n$/, '').split('\n');
  if (!files.length) {
    if (!c.stdin) return fail('grep: no input. Give a file (grep error file.log) or pipe something in (ps aux | grep nginx).');
    scan(c.stdin, null);
  } else {
    const walk = (n: VNode, abs: string, label: string, multi: boolean) => {
      if (n.type === 'dir') {
        if (!flags.has('r')) { out.push(`grep: ${label}: Is a directory`); good = false; return; }
        Object.keys(n.children).sort().forEach((k) => walk(n.children[k], `${abs}/${k}`, `${label.replace(/\/$/, '')}/${k}`, true));
        return;
      }
      if (!can(n, c.who, 'r')) { out.push(`grep: ${label}: Permission denied`); good = false; return; }
      scan(lines(n.content), multi || files.length > 1 ? label : null);
    };
    for (const f of files) {
      const abs = normalize(f, c.s.cwd);
      const n = lookup(c.s.root, abs);
      if (!n) { out.push(`grep: ${f}: No such file or directory`); good = false; continue; }
      walk(n, abs, f, false);
    }
  }
  return { lines: out, ok: good && (matched || flags.has('c')) };
};

// ---------- registry ----------

const IMPL: Record<string, Cmd> = { pwd, cd, ls, mkdir, touch, cat, cp, mv, rm, chmod, chown, whoami, hostname, uname, ps, top, kill, df, du, free, ip, ping, ss, systemctl, journalctl, echo, grep };

const helpText = (): string[] => {
  const groups: [string, string[]][] = [
    ['Files and directories', ['pwd', 'ls', 'cd', 'mkdir', 'touch', 'cat', 'cp', 'mv', 'rm']],
    ['Permissions', ['chmod', 'chown']],
    ['System and processes', ['whoami', 'hostname', 'uname', 'ps', 'top', 'kill']],
    ['Disk and memory', ['df', 'du', 'free']],
    ['Networking', ['ip', 'ping', 'ss']],
    ['Services and logs', ['systemctl', 'journalctl']],
    ['Text and search', ['echo', 'grep']],
    ['Shell and learning', ['clear', 'history', 'help', 'sudo', 'explain']],
  ];
  return [
    'Commands available in this lab (type "help <command>" for usage and examples):',
    '',
    ...groups.map(([t, l]) => `  ${t.padEnd(24)} ${l.join(', ')}`),
    '',
    'Tips: use ↑/↓ for history, Ctrl+L to clear, > and >> to write output to a file, | grep to filter.',
    'Use "sudo" for administrator actions, e.g. sudo systemctl restart nginx.',
  ];
};

function lev(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

function unknown(name: string): Out {
  const lines = [`bash: ${name}: command not found`];
  if (REAL_BUT_UNSUPPORTED.has(name)) lines.push(`"${name}" is a real Linux command, but this lab only simulates a focused subset, so it is not available here.`);
  else {
    const near = COMMANDS.filter((c) => lev(c, name) <= (name.length <= 3 ? 1 : 2)).sort((a, b) => lev(a, name) - lev(b, name))[0];
    if (near) lines.push(`Did you mean "${near}"?`);
  }
  lines.push('Type "help" to see the commands this lab supports.');
  return fail(...lines);
}

function runSegment(c: Ctx, toks: string[], raw: string[]): Out {
  let args = toks;
  let who = c.who;
  if (args[0] === 'sudo') {
    if (args.length === 1) return fail('usage: sudo <command>', 'Example: sudo systemctl restart nginx');
    args = args.slice(1);
    who = 'root';
  }
  const name = args[0];
  const ctx: Ctx = { ...c, who };
  if (name.startsWith('./') || name.startsWith('/')) {
    const abs = normalize(name, c.s.cwd);
    const n = lookup(c.s.root, abs);
    if (!n) return fail(`bash: ${name}: No such file or directory`);
    if (n.type === 'dir') return fail(`bash: ${name}: Is a directory`);
    if (!can(n, who, 'x')) return fail(`bash: ${name}: Permission denied`, `The file is not executable. Try: chmod +x ${name.replace(/^\.\//, '')}`);
    return ok(`(simulated) ${name} is executable, but the lab never runs scripts. Permissions are all this check shows.`);
  }
  if (name === 'help') {
    const t = args[1];
    if (!t) return ok(...helpText());
    const d = DOCS[t];
    return d ? ok(`${t} — ${d.summary}`, `Usage:    ${d.usage}`, 'Examples:', ...d.examples.map((e) => `  $ ${e}`)) : fail(`help: no help topics match '${t}'.`, 'Type "help" for the list of commands.');
  }
  if (name === 'explain') {
    const rest = raw.slice(raw[0] === 'sudo' ? 2 : 1);
    return rest.length ? ok(...explainLine(rest)) : fail('explain: give it a command, e.g. explain chmod 755 script.sh');
  }
  if (name === 'history') return ok(...c.s.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`));
  const fn = IMPL[name];
  if (!fn) return unknown(name);
  const rest = args.slice(1);
  return fn(ctx, GLOB_CMDS.has(name) ? expandGlobs(rest, c.s) : rest);
}

/** Run one input line. Mutates `s`. */
export function execute(s: LabState, line: string): Result {
  const trimmed = line.trim();
  if (!trimmed) return { lines: [], ok: true };
  s.history.push(trimmed);
  const toks = tokenize(trimmed, s);
  if (typeof toks === 'string') return { lines: [toks], ok: false };
  if (!toks.length) return { lines: [], ok: true };
  if (toks.length === 1 && toks[0].v === 'clear' && !toks[0].op) return { lines: [], ok: true, clear: true };

  // split pipeline and extract redirect
  const segs: Tok[][] = [[]];
  let redirect: { mode: '>' | '>>'; path: string } | null = null;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.op && t.v === '|') segs.push([]);
    else if (t.op) {
      const target = toks[i + 1];
      if (!target || target.op) return { lines: ["bash: syntax error near unexpected token `newline'"], ok: false };
      redirect = { mode: t.v as '>' | '>>', path: target.v };
      i++;
    } else segs[segs.length - 1].push(t);
  }
  if (segs.some((g) => !g.length)) return { lines: ["bash: syntax error near unexpected token `|'"], ok: false };
  if (segs.length > 1 && !segs.slice(1).every((g) => ['grep', 'cat'].includes(g[0].v))) return { lines: ['Pipes are limited in this lab: you can pipe into grep, e.g. ps aux | grep nginx'], ok: false };

  let stdin: string[] | null = null;
  let res: Out = ok();
  for (const g of segs) {
    res = runSegment({ s, who: 'maroof', stdin }, g.map((t) => t.v), g.map((t) => t.v));
    stdin = res.lines;
  }
  if (redirect) {
    const sudo = segs[segs.length - 1][0].v === 'sudo';
    const who: Who = sudo ? 'root' : 'maroof';
    const abs = normalize(redirect.path, s.cwd);
    const ex = lookup(s.root, abs);
    const text = res.lines.length ? res.lines.join('\n') + '\n' : '';
    if (ex && ex.type === 'dir') return { lines: [`bash: ${redirect.path}: Is a directory`], ok: false };
    if (ex) {
      if (!can(ex, who, 'w')) return { lines: [`bash: ${redirect.path}: Permission denied`], ok: false };
      ex.content = redirect.mode === '>' ? text : ex.content + text;
      ex.mtime = NOW;
    } else {
      const p = lookup(s.root, parentOf(abs));
      if (!p || p.type !== 'dir') return { lines: [`bash: ${redirect.path}: No such file or directory`], ok: false };
      if (!can(p, who, 'w')) return { lines: [`bash: ${redirect.path}: Permission denied`], ok: false };
      p.children[baseOf(abs)] = file(text, 0o644, who);
    }
    s.events.add(`write:${abs}`);
    return { lines: res.ok ? [] : res.lines, ok: res.ok };
  }
  return res;
}

export { initialState };
export type { LabState };

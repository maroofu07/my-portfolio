/** Beginner-friendly explanations for Learning mode and the `explain` / `help <cmd>` commands. */
export interface CmdDoc {
  summary: string;
  usage: string;
  examples: string[];
  flags?: Record<string, string>;
}

export const DOCS: Record<string, CmdDoc> = {
  pwd: { summary: 'Print the current working directory: where you are in the filesystem.', usage: 'pwd', examples: ['pwd'] },
  ls: { summary: 'List the files and folders in a directory.', usage: 'ls [-l] [-a] [-h] [path...]', examples: ['ls', 'ls -la', 'ls -lh /var/log'], flags: { l: 'long format: permissions, owner, size, date', a: 'include hidden files (names starting with a dot)', h: 'human-readable sizes (K, M)', '1': 'one entry per line' } },
  cd: { summary: 'Change the current directory. "cd" alone goes home, "cd .." goes up one level, "cd -" returns to the previous directory.', usage: 'cd [path]', examples: ['cd projects', 'cd ..', 'cd /var/log', 'cd ~'] },
  mkdir: { summary: 'Create a new directory.', usage: 'mkdir [-p] name...', examples: ['mkdir projects', 'mkdir -p projects/app/src'], flags: { p: 'create parent directories as needed and do not complain if it exists' } },
  touch: { summary: 'Create an empty file, or update the timestamp of an existing one.', usage: 'touch file...', examples: ['touch notes.txt'] },
  cat: { summary: 'Print the contents of one or more files.', usage: 'cat file...', examples: ['cat welcome.txt', 'cat notes.md welcome.txt'] },
  cp: { summary: 'Copy a file (or a directory with -r).', usage: 'cp [-r] source dest', examples: ['cp welcome.txt copy.txt', 'cp -r scripts backup'], flags: { r: 'copy directories recursively' } },
  mv: { summary: 'Move or rename a file or directory.', usage: 'mv source dest', examples: ['mv notes.md ideas.md', 'mv ideas.md scripts/'] },
  rm: { summary: 'Remove files or directories. There is no recycle bin on real Linux, so be careful.', usage: 'rm [-r] [-f] path...', examples: ['rm old.txt', 'rm -r old-folder'], flags: { r: 'remove directories and their contents', f: 'ignore missing files, never prompt' } },
  chmod: { summary: 'Change file permissions. Numeric mode: each digit is a sum of read=4, write=2, execute=1 for owner, group, others.', usage: 'chmod MODE file...   (MODE: 755, 644, u+x, go-w ...)', examples: ['chmod 755 scripts/backup.sh', 'chmod u+x scripts/backup.sh', 'chmod 600 notes.md'], flags: { R: 'apply recursively' } },
  chown: { summary: 'Change who owns a file. Changing ownership needs root, so use sudo.', usage: 'sudo chown user[:group] file...', examples: ['sudo chown root notes.md', 'sudo chown maroof:maroof notes.md'], flags: { R: 'apply recursively' } },
  whoami: { summary: 'Print the user you are currently running as.', usage: 'whoami', examples: ['whoami', 'sudo whoami'] },
  hostname: { summary: 'Print the name of this machine.', usage: 'hostname', examples: ['hostname'] },
  uname: { summary: 'Print system information. -a prints everything, -r only the kernel release.', usage: 'uname [-a] [-r] [-s] [-n] [-m]', examples: ['uname -a', 'uname -r'] },
  ps: { summary: 'Show a snapshot of running processes. "ps aux" lists every process with its owner and resource use.', usage: 'ps [aux | -ef]', examples: ['ps', 'ps aux'], flags: { a: 'processes of all users', u: 'user-oriented format', x: 'include processes without a terminal' } },
  top: { summary: 'Live view of processes sorted by CPU. In this lab it prints one static snapshot.', usage: 'top', examples: ['top'] },
  kill: { summary: 'Send a signal to a process. The default signal (15, TERM) asks it to stop politely; 9 (KILL) forces it.', usage: 'kill [-9] pid...', examples: ['kill 1187', 'kill -9 1187'], flags: { '9': 'SIGKILL: cannot be caught or ignored', '15': 'SIGTERM: polite request to terminate' } },
  df: { summary: 'Report free and used space on each filesystem.', usage: 'df [-h]', examples: ['df', 'df -h'], flags: { h: 'human-readable sizes' } },
  du: { summary: 'Estimate how much space files and directories use.', usage: 'du [-h] [-s] [path...]', examples: ['du -h', 'du -sh /var/log'], flags: { h: 'human-readable sizes', s: 'show only the total for each argument' } },
  free: { summary: 'Show memory usage: total, used, free and cache.', usage: 'free [-h] [-m]', examples: ['free -h'], flags: { h: 'human-readable', m: 'mebibytes' } },
  ip: { summary: 'Show and manage network configuration. "ip a" lists addresses, "ip route" shows the routing table.', usage: 'ip a | ip route | ip link', examples: ['ip a', 'ip route'] },
  ping: { summary: 'Check whether a host answers. Real ping sends ICMP packets; this lab only prints simulated output.', usage: 'ping [-c count] host', examples: ['ping -c 3 localhost', 'ping -c 2 example.com'], flags: { c: 'stop after this many packets' } },
  ss: { summary: 'Show network sockets: which ports are listening and which connections are open.', usage: 'ss [-t] [-u] [-l] [-n] [-p]', examples: ['ss -tuln', 'ss -tlnp'], flags: { t: 'TCP', u: 'UDP', l: 'listening only', n: 'numeric ports (no name lookup)', p: 'show the owning process' } },
  systemctl: { summary: 'Control services managed by systemd: check status, start, stop, restart, enable at boot. Changing state needs root.', usage: 'systemctl status|start|stop|restart|enable|disable|is-active <service>', examples: ['systemctl status nginx', 'sudo systemctl restart nginx'] },
  journalctl: { summary: 'Read the system log (the systemd journal).', usage: 'journalctl [-u unit] [-n lines]', examples: ['journalctl -u nginx', 'journalctl -n 5'], flags: { u: 'only this unit (service)', n: 'only the last N lines' } },
  echo: { summary: 'Print text. Combined with > it writes text into a file; >> appends.', usage: 'echo [text] [> file | >> file]', examples: ['echo hello', 'echo "hi" > hello.txt', 'echo "more" >> hello.txt'] },
  grep: { summary: 'Search for lines matching a pattern, in files or in the output of another command.', usage: 'grep [-i] [-n] [-v] [-c] [-r] pattern [file...]', examples: ['grep error /var/log/nginx/error.log', 'ps aux | grep nginx', 'grep -in practise notes.md'], flags: { i: 'ignore case', n: 'show line numbers', v: 'invert: lines that do NOT match', c: 'only count matching lines', r: 'search directories recursively' } },
  clear: { summary: 'Clear the screen. Ctrl+L does the same.', usage: 'clear', examples: ['clear'] },
  history: { summary: 'List the commands you have typed in this session.', usage: 'history', examples: ['history'] },
  help: { summary: 'List the commands this lab supports. "help <command>" shows usage and examples.', usage: 'help [command]', examples: ['help', 'help chmod'] },
  sudo: { summary: 'Run one command as the administrator (root). In this lab it unlocks chown and systemctl changes.', usage: 'sudo <command>', examples: ['sudo systemctl restart nginx'] },
  explain: { summary: 'Explain a command line in plain words: what it does and what each flag means.', usage: 'explain <command line>', examples: ['explain chmod 755 script.sh', 'explain ls -la'] },
};

export const COMMANDS = Object.keys(DOCS);

const modeDigit = (d: number) => `${d} = ${[d & 4 ? 'read' : '', d & 2 ? 'write' : '', d & 1 ? 'execute' : ''].filter(Boolean).join(', ') || 'no permissions'}`;

/** Plain-language breakdown of a full command line. Used by Learning mode and `explain`. */
export function explainLine(argv: string[]): string[] {
  const args = argv[0] === 'sudo' ? argv.slice(1) : argv;
  const cmd = args[0];
  if (!cmd) return [];
  const doc = DOCS[cmd];
  if (!doc) return [`"${cmd}" is not a command this lab simulates. Type "help" to see the supported ones.`];
  const out = [`${cmd}: ${doc.summary}`];
  if (argv[0] === 'sudo') out.push('sudo: runs this command with administrator (root) rights.');
  const flags = args.slice(1).filter((a) => /^-[A-Za-z0-9]+$/.test(a)).flatMap((a) => a.slice(1).split(''));
  for (const f of new Set(flags)) if (doc.flags?.[f]) out.push(`-${f}: ${doc.flags[f]}`);
  if (cmd === 'chmod' && args[1]) {
    const m = args[1];
    if (/^[0-7]{3}$/.test(m)) {
      out.push(`${m}: owner, group, others`);
      out.push(`  ${modeDigit(+m[0])}  (owner)`, `  ${modeDigit(+m[1])}  (group)`, `  ${modeDigit(+m[2])}  (others)`);
    } else if (/^[ugoa]*[+=-][rwx]+/.test(m)) out.push(`${m}: symbolic mode. u=owner, g=group, o=others, a=all; + adds, - removes, = sets exactly; r/w/x = read/write/execute.`);
  }
  if (cmd === 'ls' && flags.includes('l')) out.push('Long format columns: permissions, links, owner, group, size, modified date, name.');
  if (cmd === 'grep' && args[1] && !args[1].startsWith('-')) out.push(`Pattern "${args[1]}" is matched against each line.`);
  return out;
}

/**
 * Central command registry. Every command is data: a name, a category, a description and a
 * pure function that returns text. Nothing here executes anything on the visitor's machine.
 */
import { content } from '@/data/content.generated';
import { educationLines } from '@/data/education';
import { findFileByName } from '@/data/files';
import { commandTopics } from '@/data/linux';
import { projects } from '@/data/projects';
import { roadmap } from '@/data/roadmap';
import { countByLevel, getSkillGroup, LEVEL_LABEL, skillGroups, type SkillLevel } from '@/data/skills';
import { site } from '@/data/site';
import { mailtoHref, whatsappHref } from '@/lib/contact';
import { fakeSize, listDir, resolvePath } from './fs';
import { funCommands } from './funCommands';
import { blank, out, step, t, type Category, type CommandDef, type Ctx } from './kit';
import type { Line, ParseResult, Seg, Tone } from './types';

const open = (file: string, label = `open ${file}`): Seg => t(label, 'cyan', { run: `open ${file}` });
const LEVEL_TONE: Record<SkillLevel, Tone> = { 'hands-on': 'cyan', intermediate: 'blue', learning: 'orange', exploring: 'purple' };
const levelSeg = (l: SkillLevel) => t(LEVEL_LABEL[l].toUpperCase(), LEVEL_TONE[l], { bold: true });
const SIM = (what: string): Line => [t(`# simulated ${what}: nothing was executed`, 'muted')];

export const CATEGORY_LABEL: Record<Category, string> = {
  portfolio: 'Portfolio',
  linux: 'Linux Basics',
  dev: 'Developer Tools',
  fun: 'Fun & Easter Eggs',
  hidden: 'Hidden',
};

function skillSummary(groupId: string, limit = 6): Line[] {
  const g = getSkillGroup(groupId);
  if (!g) return [];
  const counts = countByLevel(g);
  const lines: Line[] = [[t(g.title, 'purple', { bold: true })], [t(g.summary, 'muted')]];
  const top = g.categories.flatMap((c) => c.items).filter((i) => i.level === 'hands-on').slice(0, limit);
  if (top.length) lines.push([t('  Hands-on: ', 'blue'), t(top.map((i) => i.name).join(', '))]);
  lines.push([t('  Levels: ', 'blue'), t((Object.keys(counts) as SkillLevel[]).filter((l) => counts[l]).map((l) => `${LEVEL_LABEL[l]} ${counts[l]}`).join(' · '), 'muted')]);
  lines.push([t('  → ', 'muted'), open(`skills/${g.id}.json`)]);
  return lines;
}

function roadmapLines(): Line[] {
  const lines: Line[] = [[t('Learning roadmap', 'purple', { bold: true })], blank];
  roadmap.forEach((s, i) => {
    lines.push([t(`${i + 1}. ${s.name.padEnd(14)}`, 'yellow'), levelSeg(s.level), ...(s.current ? [t('  ● practicing now', 'green')] : [])]);
    lines.push([t(`   ${s.note}`, 'muted')]);
  });
  lines.push(blank, [t('→ ', 'muted'), open('about.md'), t('  (roadmap with details)', 'muted')]);
  return lines;
}

const external = (label: string, url: string | null): ParseResult =>
  url
    ? { lines: [[t(`Opening ${label} … `, 'green'), t(url, 'cyan', { href: url })]], actions: [{ type: 'external', url }] }
    : { lines: [[t(`${label} profile is not configured.`, 'orange')]], actions: [] };

const aboutLines = (): Line[] =>
  (content.about ?? '').split('\n').filter((l) => l.trim().length > 60).flatMap((l): Line[] => [[t(l.replace(/\*\*/g, ''))], blank]).slice(0, -1);

const contactLines = (): Line[] => {
  const lines: Line[] = [];
  if (site.github) lines.push([t('GitHub    ', 'blue'), t(site.github, 'cyan', { href: site.github })]);
  if (site.linkedin) lines.push([t('LinkedIn  ', 'blue'), t(site.linkedin, 'cyan', { href: site.linkedin })]);
  if (site.instagram) lines.push([t('Instagram ', 'blue'), t(site.instagram, 'cyan', { href: site.instagram })]);
  if (site.email) lines.push([t('Email     ', 'blue'), t(site.email, 'cyan', { href: mailtoHref(site.email) })]);
  if (site.whatsapp) lines.push([t('WhatsApp  ', 'blue'), t('Message me', 'cyan', { href: whatsappHref(site.whatsapp) })]);
  lines.push([t('Portfolio ', 'blue'), t(site.url, 'cyan', { href: site.url })]);
  lines.push(blank, [t('→ ', 'muted'), open('contact.md'), t('  (email / WhatsApp)', 'muted')]);
  return lines;
};

const profileLines = (): Line[] => [
  [t(site.name, 'cyan', { bold: true })],
  [t(site.headline)],
  [t(site.location, 'muted')],
  blank,
  [t(site.tagline, 'muted')],
];

const experienceLines = (): Line[] => [
  [t('Amazon — VCS Associate', 'yellow', { bold: true })],
  [t('US Customer Support | Chat Process')],
  blank,
  [t('A customer support role. My technical work is in the projects folder.', 'muted')],
  [t('→ ', 'muted'), open('experience.md')],
];

const educationOut = (): Line[] => educationLines().map((l, i): Line => [t(l, i === 0 ? 'yellow' : undefined, i === 0 ? { bold: true } : {})]);

function projectLines(): Line[] {
  const lines: Line[] = [];
  projects.forEach((p) => {
    lines.push([t(p.name, 'yellow', { bold: true })]);
    lines.push([t(`  ${p.stack.join(', ')}`, 'muted')]);
    lines.push([t('  → ', 'muted'), open(`projects/${p.fileName}`)]);
    lines.push(blank);
  });
  return lines.slice(0, -1);
}

// ---------------------------------------------------------------- cat

function catFile(path: string, ctx: Ctx): ParseResult {
  const r = resolvePath(ctx.cwd, path);
  if (!r) return out([[t(`cat: ${path.slice(0, 60)}: No such file or directory`, 'red')]]);
  if (r.kind === 'dir') return out([[t(`cat: ${path.slice(0, 60)}: Is a directory`, 'red')]]);
  const f = r.file;
  switch (f.kind) {
    case 'about': return out(aboutLines());
    case 'profile': return out(profileLines(), { portrait: true });
    case 'contact': return out(contactLines());
    case 'education': return out(educationOut());
    case 'resume': return out([[t('resume.pdf: binary file. Use ', 'muted'), t('resume', 'cyan', { run: 'resume' }), t(' to open it.', 'muted')]]);
    case 'project': {
      const p = projects.find((x) => x.id === f.ref);
      if (!p) break;
      return out([[t(p.name, 'yellow', { bold: true })], [t(p.overview)], blank, [t('Stack: ', 'blue'), t(p.stack.join(', '))], [t('→ ', 'muted'), open(f.id)]]);
    }
    case 'skills': return out(skillSummary(f.ref ?? ''));
    case 'notes':
      if (f.ref === 'experience') return out(experienceLines());
      if (f.ref && (content as Record<string, string>)[f.ref]) {
        const body = (content as Record<string, string>)[f.ref].split('\n').filter((l) => l.trim()).slice(0, 8);
        return out([...body.map((l): Line => [t(l.replace(/[#*`]/g, ''))]), [t('…', 'muted')], [t('→ ', 'muted'), open(f.id, `open ${f.id} (full file)`)]]);
      }
      break;
    default: break;
  }
  return out([[t(`${f.name}: this file is best viewed in the editor.`, 'muted')], [t('→ ', 'muted'), open(f.id)]]);
}

// ---------------------------------------------------------------- ls / tree

function lsShort(cwd: string): Line[] {
  const { dirs, files: fl } = listDir(cwd);
  return [
    ...dirs.map((d): Line => [t(`${d}/`, 'blue', { run: `cd ${cwd ? cwd + '/' : ''}${d}` })]),
    ...fl.map((f): Line => [t(f.name, undefined, { run: `open ${f.id}` })]),
  ];
}

function lsLong(cwd: string): Line[] {
  const { dirs, files: fl } = listDir(cwd);
  const row = (perm: string, size: number, name: string, tone?: Tone, run?: string): Line => [
    t(`${perm} 1 maroof dev ${String(size).padStart(5)} Jan  1 00:00 `, 'muted'),
    t(name, tone, run ? { run } : {}),
  ];
  return [
    [t(`total ${dirs.length + fl.length}`, 'muted')],
    row('drwxr-xr-x', 4096, '.', 'blue'),
    row('drwxr-xr-x', 4096, '..', 'blue'),
    ...dirs.map((d) => row('drwxr-xr-x', 4096, `${d}/`, 'blue', `cd ${cwd ? cwd + '/' : ''}${d}`)),
    ...fl.map((f) => row('-rw-r--r--', fakeSize(f.name), f.name, undefined, `open ${f.id}`)),
  ];
}

function treeLines(root: string): Line[] {
  const lines: Line[] = [[t(root ? `${root}/` : '.', 'blue')]];
  let nd = 0;
  let nf = 0;
  const walk = (dir: string, prefix: string) => {
    const { dirs, files: fl } = listDir(dir);
    const entries: { name: string; dir: boolean }[] = [...dirs.map((d) => ({ name: d, dir: true })), ...fl.map((f) => ({ name: f.name, dir: false }))];
    entries.forEach((e, i) => {
      const last = i === entries.length - 1;
      lines.push([t(`${prefix}${last ? '└── ' : '├── '}`, 'muted'), t(e.name + (e.dir ? '/' : ''), e.dir ? 'blue' : undefined)]);
      if (e.dir) { nd++; walk(e.name, prefix + (last ? '    ' : '│   ')); } else nf++;
    });
  };
  walk(root, '');
  lines.push(blank, [t(`${nd} directories, ${nf} files`, 'muted')]);
  return lines;
}

// ---------------------------------------------------------------- definitions

const portfolio: CommandDef[] = [
  { name: 'help', category: 'portfolio', description: 'Show the main commands and open the Command Guide', run: () => helpResult() },
  { name: 'guide', category: 'portfolio', aliases: ['commands'], description: 'Open the searchable Command Guide', run: () => ({ lines: [[t('Opening the Command Guide…', 'green')]], actions: [{ type: 'open-guide' }] }) },
  { name: 'whoami', category: 'portfolio', description: 'Who I am', run: () => out(profileLines()) },
  { name: 'who', category: 'portfolio', description: 'Who is on this (fictional) system', run: () => out([[t('maroof   pts/0   ', 'green'), t('portfolio (developer, probably debugging)', 'muted')], [t('visitor  pts/1   ', 'cyan'), t('you (welcome!)', 'muted')], blank, SIM('listing')]) },
  { name: 'about', category: 'portfolio', description: 'A short introduction', run: () => out(aboutLines()) },
  {
    name: 'skills', category: 'portfolio', description: 'Skills by area, with honest levels',
    run: () => {
      const lines: Line[] = [];
      for (const g of skillGroups) {
        const c = countByLevel(g);
        lines.push([t(g.title, 'purple', { bold: true })]);
        lines.push([t('  '), t((Object.keys(c) as SkillLevel[]).filter((l) => c[l]).map((l) => `${LEVEL_LABEL[l]} ${c[l]}`).join(' · '), 'muted'), t('   → ', 'muted'), open(`skills/${g.id}.json`, `skills/${g.id}.json`)]);
      }
      lines.push(blank, [t('Levels are self-assessed: Hands-on, Intermediate, Learning, Exploring.', 'muted')]);
      return out(lines);
    },
  },
  { name: 'java', category: 'portfolio', description: 'Java backend development skills', run: () => out(skillSummary('development', 12), { actions: [{ type: 'open-file', id: 'skills/development.json' }] }) },
  {
    name: 'linux', category: 'portfolio', description: 'Linux learning and practice',
    run: () => out([
      [t('Linux', 'purple', { bold: true }), t('  recently learned, actively practicing', 'green')],
      [t('Fundamentals and everyday use, not professional server administration.', 'muted')],
      blank,
      ...commandTopics.slice(0, 7).map((c): Line => [t(`  ${c.title.padEnd(24)}`, 'blue'), t(c.commands.map((x) => x.cmd.split(' ')[0]).join(' '), 'yellow')]),
      blank,
      [t('→ ', 'muted'), open('linux/commands.md'), t('   command playground', 'muted')],
      [t('→ ', 'muted'), open('linux/linux-learning-path.md'), t('   learning path', 'muted')],
    ]),
  },
  { name: 'devops', category: 'portfolio', description: 'DevOps learning roadmap', run: () => out(roadmapLines()) },
  { name: 'roadmap', category: 'portfolio', description: 'Learning roadmap: Java Backend → Kubernetes', run: () => out(roadmapLines()) },
  { name: 'docker', category: 'portfolio', description: 'Docker skills and notes', run: () => out([...skillSummary('docker', 8), blank, [t('→ ', 'muted'), open('devops/docker.md'), t('   containers, Dockerfile and Compose examples', 'muted')]], { actions: [{ type: 'open-file', id: 'skills/docker.json' }] }) },
  { name: 'aws', category: 'portfolio', description: 'AWS (learning)', run: () => out([[t('AWS', 'purple', { bold: true }), t('  '), levelSeg('learning')], [t('Studying IAM, EC2, S3, VPC and security groups at concept level.', 'muted')], [t('No production AWS experience is claimed.', 'muted')], blank, [t('→ ', 'muted'), open('devops/aws-learning.md')]]) },
  { name: 'projects', category: 'portfolio', description: 'Engineering projects', run: () => out(projectLines()) },
  { name: 'experience', category: 'portfolio', description: 'Current experience', run: () => out(experienceLines()) },
  { name: 'education', category: 'portfolio', description: 'Education', run: () => out(educationOut()) },
  {
    name: 'resume', category: 'portfolio', description: 'Open the resume',
    run: (_a, ctx) => ctx.resumeAvailable && site.resume
      ? { lines: [[t('Opening resume.pdf … ', 'green'), t('download', 'cyan', { href: site.resume })]], actions: [{ type: 'open-file', id: 'resume.pdf' }] }
      : out([[t('Resume is not available right now.', 'orange')]]),
  },
  { name: 'contact', category: 'portfolio', description: 'How to reach me', run: () => out(contactLines()) },
  { name: 'github', category: 'portfolio', description: 'Open my GitHub profile', run: () => external('GitHub', site.github) },
  { name: 'linkedin', category: 'portfolio', description: 'Open my LinkedIn profile', run: () => external('LinkedIn', site.linkedin) },
  { name: 'instagram', category: 'portfolio', description: 'Open my Instagram profile', run: () => external('Instagram', site.instagram) },
  { name: 'portrait', category: 'portfolio', description: 'Show the terminal portrait', run: () => out([], { portrait: true }) },
  { name: 'cat about.md', category: 'portfolio', description: 'Print about.md', example: 'cat about.md', run: (_a, c) => catFile('about.md', c) },
  { name: 'cat profile.txt', category: 'portfolio', description: 'Print profile.txt (with the portrait)', example: 'cat profile.txt', run: (_a, c) => catFile('profile.txt', c) },
  { name: 'cat contact.md', category: 'portfolio', description: 'Print contact.md', example: 'cat contact.md', run: (_a, c) => catFile('contact.md', c) },
  {
    name: 'open', category: 'portfolio', description: 'Open a file in the editor', example: 'open linux/commands.md',
    run: (args) => {
      if (!args.length) return out([[t('usage: open <file>   (try: ls)', 'orange')]]);
      const f = findFileByName(args.join(' '));
      if (!f) return out([[t(`open: ${args.join(' ').slice(0, 60)}: no such file. Try 'ls'.`, 'red')]]);
      return { lines: [[t(`Opening ${f.id} …`, 'green')]], actions: [{ type: 'open-file', id: f.id }] };
    },
  },
];

const linux: CommandDef[] = [
  { name: 'pwd', category: 'linux', description: 'Print the current (simulated) directory', run: (_a, c) => out([[t(`/home/maroof/portfolio${c.cwd ? '/' + c.cwd : ''}`)]]) },
  {
    name: 'ls', category: 'linux', description: 'List the files in the current directory', example: 'ls projects',
    run: (args, c) => {
      const flags = args.filter((a) => a.startsWith('-')).join('');
      const target = args.find((a) => !a.startsWith('-'));
      const r = target ? resolvePath(c.cwd, target) : { kind: 'dir' as const, path: c.cwd };
      if (!r) return out([[t(`ls: cannot access '${(target ?? '').slice(0, 60)}': No such file or directory`, 'red')]]);
      if (r.kind === 'file') return out([[t(r.file.name)]]);
      return out(flags.includes('l') ? lsLong(r.path) : lsShort(r.path));
    },
  },
  { name: 'ls -la', category: 'linux', description: 'Long listing with permissions (the numbers are fictional)', example: 'ls -la', run: (_a, c) => out(lsLong(c.cwd)) },
  {
    name: 'cd', category: 'linux', description: 'Change directory in the simulated file system', example: 'cd projects',
    run: (args, c) => {
      const r = resolvePath(c.cwd, args[0] ?? '~');
      if (!r) return out([[t(`cd: no such file or directory: ${(args[0] ?? '').slice(0, 60)}`, 'red')], [t("Try 'ls' to see what is here.", 'muted')]]);
      if (r.kind === 'file') return out([[t(`cd: not a directory: ${args[0].slice(0, 60)}`, 'red')]]);
      return out([], { cwd: r.path });
    },
  },
  {
    name: 'cat', category: 'linux', description: 'Print a file', example: 'cat about.md', listed: false,
    run: (args, c) => (args[0] ? catFile(args.join(' '), c) : out([[t('usage: cat <file>   (try: ls)', 'orange')]])),
  },
  { name: 'clear', category: 'linux', description: 'Clear the terminal (Ctrl+L)', run: () => ({ lines: [], actions: [{ type: 'clear' }] }) },
  {
    name: 'history', category: 'linux', description: 'Show the commands typed in this session',
    run: (_a, c) => out(c.history.map((h, i): Line => [t(`${String(i + 1).padStart(4)}  `, 'muted'), t(h)])),
  },
  { name: 'date', category: 'linux', description: "Show your browser's current date and time", run: () => out([[t(new Date().toString().replace(/ \(.*\)$/, ''))]]) },
  {
    name: 'neofetch', category: 'linux', description: 'Display a fictional developer system profile',
    run: () => out([
      [t('        .--.        ', 'cyan'), t('maroof', 'green', { bold: true }), t('@', 'muted'), t('portfolio', 'green', { bold: true })],
      [t('       |o_o |       ', 'cyan'), t('-----------------', 'muted')],
      [t('       |:_/ |       ', 'cyan'), t('OS: ', 'blue'), t('Portfolio OS (fictional)')],
      [t('      //   \\ \\      ', 'cyan'), t('Role: ', 'blue'), t(site.role)],
      [t('     (|     | )     ', 'cyan'), t('Location: ', 'blue'), t(site.location)],
      [t("    /'\\_   _/`\\     ", 'cyan'), t('Stack: ', 'blue'), t('Java, Spring Boot, MySQL, JPA/Hibernate')],
      [t('    \\___)=(___/     ', 'cyan'), t('Learning: ', 'blue'), t('Linux, Docker, AWS, Kubernetes')],
      [t('                    ', 'cyan'), t('Shell: ', 'blue'), t('maroofsh (simulated)')],
      [t('                    ', 'cyan'), t('Coffee: ', 'blue'), t('3 cups, none of them hot (fictional)')],
      [t('                    ', 'cyan'), t('Tabs: ', 'blue'), t('too many')],
      blank,
      SIM('system profile'),
    ]),
  },
  {
    name: 'man', category: 'linux', description: 'Read the manual page of a command', example: 'man neofetch',
    run: (args) => {
      if (!args.length) return out([[t('What manual page do you want? Try: man neofetch', 'orange')]]);
      const q = args.join(' ').toLowerCase();
      const def = registry.find((d) => d.name === q || d.aliases?.includes(q)) ?? registry.find((d) => d.name.split(' ')[0] === q.split(' ')[0] && d.category !== 'hidden');
      if (!def || def.category === 'hidden') return out([[t(`No manual entry for ${q.slice(0, 40)}`, 'red')]]);
      return out([
        [t(`${def.name.toUpperCase()}(1)`, 'muted'), t('   Simulated Manual   ', 'muted'), t(`${def.name.toUpperCase()}(1)`, 'muted')],
        blank,
        [t('NAME', 'yellow', { bold: true })],
        [t(`    ${def.name} - ${def.description.toLowerCase()}`)],
        blank,
        [t('SYNOPSIS', 'yellow', { bold: true })],
        [t(`    ${def.example ?? def.name}`, 'cyan', { run: def.example ?? def.name })],
        blank,
        [t('CATEGORY', 'yellow', { bold: true })],
        [t(`    ${CATEGORY_LABEL[def.category]}`)],
        blank,
        [t('This manual page is part of a simulation. Nothing was executed.', 'muted')],
      ]);
    },
  },
  {
    name: 'echo', category: 'linux', description: 'Print text back (variables are not expanded)', example: 'echo hello world',
    run: (args) => out([[t(args.join(' ').replace(/^(["'])(.*)\1$/, '$2'))]]),
  },
  { name: 'tree', category: 'linux', description: 'Draw the simulated folder tree', run: (_a, c) => out(treeLines(c.cwd)) },
  {
    name: 'reboot', category: 'linux', description: 'Restart the terminal (same as the restart button)',
    run: () => ({ lines: [[t('Rebooting the simulated system…', 'muted')]], actions: [{ type: 'restart' }] }),
  },
  { name: 'rm', category: 'linux', description: 'Remove files (not in this terminal)', listed: false, run: () => out([[t('rm: nothing can be deleted here. This terminal is a simulation.', 'red')]]) },
  { name: 'sudo', category: 'linux', description: 'Run as administrator (simulated)', listed: false, run: () => out([[t('recruiter is not in the sudoers file. This incident will be reported to nobody.', 'orange')], [t('Try: ', 'muted'), t('sudo hire-maroof', 'cyan', { run: 'sudo hire-maroof' })]]) },
];

const SIMULATED_CONTAINERS = projects.slice(0, 4).map((p, i) => ({
  id: ['a1b2c3d4e5f6', '0f9e8d7c6b5a', '3c4d5e6f7a8b', '9a8b7c6d5e4f'][i],
  image: `${p.id}:latest`,
  name: p.fileName.replace(/\.[a-z]+$/, '').toLowerCase(),
  port: [8080, 8081, 8082, 8083][i],
}));

const dev: CommandDef[] = [
  { name: 'java --version', category: 'dev', description: 'Show a simulated Java version', run: () => out([[t('openjdk 21 (simulated)')], [t('OpenJDK Runtime Environment (fictional build)')], blank, SIM('version')]) },
  { name: 'mvn --version', category: 'dev', description: 'Show a simulated Maven version', run: () => out([[t('Apache Maven 3.9 (simulated)')], [t('Java version: 21 (simulated)')], blank, SIM('version')]) },
  {
    name: 'git status', category: 'dev', description: 'Simulated status of my portfolio projects',
    run: () => out([
      [t('On branch '), t('ide-redesign', 'green')],
      [t('Your branch is up to date with the idea of itself.', 'muted')],
      blank,
      [t('Projects in this workspace:', 'yellow')],
      ...projects.map((p): Line => [t('        ', undefined), t(`${p.status === 'in-progress' ? 'modified:  ' : 'tracked:   '}`, p.status === 'in-progress' ? 'orange' : 'green'), t(p.name)]),
      blank,
      SIM('status'),
    ]),
  },
  {
    name: 'git log', category: 'dev', description: 'Simulated commit history of this portfolio',
    run: () => out([
      ...[
        ['c0ffee1', 'Add interactive terminal playground'],
        ['b4dc0de', 'Build dedicated mobile portfolio'],
        ['a11ce55', 'Generate colour terminal portrait'],
        ['d00dfee', 'Create IDE-style workspace'],
      ].flatMap(([h, m]): Line[] => [[t(`commit ${h}`, 'yellow')], [t(`    ${m}`)], blank]),
      SIM('log'),
    ]),
  },
  { name: 'git branch', category: 'dev', description: 'List simulated branches', run: () => out([[t('* ide-redesign', 'green')], [t('  main')], blank, SIM('branch list')]) },
  { name: 'git', category: 'dev', description: 'Version control (simulated)', listed: false, run: () => out([[t('usage: git status | git log | git branch', 'orange')]]) },
  {
    name: 'docker ps', category: 'dev', description: 'Fictional containers for my projects',
    run: () => out([
      [t('CONTAINER ID   IMAGE                          PORTS                    NAMES', 'muted')],
      ...SIMULATED_CONTAINERS.map((c): Line => [t(`${c.id}   ${c.image.padEnd(30).slice(0, 30)} ${`0.0.0.0:${c.port}->8080/tcp`.padEnd(24)} ${c.name}`)]),
      blank,
      [t('# simulated: nothing is running on a real server', 'muted')],
    ]),
  },
  {
    name: 'docker images', category: 'dev', description: 'Fictional Docker images',
    run: () => out([
      [t('REPOSITORY                     TAG       IMAGE ID       SIZE', 'muted')],
      ...SIMULATED_CONTAINERS.map((c): Line => [t(`${c.image.split(':')[0].padEnd(30).slice(0, 30)} latest    ${c.id.slice(0, 12)}   ${(180 + c.port - 8080 * 1 + 20) % 400} MB`)]),
      blank,
      [t('# simulated: no images exist on any machine', 'muted')],
    ]),
  },
  {
    name: 'ping maroof.dev', category: 'dev', description: 'Pretend to ping this website', example: 'ping maroof.dev',
    run: () => out([[t('PING maroof.dev (simulated) 56 bytes of data.', 'muted')]], {
      then: [
        step(350, [[t('64 bytes from maroof.dev: icmp_seq=1 ttl=64 time=21.4 ms')]]),
        step(350, [[t('64 bytes from maroof.dev: icmp_seq=2 ttl=64 time=19.8 ms')]]),
        step(350, [[t('64 bytes from maroof.dev: icmp_seq=3 ttl=64 time=20.6 ms')]]),
        step(300, [blank, [t('--- maroof.dev ping statistics (simulated) ---', 'muted')], [t('3 packets transmitted, 3 received, 0% packet loss')], [t('# no network request was made', 'muted')]]),
      ],
    }),
  },
  { name: 'ping', category: 'dev', description: 'Ping a host (simulated)', listed: false, run: () => out([[t('usage: ping maroof.dev   (the only host this simulation knows)', 'orange')]]) },
];

export const registry: CommandDef[] = [...portfolio, ...linux, ...dev, ...funCommands];

/** Commands that get a card in the Command Guide (hidden commands never do). */
export const guideCommands = registry.filter((d) => d.category !== 'hidden' && d.listed !== false);

function helpResult(): ParseResult {
  const row = (name: string, desc: string): Line => [t(`  ${name.padEnd(16)}`, 'yellow', { run: name }), t(desc, 'muted')];
  return out([
    [t('Core commands', 'purple', { bold: true })],
    row('whoami', 'Who I am'),
    row('about', 'A short introduction'),
    row('skills', 'Skills by area, with honest levels'),
    row('projects', 'Engineering projects'),
    row('experience', 'Current experience'),
    row('contact', 'How to reach me'),
    row('ls', 'List files (try: cd projects)'),
    row('neofetch', 'A fictional system profile'),
    row('clear', 'Clear the screen'),
    blank,
    [t(`${guideCommands.length} commands in total, grouped by category.`, 'muted')],
    [t('→ ', 'muted'), t('Open the Command Guide', 'cyan', { run: 'guide' }), t('  (search, categories, one-click Try it)', 'muted')],
    [t('Some commands are hidden. Explore the terminal to discover them.', 'muted')],
    blank,
    [t('Tips: ↑/↓ history · Tab autocomplete · Ctrl+L clear · Ctrl+K command palette', 'muted')],
  ]);
}


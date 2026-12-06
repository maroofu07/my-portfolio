/**
 * Safe, predefined command parser. Nothing here touches a shell, the file system
 * or the environment: every command maps to static text from /data.
 */
import { commandList, extraCommands } from '@/data/commands';
import { content } from '@/data/content.generated';
import { educationLines } from '@/data/education';
import { files, findFileByName } from '@/data/files';
import { commandTopics } from '@/data/linux';
import { projects } from '@/data/projects';
import { roadmap } from '@/data/roadmap';
import { countByLevel, getSkillGroup, LEVEL_LABEL, skillGroups, type SkillLevel } from '@/data/skills';
import { site } from '@/data/site';
import type { Line, ParseResult, Seg, Tone } from './types';

export interface ParseContext {
  resumeAvailable: boolean;
}

const t = (text: string, tone?: Tone, extra: Partial<Seg> = {}): Seg => ({ t: text, tone, ...extra });
const blank: Line = [t('')];
const open = (file: string, label = `open ${file}`): Seg => t(label, 'cyan', { run: `open ${file}` });
const MAX_INPUT = 200;

const LEVEL_TONE: Record<SkillLevel, Tone> = { 'hands-on': 'cyan', intermediate: 'blue', learning: 'orange', exploring: 'purple' };
const levelSeg = (l: SkillLevel) => t(LEVEL_LABEL[l].toUpperCase(), LEVEL_TONE[l], { bold: true });

export const COMMAND_NAMES = [...commandList.map((c) => c.name), 'roadmap', 'portrait', 'ls', 'open'];

function skillSummary(groupId: string, limit = 6): Line[] {
  const g = getSkillGroup(groupId);
  if (!g) return [];
  const counts = countByLevel(g);
  const lines: Line[] = [[t(g.title, 'purple', { bold: true })], [t(g.summary, 'muted')]];
  const top = g.categories.flatMap((c) => c.items).filter((i) => i.level === 'hands-on').slice(0, limit);
  if (top.length) lines.push([t('  Hands-on: ', 'blue'), t(top.map((i) => i.name).join(', '))]);
  lines.push([
    t('  Levels: ', 'blue'),
    t((Object.keys(counts) as SkillLevel[]).filter((l) => counts[l]).map((l) => `${LEVEL_LABEL[l]} ${counts[l]}`).join(' · '), 'muted'),
  ]);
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

const handlers: Record<string, (args: string[], ctx: ParseContext) => ParseResult> = {
  whoami: () => ({
    lines: [
      [t(site.name, 'cyan', { bold: true })],
      [t(site.headline)],
      [t(site.location, 'muted')],
      blank,
      [t(site.tagline, 'muted')],
    ],
    actions: [],
  }),

  about: () => ({
    lines: (content.about ?? '')
      .split('\n')
      .filter((l) => l.trim().length > 60)
      .flatMap((l): Line[] => [[t(l.replace(/\*\*/g, ''))], blank])
      .slice(0, -1),
    actions: [],
  }),

  skills: () => {
    const lines: Line[] = [];
    for (const g of skillGroups) {
      const c = countByLevel(g);
      lines.push([t(g.title, 'purple', { bold: true })]);
      lines.push([
        t('  ', undefined),
        t((Object.keys(c) as SkillLevel[]).filter((l) => c[l]).map((l) => `${LEVEL_LABEL[l]} ${c[l]}`).join(' · '), 'muted'),
        t('   → ', 'muted'),
        open(`skills/${g.id}.json`, `skills/${g.id}.json`),
      ]);
    }
    lines.push(blank, [t('Levels are self-assessed: Hands-on, Intermediate, Learning, Exploring.', 'muted')]);
    return { lines, actions: [] };
  },

  java: () => ({
    lines: [...skillSummary('java-backend'), blank, ...skillSummary('spring-boot'), blank, ...skillSummary('mysql')],
    actions: [{ type: 'open-file', id: 'skills/java-backend.json' }],
  }),

  linux: () => ({
    lines: [
      [t('Linux', 'purple', { bold: true }), t('  recently learned, actively practicing', 'green')],
      [t('Fundamentals and everyday use, not professional server administration.', 'muted')],
      blank,
      ...commandTopics.slice(0, 7).map((c): Line => [t(`  ${c.title.padEnd(24)}`, 'blue'), t(c.commands.map((x) => x.cmd.split(' ')[0]).join(' '), 'yellow')]),
      blank,
      [t('→ ', 'muted'), open('linux/commands.md'), t('   command playground', 'muted')],
      [t('→ ', 'muted'), open('linux/linux-learning-path.md'), t('   learning path', 'muted')],
    ],
    actions: [],
  }),

  devops: () => ({ lines: roadmapLines(), actions: [] }),
  roadmap: () => ({ lines: roadmapLines(), actions: [] }),

  docker: () => ({
    lines: [
      ...skillSummary('docker', 8),
      blank,
      [t('→ ', 'muted'), open('devops/docker.md'), t('   containers, Dockerfile and Compose examples', 'muted')],
    ],
    actions: [{ type: 'open-file', id: 'skills/docker.json' }],
  }),

  aws: () => ({
    lines: [
      [t('AWS', 'purple', { bold: true }), t('  ', undefined), levelSeg('learning')],
      [t('Studying IAM, EC2, S3, VPC and security groups at concept level.', 'muted')],
      [t('No production AWS experience is claimed.', 'muted')],
      blank,
      [t('→ ', 'muted'), open('devops/aws-learning.md')],
    ],
    actions: [],
  }),

  projects: () => {
    const lines: Line[] = [];
    projects.forEach((p) => {
      lines.push([t(p.name, 'yellow', { bold: true })]);
      lines.push([t(`  ${p.stack.join(', ')}`, 'muted')]);
      lines.push([t('  → ', 'muted'), open(`projects/${p.fileName}`)]);
      lines.push(blank);
    });
    return { lines: lines.slice(0, -1), actions: [] };
  },

  experience: () => ({
    lines: [
      [t('Amazon — VCS Associate', 'yellow', { bold: true })],
      [t('US Customer Support | Chat Process')],
      blank,
      [t('A customer support role. My technical work is in the projects folder.', 'muted')],
      [t('→ ', 'muted'), open('experience.md')],
    ],
    actions: [],
  }),

  education: () => ({
    lines: educationLines().map((l, i): Line => [t(l, i === 0 ? 'yellow' : undefined, i === 0 ? { bold: true } : {})]),
    actions: [],
  }),

  resume: (_a, ctx) =>
    ctx.resumeAvailable && site.resume
      ? {
          lines: [[t('Opening resume.pdf … ', 'green'), t('download', 'cyan', { href: site.resume })]],
          actions: [{ type: 'open-file', id: 'resume.pdf' }],
        }
      : { lines: [[t('Resume is not available right now.', 'orange')]], actions: [] },

  contact: () => {
    const lines: Line[] = [];
    if (site.github) lines.push([t('GitHub    ', 'blue'), t(site.github, 'cyan', { href: site.github })]);
    if (site.linkedin) lines.push([t('LinkedIn  ', 'blue'), t(site.linkedin, 'cyan', { href: site.linkedin })]);
    if (site.instagram) lines.push([t('Instagram ', 'blue'), t(site.instagram, 'cyan', { href: site.instagram })]);
    if (site.email) lines.push([t('Email     ', 'blue'), t(site.email, 'cyan', { href: `mailto:${site.email}` })]);
    lines.push([t('Portfolio ', 'blue'), t(site.url, 'cyan', { href: site.url })]);
    lines.push(blank, [t('→ ', 'muted'), open('contact.md'), t('  (message form)', 'muted')]);
    return { lines, actions: [] };
  },

  github: () => external('GitHub', site.github),
  linkedin: () => external('LinkedIn', site.linkedin),
  instagram: () => external('Instagram', site.instagram),

  portrait: () => ({ lines: [], actions: [], portrait: true }),

  clear: () => ({ lines: [], actions: [{ type: 'clear' }] }),

  help: () => ({
    lines: [
      [t('Available commands:', 'purple', { bold: true })],
      blank,
      ...commandList.map((c): Line => [t(`  ${c.name.padEnd(12)}`, 'yellow', { run: c.name }), t(c.description, 'muted')]),
      blank,
      [t('Also:', 'muted')],
      ...extraCommands.map((c): Line => [t(`  ${c.name.padEnd(14)}`, 'yellow'), t(c.description, 'muted')]),
      blank,
      [t('Tips: ↑/↓ history · Tab autocomplete · Ctrl+L clear · Ctrl+K command palette', 'muted')],
    ],
    actions: [],
  }),

  ls: () => ({
    lines: files.map((f): Line => [t(f.id, f.folder ? 'blue' : undefined, { run: `open ${f.id}` })]),
    actions: [],
  }),

  open: (args) => {
    if (!args.length) return { lines: [[t('usage: open <file>   (try: ls)', 'orange')]], actions: [] };
    const f = findFileByName(args.join(' '));
    if (!f) return { lines: [[t(`open: ${args.join(' ').slice(0, 60)}: no such file. Try 'ls'.`, 'red')]], actions: [] };
    return { lines: [[t(`Opening ${f.id} …`, 'green')]], actions: [{ type: 'open-file', id: f.id }] };
  },
};

function distance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

export function suggest(name: string): string | null {
  const n = name.toLowerCase();
  if (n.length < 2) return null;
  let best: { c: string; d: number } | null = null;
  for (const c of COMMAND_NAMES) {
    const d = c.startsWith(n) ? 0 : distance(n, c);
    if (d <= 2 && (!best || d < best.d)) best = { c, d };
  }
  return best?.c ?? null;
}

export function runCommand(raw: string, ctx: ParseContext): ParseResult {
  const input = raw.trim().slice(0, MAX_INPUT);
  if (!input) return { lines: [], actions: [] };
  const [name, ...args] = input.split(/\s+/);
  const key = name.toLowerCase();
  const handler = Object.prototype.hasOwnProperty.call(handlers, key) ? handlers[key] : undefined;
  if (!handler) {
    const lines: Line[] = [[t("command not found. Type 'help' for available commands.", 'red')]];
    const guess = suggest(key);
    if (guess) lines.push([t('Did you mean ', 'muted'), t(`'${guess}'`, 'cyan', { run: guess }), t('?', 'muted')]);
    return { lines, actions: [] };
  }
  return handler(args, ctx);
}

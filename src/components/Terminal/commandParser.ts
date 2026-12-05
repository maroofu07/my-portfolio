/**
 * Safe, predefined command parser. Nothing here touches a shell, the file system
 * or the environment: every command maps to static text from /data.
 */
import { commandList, extraCommands } from '@/data/commands';
import { aboutMd } from '@/data/content';
import { files, findFileByName } from '@/data/files';
import { projects } from '@/data/projects';
import { BADGE, skillGroups } from '@/data/skills';
import { site } from '@/data/site';
import type { Line, ParseResult, Seg, Tone } from './types';

export interface ParseContext {
  resumeAvailable: boolean;
}

const t = (text: string, tone?: Tone, extra: Partial<Seg> = {}): Seg => ({ t: text, tone, ...extra });
const blank: Line = [t('')];
const MAX_INPUT = 200;

const LEVEL_TONE: Record<string, Tone> = { 'hands-on': 'cyan', intermediate: 'blue', practical: 'yellow', learning: 'orange' };

export const COMMAND_NAMES = [...commandList.map((c) => c.name), 'ls', 'open'];

const handlers: Record<string, (args: string[], ctx: ParseContext) => ParseResult> = {
  whoami: () => ({
    lines: [
      [t(site.name, 'cyan', { bold: true })],
      [t(site.role)],
      [t(site.roleSecondary)],
      blank,
      [t(site.tagline, 'muted')],
    ],
    actions: [],
  }),

  about: () => ({
    lines: aboutMd
      .split('\n')
      .filter((l) => l.trim() && !l.startsWith('#'))
      .map((l): Line => [t(l.replace(/\*\*/g, ''))])
      .flatMap((l): Line[] => [l, blank])
      .slice(0, -1),
    actions: [],
  }),

  skills: () => {
    const lines: Line[] = [];
    for (const g of skillGroups) {
      lines.push([t(`# ${g.title}`, 'purple', { bold: true })]);
      for (const s of g.skills) {
        lines.push([t(`  ${s.name.padEnd(20)}`, 'blue'), t(BADGE[s.level].text, LEVEL_TONE[s.level], { bold: true })]);
      }
      lines.push(blank);
    }
    lines.push([t('Levels are self-assessed: HANDS-ON > INTERMEDIATE / PRACTICAL > LEARNING.', 'muted')]);
    return { lines, actions: [] };
  },

  projects: () => {
    const lines: Line[] = [];
    projects.forEach((p) => {
      lines.push([t(p.name, 'yellow', { bold: true })]);
      lines.push([t(`  ${p.stack.join(', ')}`, 'muted')]);
      lines.push([t('  → ', 'muted'), t(`open projects/${p.fileName}`, 'cyan', { run: `open projects/${p.fileName}` })]);
      lines.push(blank);
    });
    return { lines: lines.slice(0, -1), actions: [] };
  },

  experience: () => ({
    lines: [
      [t('Amazon — VCS Associate, US Chat Support', 'yellow', { bold: true }), t('  (current)', 'green')],
      [t('Startek — Customer Support (Flipkart)', 'yellow', { bold: true }), t('  (previous)', 'muted')],
      blank,
      [t('Customer-support roles, not software engineering roles.', 'muted')],
      [t('  → ', 'muted'), t('open experience.md', 'cyan', { run: 'open experience.md' })],
    ],
    actions: [],
  }),

  education: () => ({
    lines: [
      [t('Bachelor of Computer Applications (BCA)', 'yellow', { bold: true })],
      [t('RKDF University, Bhopal')],
      [t('Completed: 2025', 'muted')],
    ],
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
    if (site.email) lines.push([t('Email     ', 'blue'), t(site.email, 'cyan', { href: `mailto:${site.email}` })]);
    lines.push([t('Portfolio ', 'blue'), t(site.url, 'cyan', { href: site.url })]);
    lines.push(blank, [t('→ ', 'muted'), t('open contact.md', 'cyan', { run: 'open contact.md' }), t('  (message form)', 'muted')]);
    return { lines, actions: [] };
  },

  github: () =>
    site.github
      ? { lines: [[t('Opening ', 'green'), t(site.github, 'cyan', { href: site.github })]], actions: [{ type: 'external', url: site.github }] }
      : { lines: [[t('GitHub profile is not configured.', 'orange')]], actions: [] },

  clear: () => ({ lines: [], actions: [{ type: 'clear' }] }),

  help: () => ({
    lines: [
      [t('Available commands:', 'purple', { bold: true })],
      blank,
      ...commandList.map((c): Line => [t(`  ${c.name.padEnd(12)}`, 'yellow'), t(c.description, 'muted')]),
      blank,
      [t('Also:', 'muted')],
      ...extraCommands.map((c): Line => [t(`  ${c.name.padEnd(12)}`, 'yellow'), t(c.description, 'muted')]),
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
    if (!f) return { lines: [[t(`open: ${args.join(' ').slice(0, 60)}: no such file`, 'red')]], actions: [] };
    return { lines: [[t(`Opening ${f.id} …`, 'green')]], actions: [{ type: 'open-file', id: f.id }] };
  },
};

export function runCommand(raw: string, ctx: ParseContext): ParseResult {
  const input = raw.trim().slice(0, MAX_INPUT);
  if (!input) return { lines: [], actions: [] };
  const [name, ...args] = input.split(/\s+/);
  const handler = Object.prototype.hasOwnProperty.call(handlers, name.toLowerCase()) ? handlers[name.toLowerCase()] : undefined;
  if (!handler) return { lines: [[t("command not found. Type 'help' for available commands.", 'red')]], actions: [] };
  return handler(args, ctx);
}

/**
 * Parser for the simulated terminal. Input is matched against the command registry
 * (longest command name first); nothing is evaluated, spawned or sent anywhere.
 */
import { completions } from './fs';
import { guideCommands, registry } from './registry';
import { t, type Ctx } from './kit';
import type { Line, ParseResult } from './types';

export type { Ctx as ParseContext } from './kit';

const MAX_INPUT = 200;

/** Names offered by Tab completion and "did you mean": visible commands only. */
export const COMMAND_NAMES: string[] = Array.from(new Set(registry.filter((d) => d.category !== 'hidden' && d.listed !== false).flatMap((d) => [d.name, ...(d.aliases ?? []).filter((a) => !a.includes(' '))]))).sort();

const byLength = [...registry].sort((a, b) => b.name.split(' ').length - a.name.split(' ').length);

function match(tokens: string[]) {
  const lower = tokens.map((x) => x.toLowerCase());
  for (const def of byLength) {
    for (const name of [def.name, ...(def.aliases ?? [])]) {
      const n = name.split(' ');
      if (n.length <= lower.length && n.every((p, i) => p === lower[i])) return { def, args: tokens.slice(n.length) };
    }
  }
  return null;
}

function distance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length][b.length];
}

export function suggest(input: string): string | null {
  const n = input.toLowerCase().trim();
  if (n.length < 2) return null;
  let best: { c: string; d: number } | null = null;
  for (const c of COMMAND_NAMES) {
    const d = c.startsWith(n) ? 0 : distance(n, c);
    if (d <= 2 && (!best || d < best.d)) best = { c, d };
  }
  return best?.c ?? null;
}

export function runCommand(raw: string, ctx: Ctx): ParseResult {
  const input = raw.trim().slice(0, MAX_INPUT);
  if (!input) return { lines: [], actions: [] };
  const found = match(input.split(/\s+/));
  if (!found) {
    const lines: Line[] = [[t(`${input.split(/\s+/)[0].slice(0, 40)}: command not found. Type 'help' for available commands.`, 'red')]];
    const guess = suggest(input) ?? suggest(input.split(/\s+/)[0]);
    if (guess) lines.push([t('Did you mean ', 'muted'), t(`'${guess}'`, 'cyan', { run: guess }), t('?', 'muted')]);
    return { lines, actions: [] };
  }
  return found.def.run(found.args, ctx);
}

const PATH_COMMANDS = ['cd', 'cat', 'ls', 'open', 'tree'];

/** Tab completion: returns the new input plus any candidates to display when the choice is ambiguous. */
export function complete(value: string, cwd: string): { value: string; matches: string[] } {
  const lead = value.replace(/^\s+/, '');
  const m = /^(\S+)\s+(\S*)$/.exec(lead);
  if (m && PATH_COMMANDS.includes(m[1].toLowerCase())) {
    const cands = completions(cwd, m[2]);
    return finish(`${m[1]} `, m[2], cands);
  }
  if (m && m[1].toLowerCase() === 'man') return finish('man ', m[2], guideCommands.map((d) => d.name.split(' ')[0]).filter((v, i, a) => a.indexOf(v) === i && v.startsWith(m[2].toLowerCase())));
  if (!lead) return { value, matches: [] };
  const low = lead.toLowerCase();
  const cands = COMMAND_NAMES.filter((c) => c.startsWith(low));
  return finish('', lead, cands);
}

function finish(head: string, partial: string, cands: string[]): { value: string; matches: string[] } {
  if (cands.length === 0) return { value: head + partial, matches: [] };
  if (cands.length === 1) return { value: head + cands[0] + (cands[0].endsWith('/') ? '' : ' '), matches: [] };
  let prefix = cands[0];
  for (const c of cands) while (!c.toLowerCase().startsWith(prefix.toLowerCase())) prefix = prefix.slice(0, -1);
  const next = prefix.length > partial.length ? head + prefix : head + partial;
  return { value: next, matches: next === head + partial ? cands : [] };
}

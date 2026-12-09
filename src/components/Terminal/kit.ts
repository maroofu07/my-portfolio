import type { Line, ParseResult, Seg, Step, Tone } from './types';

export type Category = 'portfolio' | 'linux' | 'dev' | 'fun' | 'hidden';

export interface Ctx {
  resumeAvailable: boolean;
  cwd: string;
  /** Commands entered this session, including the one being run. */
  history: string[];
  /** Shuffle bags so joke / fortune / motivate don't repeat until the list is used up. */
  bags: Record<string, number[]>;
  /** False when the visitor prefers reduced motion: delayed steps then show immediately. */
  animate: boolean;
}

export interface CommandDef {
  /** Full command text, e.g. 'git status' or 'sudo hire-maroof'. Matched case-insensitively, longest match wins. */
  name: string;
  category: Category;
  description: string;
  /** Example shown in the Command Guide and `man`. */
  example?: string;
  /** Extra names that run the same command. */
  aliases?: string[];
  /** Set false for helper entries that should not get their own card in the guide. */
  listed?: boolean;
  run: (args: string[], ctx: Ctx) => ParseResult;
}

export const t = (text: string, tone?: Tone, extra: Partial<Seg> = {}): Seg => ({ t: text, tone, ...extra });
export const blank: Line = [t('')];

/** Turn a multi-line string into terminal lines with one tone. */
export const text = (s: string, tone?: Tone): Line[] => s.split('\n').map((l) => [t(l, tone)]);

export const out = (lines: Line[], extra: Partial<ParseResult> = {}): ParseResult => ({ lines, actions: [], ...extra });

export const step = (delay: number, lines: Line[], replace = false): Step => ({ delay, lines, replace });

/** Pick a random item, cycling through all of them before any repeats. */
export function pick<T>(ctx: Ctx, key: string, list: T[]): T {
  let bag = ctx.bags[key];
  if (!bag || bag.length === 0) {
    bag = list.map((_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    ctx.bags[key] = bag;
  }
  return list[bag.pop()!];
}

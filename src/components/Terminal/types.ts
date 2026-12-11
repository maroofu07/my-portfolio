export type Tone = 'green' | 'blue' | 'orange' | 'yellow' | 'purple' | 'cyan' | 'muted' | 'red';

export interface Seg {
  t: string;
  tone?: Tone;
  bold?: boolean;
  href?: string;
  /** Clicking runs this command in the terminal. */
  run?: string;
}
export type Line = Seg[];

export type TerminalAction =
  | { type: 'open-file'; id: string }
  | { type: 'external'; url: string }
  | { type: 'clear' }
  | { type: 'open-guide' }
  | { type: 'restart' };

/** A delayed follow-up block: lets a command "run" for a moment instead of dumping everything at once. */
export interface Step {
  /** Milliseconds to wait before showing this block (0 when reduced motion is on). */
  delay: number;
  lines: Line[];
  /** Replace the previous step's block (used for the progress bar). */
  replace?: boolean;
}

export interface ParseResult {
  lines: Line[];
  actions: TerminalAction[];
  /** Append the ASCII portrait after the lines. */
  portrait?: boolean;
  /** Follow-up blocks played after `lines`. */
  then?: Step[];
  /** New working directory in the simulated file system ('' is home). */
  cwd?: string;
  /** Id of a hidden Easter egg this command revealed. */
  egg?: string;
}

export type Entry =
  | { id: number; kind: 'input'; text: string; cwd: string }
  | { id: number; kind: 'output'; lines: Line[] }
  | { id: number; kind: 'portrait'; animate: 'full' | 'quick' | 'none' }
  | { id: number; kind: 'achievement'; title: string; text: string };

/** An entry before it is given an id (distributes Omit over the union). */
export type NewEntry = Entry extends infer E ? (E extends { id: number } ? Omit<E, 'id'> : never) : never;

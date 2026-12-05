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
  | { type: 'clear' };

export interface ParseResult {
  lines: Line[];
  actions: TerminalAction[];
}

export type Entry =
  | { id: number; kind: 'input'; text: string }
  | { id: number; kind: 'output'; lines: Line[] };

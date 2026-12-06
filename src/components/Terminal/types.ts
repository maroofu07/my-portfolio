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
  /** Append the ASCII portrait after the lines. */
  portrait?: boolean;
}

export type Entry =
  | { id: number; kind: 'input'; text: string }
  | { id: number; kind: 'output'; lines: Line[] }
  | { id: number; kind: 'portrait'; animate: boolean };

/** An entry before it is given an id (distributes Omit over the union). */
export type NewEntry = Entry extends infer E ? (E extends { id: number } ? Omit<E, 'id'> : never) : never;

export interface CommandInfo {
  name: string;
  description: string;
}

/** Commands listed by `help`. The parser in Terminal/commandParser.ts handles each of them. */
export const commandList: CommandInfo[] = [
  { name: 'whoami', description: 'Who I am' },
  { name: 'about', description: 'A short introduction' },
  { name: 'skills', description: 'Technology stack and honest skill levels' },
  { name: 'projects', description: 'Engineering projects' },
  { name: 'experience', description: 'Professional experience' },
  { name: 'education', description: 'Education' },
  { name: 'resume', description: 'Open the resume' },
  { name: 'contact', description: 'How to reach me' },
  { name: 'github', description: 'Open my GitHub profile' },
  { name: 'clear', description: 'Clear the terminal' },
  { name: 'help', description: 'Show this list' },
];

export const extraCommands: CommandInfo[] = [
  { name: 'ls', description: 'List the portfolio files' },
  { name: 'open <file>', description: 'Open a file in the editor, e.g. open about.md' },
];

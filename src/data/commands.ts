export interface CommandInfo {
  name: string;
  description: string;
}

/** Commands listed by `help`. The parser in Terminal/commandParser.ts handles each of them. */
export const commandList: CommandInfo[] = [
  { name: 'help', description: 'Show this list' },
  { name: 'whoami', description: 'Who I am' },
  { name: 'about', description: 'A short introduction' },
  { name: 'skills', description: 'Skills by area, with honest levels' },
  { name: 'java', description: 'Java backend skills' },
  { name: 'linux', description: 'Linux learning and practice' },
  { name: 'devops', description: 'DevOps learning roadmap' },
  { name: 'docker', description: 'Docker and containerization' },
  { name: 'aws', description: 'AWS (learning)' },
  { name: 'projects', description: 'Engineering projects' },
  { name: 'experience', description: 'Current experience' },
  { name: 'education', description: 'Education' },
  { name: 'resume', description: 'Open the resume' },
  { name: 'contact', description: 'How to reach me' },
  { name: 'github', description: 'Open my GitHub profile' },
  { name: 'linkedin', description: 'Open my LinkedIn profile' },
  { name: 'instagram', description: 'Open my Instagram profile' },
  { name: 'clear', description: 'Clear the terminal (Ctrl+L)' },
];

export const extraCommands: CommandInfo[] = [
  { name: 'roadmap', description: 'Learning roadmap: Java Backend → Kubernetes' },
  { name: 'portrait', description: 'Show the terminal portrait' },
  { name: 'ls', description: 'List the portfolio files' },
  { name: 'open <file>', description: 'Open a file in the editor, e.g. open linux/commands.md' },
];

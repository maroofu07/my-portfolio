/** Funny commands and hidden Easter eggs. All output is static text: nothing here runs anything. */
import { site } from '@/data/site';
import { out, pick, step, t, text, blank, type CommandDef } from './kit';

const JOKES = [
  'A SQL query walks into a bar, walks up to two tables and asks: "Can I join you?"',
  'There are 10 kinds of developers: those who understand binary and those who do not.',
  'Why do Java developers wear glasses? Because they do not C#.',
  'It works on my machine. Ship the machine.',
  '"Have you tried turning it off and on again?" - every incident review, eventually.',
  'A programmer\'s partner says: "Go to the shop and get a loaf of bread. If they have eggs, get six." He comes back with six loaves.',
  'Debugging: being the detective in a crime movie where you are also the murderer.',
  'Why was the REST API calm? It had no state to worry about.',
  'Two threads walk into a bar. The barkeeper looks up and says: "I was waiting for you to... wait, which of you ordered first?"',
  'My code has no bugs. It just develops random features.',
  'To understand recursion, first understand recursion.',
  'NullPointerException: the only exception that is always on time.',
];

const FORTUNES = [
  'You will soon refactor a function you wrote last week and wonder who wrote it.',
  'A merge conflict is in your near future. Stay calm and read both sides.',
  'The bug you are hunting is in the line you were sure was correct.',
  'Today a missing semicolon will teach you humility. Tomorrow it will be a missing bracket.',
  'Someone will thank you for your documentation. Do not faint.',
  'A small, well-named function will bring you great peace.',
  'The cache is not the problem. Unless it is. It is probably the cache.',
  'Your next commit message will be "fix". Aim higher.',
  'You will find the answer on page two of the search results.',
  'Great logs are written for the person who is on call at 3 a.m. That person is you.',
];

const MOTIVATION = [
  'Ship the small thing. Improve it tomorrow.',
  'Every expert once read the same error message you are staring at.',
  'Read the stack trace from the top. It is usually trying to help.',
  'Make it work, make it right, then make it fast. In that order.',
  'Consistency beats intensity. One hour a day compounds quickly.',
  'You do not need to know everything. You need to know how to find out.',
  'A bug you understand is half fixed.',
  'Progress is a green test you did not have yesterday.',
];

const COFFEE = `       ( (
        ) )
      ........
      |      |]
      \\      /
       \`----'`;

const EXTRA_COFFEE = `       ( ( (
        ) ) )
      ..........
      |        |]
      \\        /
       \`------'`;

const bar = (pct: number) => `[${'#'.repeat(pct / 5)}${' '.repeat(20 - pct / 5)}] ${pct}%`;

export const funCommands: CommandDef[] = [
  {
    name: 'sudo hire-maroof',
    category: 'fun',
    description: 'Request a Java backend developer. Highly recommended.',
    run: () =>
      out([[t('[sudo] password for recruiter:', 'muted')]], {
        then: [
          step(500, [blank, [t('Authentication successful.', 'green')], blank, [t('Excellent decision detected.', 'yellow')], blank, [t(`Installing ${site.name}...`)]]),
          step(350, [[t(bar(25), 'cyan')]]),
          step(350, [[t(bar(60), 'cyan')]], true),
          step(350, [[t(bar(100), 'cyan')]], true),
          step(250, [
            blank,
            [t('Success!', 'green', { bold: true })],
            blank,
            ...text('A Java Backend Developer has been\nadded to your hiring consideration.'),
            blank,
            [t('Next step: ', 'muted'), t('contact', 'cyan', { run: 'contact' })],
          ]),
        ],
      }),
  },
  {
    name: 'coffee',
    category: 'fun',
    description: 'Refill the imaginary caffeine supply.',
    run: () =>
      out([[t('Brewing developer fuel...', 'muted')]], {
        then: [
          step(600, [blank, ...text(COFFEE, 'orange'), blank, [t('Coffee loaded successfully.', 'green')], blank, [t('Productivity +100%*', 'yellow')], [t('*Results may vary.', 'muted')]]),
        ],
      }),
  },
  {
    name: 'coffee --extra',
    category: 'fun',
    description: 'A stronger brew. Side effects include refactoring.',
    run: () =>
      out([[t('Brewing developer fuel (double shot)...', 'muted')]], {
        then: [
          step(700, [
            blank,
            ...text(EXTRA_COFFEE, 'orange'),
            blank,
            [t('WARNING: caffeine buffer overflow.', 'red')],
            [t('Productivity +200%*', 'yellow')],
            [t('*Side effects: refactoring things nobody asked about.', 'muted')],
          ]),
        ],
      }),
  },
  {
    name: 'sudo rm -rf problems',
    category: 'fun',
    description: 'Try to delete all problems. Harmless, of course.',
    run: () => out([...text('Permission denied.', 'red'), blank, ...text("Nice try.\n\nWe don't delete problems.\nWe debug them.")]),
  },
  {
    name: 'debug my life',
    category: 'fun',
    description: 'Run diagnostics on your work-life balance.',
    run: () =>
      out([[t('Analyzing life.exe...', 'muted')]], {
        then: [
          step(700, [blank, [t('Error 404: Work-life balance not found.', 'red')], [t('Warning: Too many pending tasks.', 'orange')], blank, ...text('Suggested fix:\nTake a break.'), blank, [t('Reboot recommended.', 'yellow')]]),
        ],
      }),
  },
  {
    name: 'matrix',
    category: 'fun',
    description: 'Take the red pill. Briefly.',
    run: () =>
      out([[t('Initializing the Matrix...', 'green')]], {
        then: [
          step(600, [blank, ...text('Wake up, developer.\nThe code is waiting.', 'green')]),
          step(900, [blank, [t('Just kidding.')], blank, [t('Back to Spring Boot.', 'cyan')]]),
        ],
      }),
  },
  {
    name: 'sudo procrastinate',
    category: 'fun',
    description: 'Start the procrastination service.',
    run: () =>
      out([[t('Starting procrastination service...', 'muted')]], {
        then: [step(700, [blank, [t('Service failed.', 'red')], blank, ...text('Too many pending projects detected.'), blank, ...text('Nice try.\nGet back to coding.')])],
      }),
  },
  {
    name: 'love',
    category: 'fun',
    description: 'Search for love. Results may vary.',
    run: () =>
      out([[t('Searching for love...', 'muted')]], {
        then: [
          step(500, [blank, [t('Searching...', 'muted')]]),
          step(500, [[t('Searching...', 'muted')]]),
          step(600, [blank, [t('Error 503:', 'red')], [t('Service temporarily unavailable.')], blank, ...text('Developer is currently busy fixing bugs.')]),
        ],
      }),
  },
  {
    name: 'sudo make-me-rich',
    category: 'fun',
    description: 'Check the bank balance. Spoiler: keep coding.',
    run: () =>
      out([[t('Checking bank balance...', 'muted')]], {
        then: [
          step(500, [blank, [t('Calculating...', 'muted')]]),
          step(600, [blank, [t('Result: ', 'muted'), t('Keep coding.', 'yellow')], blank, ...text('Suggestion:\nBuild something useful first.')]),
        ],
      }),
  },
  {
    name: '404',
    category: 'fun',
    description: 'Look for something that is not there.',
    run: () =>
      out([
        [t('HTTP/1.1 404 Not Found', 'red')],
        blank,
        ...text("The page you were looking for was refactored,\nrenamed, or never committed.\n\nHave you checked the .gitignore?"),
        blank,
        [t('Try: ', 'muted'), t('help', 'cyan', { run: 'help' })],
      ]),
  },
  {
    name: 'hack nasa',
    category: 'fun',
    description: 'Attempt a Hollywood-style hack. It will not go well.',
    run: () =>
      out([...text('Access denied.', 'red'), blank, ...text("I'm a backend developer,\nnot a Hollywood hacker."), blank, [t('Try: ', 'muted'), t('skills', 'cyan', { run: 'skills' })]]),
  },
  {
    name: 'are-you-ai',
    category: 'fun',
    description: 'Ask the developer if they are a robot.',
    aliases: ['are you ai'],
    run: () => out([...text('Nope.'), blank, ...text('Just a developer with:\nToo many browser tabs,\ntoo many ideas,\nand unfinished projects.')]),
  },
  {
    name: 'motivate',
    category: 'fun',
    description: 'A short, sensible dose of developer motivation.',
    run: (_a, ctx) => out([[t(pick(ctx, 'motivate', MOTIVATION), 'green')]]),
  },
  {
    name: 'sudo fix-bugs',
    category: 'fun',
    description: 'Fix all the bugs. What could go wrong?',
    run: () =>
      out([[t('Fixing bugs...', 'muted')]], {
        then: [step(700, [blank, [t('Bug fixed: ', 'muted'), t('1', 'green')], [t('New bugs introduced: ', 'muted'), t('3', 'red')], blank, [t("That's engineering.", 'yellow')]])],
      }),
  },
  {
    name: 'weather',
    category: 'fun',
    description: 'Forecast for the developer workstation.',
    run: () => out([[t('Forecast for developer workstation:', 'blue')], blank, ...text('99% chance of debugging.\nHigh probability of coffee.\nOccasional deployment failures.')]),
  },
  {
    name: 'joke',
    category: 'fun',
    description: 'A random programming joke (a different one each time).',
    run: (_a, ctx) => out([[t(pick(ctx, 'joke', JOKES))]]),
  },
  {
    name: 'fortune',
    category: 'fun',
    description: 'A random developer fortune.',
    run: (_a, ctx) => out([[t(pick(ctx, 'fortune', FORTUNES), 'purple')]]),
  },
  {
    name: 'exit',
    category: 'fun',
    description: 'Try to leave the terminal.',
    aliases: ['quit', 'logout'],
    run: () => out([...text("Leaving the terminal?\n\nYou can close the terminal,\nbut you can't escape the bugs."), blank, [t('See you again!', 'green')]]),
  },

  // ---- Hidden Easter eggs: not listed in help or the guide. ----
  {
    name: 'hello',
    category: 'hidden',
    aliases: ['hi', 'hey'],
    description: 'Say hello.',
    run: () => out([...text("Hello, world.\n\nWelcome to the terminal. I'd offer you coffee,\nbut that's a different command."), [t('')]], { egg: 'hello' }),
  },
  {
    name: 'xyzzy',
    category: 'hidden',
    description: 'An old adventure word.',
    run: () => out([...text('Nothing happens.', 'muted'), blank, ...text('...or does it? You feel slightly more\nlike a developer than a minute ago.', 'cyan')], { egg: 'xyzzy' }),
  },
  {
    name: '42',
    category: 'hidden',
    description: 'The answer.',
    run: () => out([...text('The answer to life, the universe and everything.', 'yellow'), blank, ...text("Unfortunately, nobody remembers the question,\nand it isn't in the requirements document.")], { egg: 'answer' }),
  },
  {
    name: 'vim',
    category: 'hidden',
    aliases: ['vi', ':q', ':wq', 'nano', 'emacs'],
    description: 'Open an editor.',
    run: () => out([...text('Opening editor...', 'muted'), blank, ...text("You are now trapped. Press ESC, type :q! and\nhope for the best.\n\n(Just kidding. This is a simulation, you're free to go.)")], { egg: 'editor' }),
  },
  {
    name: 'rm -rf /',
    category: 'hidden',
    aliases: ['sudo rm -rf /'],
    description: 'Please do not.',
    run: () => out([...text('rm: it is dangerous to operate recursively on /', 'red'), blank, ...text("Relax. This terminal is a simulation:\nthere is nothing to delete, and\nyour computer was never involved.", 'muted')], { egg: 'rmrf' }),
  },
  {
    name: 'sudo make me a sandwich',
    category: 'hidden',
    description: 'A classic.',
    run: () => out([...text('Okay.', 'green'), blank, [t("(\"What? Make it yourself.\" - without sudo, anyway.)", 'muted')]], { egg: 'sandwich' }),
  },
  {
    name: 'sl',
    category: 'hidden',
    description: 'A typo, rewarded.',
    run: () =>
      out([[t('You meant ls, did you not?', 'muted')]], {
        then: [step(500, [[t('      ====        ________                ___________', 'muted')], [t('  _D _|  |_______/        \\__I_I_____===__|_________|', 'muted')], [t('   |(_)---  |   H\\________/ |   |        =|___ ___|', 'muted')], blank, [t('Choo choo. Typos build character.', 'yellow')]])],
        egg: 'train',
      }),
  },
];

/** Egg ids that exist (the Konami code is triggered from the keyboard, not a command). */
export const EGG_IDS = ['hello', 'xyzzy', 'answer', 'editor', 'rmrf', 'sandwich', 'train', 'konami'] as const;

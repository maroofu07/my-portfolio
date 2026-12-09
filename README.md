# MAROOF.DEV — interactive IDE-style portfolio

A VS Code-inspired developer workspace built with Next.js 15 (App Router), TypeScript, Tailwind CSS and Framer Motion.
Visitors explore files in an explorer, open tabs, run a **simulated** terminal, browse projects and labs, use a Ctrl+K command palette, download the resume and send a message.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint && npm run typecheck && npm run build
```

## Where to edit content

Everything visitors see lives in `src/data/`:

| File | Purpose |
| --- | --- |
| `site.ts` | Name, links (GitHub, LinkedIn, email, resume), contact endpoint, SEO strings. Set a link to `null` to hide it. |
| `projects.ts` | Projects. Set `status: 'completed' \| 'in-progress'` to show a badge, add `links.repo` / `links.demo` / `screenshots`. |
| `skills.ts` | Skill groups and honest level badges (no percentages). |
| `education.ts` | Education. Degree and year are intentionally `null` until verified; fill them in to display them. |
| `roadmap.ts` | Learning roadmap (Java Backend → Linux → Docker → CI/CD → AWS → Kubernetes) with honest status labels. |
| `linux.ts` | Linux topics and the simulated command playground. |
| `labs.ts` | Linux, Docker, AWS and CI/CD lab content (simulated / illustrative). |
| `files.ts` | Explorer tree and file → view mapping. |
| `commands.ts` | Commands listed by `help`. Behaviour is in `src/components/Terminal/commandParser.ts`. |

### Markdown notes and the terminal portrait

- Long-form notes (about, experience, Linux and DevOps notes, `bash-scripting.sh`) live in `src/content/`. `npm run content` (run automatically before `dev`/`build`) bundles them into `src/data/content.generated.ts`.
- The terminal portrait is a colour pixel thumbnail (112x130) generated locally from your photograph and drawn in three styles in the browser: colour half-block (default), pixel terminal and colour ASCII. Keep the photo at `assets/portrait/portrait-source.png` (the folder is git-ignored, so it can never be committed) and run `npm run portrait` (needs Python with Pillow, numpy, opencv). Only the generated thumbnail data in `src/data/portrait*.generated.ts` ships; the photograph itself is never served. If the data fails to load or canvas is unavailable, the UI shows a small placeholder.

## Terminal safety

The terminal is a pure simulation: `commandParser.ts` maps a fixed set of command names to static data. No shell, file system, network or environment access is involved.

## Contact form

Reuses the existing formsubmit.co integration (AJAX endpoint for the configured email). Override with `NEXT_PUBLIC_CONTACT_ENDPOINT` (see `.env.example`). No secrets are stored in the repo.

## Resume

Place the PDF at `public/resume.pdf`. If it is missing, the UI shows an "unavailable" state instead of a broken link.

## Shortcuts

`Ctrl/Cmd + K` command palette · `Ctrl + \`` toggle terminal panel · terminal: `↑/↓` history, `Tab` complete, `Ctrl+L` clear.

## Terminal playground

The terminal is a simulation: every command is static text from a central registry
(`src/components/Terminal/registry.ts`, `funCommands.ts`), matched by `commandParser.ts`. Nothing is
executed, no network requests are made, and it never touches the visitor's machine.

- Categories: Portfolio, Linux Basics, Developer Tools, Fun & Easter Eggs, plus hidden commands (not listed in `help` or the guide).
- Simulated file system (`fs.ts`) built from the portfolio file list: `cd`, `ls`, `ls -la`, `tree`, `cat`, `pwd`.
- Command Guide (`Commands` button, `guide`, or `Ctrl+/`): search, categories, one-click **Try it**.
- History (↑/↓), Tab completion (commands, subcommands, paths), restart button (`reboot` too), reduced-motion aware.
- Hidden Easter eggs are tracked per browser session (`sessionStorage`); no personal data is stored.
- Phones: an opt-in terminal section at the bottom of the mobile page (loaded on demand).

## Interactive portrait (DitherVeil-style)

The interactive profile portrait (mobile hero, `profile.txt`) is a Floyd–Steinberg dithered pixel portrait that reveals colour
under the pointer (`src/components/Features/DitherVeil.tsx`, WebGL via `ogl`). Touch screens: tap once to reveal, tap again to
return; a "Show colour" button works everywhere. Both layers are built at runtime from the small generated portrait buffer, so no
photograph or new image file is served. If WebGL is unavailable it falls back to a 2D version; reduced motion disables pointer animation.
It is separate from the terminal portrait, which keeps its Half-block / Pixel / ASCII style selector (terminal, `portrait` command, boot screen, and the "styles" card on mobile).

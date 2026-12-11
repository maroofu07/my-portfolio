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
- The terminal portrait is a colour pixel thumbnail (112x130) generated locally from your photograph and turned into particles in the browser. Keep the photo at `assets/portrait/portrait-source.png` (the folder is git-ignored, so it can never be committed) and run `npm run portrait` (needs Python with Pillow, numpy, opencv). Only the generated thumbnail data in `src/data/portrait*.generated.ts` ships; the photograph itself is never served. If the data fails to load or canvas is unavailable, the UI shows a small placeholder.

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

## Entry splash and particle portrait

**Splash.** First visit: a ~4 s typed boot sequence (`INITIALIZING MAROOF.DEV...` → workspace loading with a progress bar → three status lines) that fades into the IDE. Returning visits get a ~1 s "workspace restored" line; `prefers-reduced-motion` skips it. Click, Esc, Enter, Space or the Skip button dismiss it. The overlay is server-rendered (no flash of the page), hidden without JavaScript, and fades out by itself after 9 s if scripts never start. It never replays on in-app navigation (`src/lib/splash.ts` holds the state; the terminal and portrait wait for it). Seen flag: `localStorage["maroofdev:splash-seen"]`.

**Portrait.** There is one portrait everywhere (terminal boot and `portrait` command, `profile.txt`, mobile hero): about 10 000 independently animated particles on a Canvas 2D (`src/lib/particleEngine.ts`, `src/components/Features/PortraitView.tsx`, no dependencies). Positions and colours come from the small generated buffer in `src/data/portrait.pixels.generated.ts`; no photograph is loaded. Particles start scattered, spring to their places, then keep a gentle drift. The pointer pushes nearby particles aside with a soft light that follows it, and they ease back; a click or tap adds a ripple. Rendering pauses off-screen and when the tab is hidden, idles at ~30 fps, uses a lighter particle budget on touch/small screens, shows a static portrait under reduced motion, and falls back to a placeholder if canvas is unavailable.

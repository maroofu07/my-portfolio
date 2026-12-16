# MAROOF.DEV — interactive IDE-style portfolio

A VS Code-inspired developer workspace built with Next.js 15 (App Router), TypeScript, Tailwind CSS and Framer Motion.
Visitors explore files in an explorer, open tabs, run a **simulated** terminal, browse projects and labs, use a Ctrl+K command palette, download the resume (or preview it), switch between dark and light themes, and reach out by email or WhatsApp.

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
- The portrait is a stylised 224x260 picture generated locally from your photograph (with separate eye layers so the eyes can follow the cursor). Keep the photo at `assets/portrait/portrait-source.png` (the folder is git-ignored, so it can never be committed) and run `npm run portrait` (needs Python with Pillow, numpy, opencv). Only the generated thumbnail data in `src/data/portrait*.generated.ts` ships; the photograph itself is never served. If the data fails to load or canvas is unavailable, the UI shows a small placeholder.

## Terminal safety

The terminal is a pure simulation: `commandParser.ts` maps a fixed set of command names to static data. No shell, file system, network or environment access is involved.

## Contact, resume and theme

- **Contact** has no form and no backend. "Email Me" is a `mailto:` link (address from `src/data/site.ts`) with the subject and message pre-filled; "WhatsApp" is the official `https://wa.me/<number>?text=...` link. The message texts and link builders live in `src/lib/contact.ts`.
- **WhatsApp number:** set `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits with country code, see `.env.example`) in `.env.local` / your hosting env. Until then the button is hidden in production and shown as a dashed placeholder in development.
- **Resume:** `public/resume.pdf` (path in `site.resume`). "Download Resume" downloads it as `Maroof-Uddin-Resume.pdf`; "Preview" opens the PDF tab (desktop) or the PDF in a new tab (mobile).
- **Theme:** dark by default, light on request. The choice is stored in `localStorage["maroofdev:theme"]` and applied by a tiny inline script before first paint (no flash). All colours are CSS variables defined in `src/app/globals.css`; the boot splash and the portrait frame stay dark in both themes by design.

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

## Entry splash and living portrait

**Splash.** First visit: a ~4 s typed boot sequence (`INITIALIZING MAROOF.DEV...` → workspace loading with a progress bar → three status lines) that fades into the IDE. Returning visits get a ~1 s "workspace restored" line; `prefers-reduced-motion` skips it. Click, Esc, Enter, Space or the Skip button dismiss it. The overlay is server-rendered (no flash of the page), hidden without JavaScript, and fades out by itself after 9 s if scripts never start. It never replays on in-app navigation (`src/lib/splash.ts` holds the state; the terminal and portrait wait for it). Seen flag: `localStorage["maroofdev:splash-seen"]`.

**Portrait.** There is one portrait everywhere (terminal boot and `portrait` command, `profile.txt`, mobile hero): a stylised 224x260 picture whose **eyes follow the cursor** (irises and catch-lights move independently inside the eyelids while the rest of the face stays fixed), **blink now and then** (every 3-6 s, sometimes twice) and **ease back to rest** when the pointer leaves the page. Touch drags aim the gaze too and release after a moment. Rendering is Canvas 2D (`src/lib/eyeEngine.ts`, `src/components/Features/PortraitView.tsx`), with no dependencies. It is idle when nothing moves, pauses off-screen and in hidden tabs, is static under `prefers-reduced-motion`, and shows a placeholder if canvas is unavailable. Nothing is fetched or decoded until the entry splash has finished.

The art is generated from your local photo by `npm run portrait` (see `scripts/make-portrait.py`): the face **without irises** (`portrait.pixels.generated.ts`) plus eye geometry and iris / catch-light sprites (`portrait.eyes.generated.ts`). The photograph itself is never shipped.

## Linux Lab

`linux/linux-lab` (desktop explorer, Learning panel and command palette) and the "Linux Lab" section on mobile open a browser-side Linux practice environment.

- Simulation only: `src/lib/linuxlab/` is pure TypeScript over an in-memory virtual filesystem. There is no backend, no shell and no real command execution.
- About 30 commands (files, permissions, processes, disk and memory, network, services and logs, `echo`/`grep`, `sudo`, `explain`, `help`), pipes into `grep`, `>`/`>>`, wildcards, history (arrow keys), Ctrl+L, Learning mode, six optional challenges and a Reset button.
- Unit tests for the engine need only Node (the code has no DOM or Node dependencies). Add new commands in `engine.ts`, document them in `explain.ts`.
- Planned labs and extension points: `docs/ROADMAP.md`.

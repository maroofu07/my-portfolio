# Roadmap and extension points (planned, not built)

Nothing in this file is shipped or shown on the site. It records how future labs can be added without rewriting the portfolio.

## How a new lab plugs in today

1. **Engine** in `src/lib/<lab>/`: pure TypeScript with no DOM, network or Node APIs, so it can be unit-tested with plain `node` (see how `src/lib/linuxlab/` is structured: `vfs.ts`/`state.ts` for data, `engine.ts` for behaviour, `explain.ts` for teaching text, `challenges.ts` for goals).
2. **Component** in `src/components/Lab/<Lab>.tsx`. Use `embedded` so the same component renders in the desktop editor and in a mobile `Section`.
3. **File entry** in `src/data/files.ts` (a new `FileKind`, one `case` in `src/components/IDE/Editor.tsx`). Explorer, Learning panel, search and command palette pick it up automatically.
4. **Mobile**: add a `Section` (see `Mobile/LinuxLabSection.tsx`) and an entry in `Mobile/sections.ts`.
5. **Skills / projects** data in `src/data/skills.ts` and `src/data/projects.ts`; only add what is true.

Rule for every lab: simulation only, deterministic, no backend, no real command execution, with an explicit "simulated" label.

## Planned labs

| Lab | Content | Notes for the build |
| --- | --- | --- |
| Docker Lab | Dockerfile viewer, Compose examples, container lifecycle, volumes and networking, safe simulated container interactions | Reuse `data/labs.ts` examples; a small state machine for container lifecycle, same pattern as `systemctl` in the Linux Lab |
| CI/CD Pipeline Viewer | push, build, tests, image build, deploy stages; workflow YAML viewer; real GitHub Actions config where it exists | Show only workflows that exist in a repository; never display fake pass/fail badges |
| AWS Infrastructure Lab | EC2, IAM, VPC, S3, CloudWatch, architecture diagrams, lab documentation | Only document work that was actually done; clearly label study notes |
| Engineering Journal | Linux tutorials, Docker explanations, CI/CD notes, troubleshooting case studies | Markdown in `src/content/`, rendered by the existing `MarkdownView` |
| Troubleshooting Lab | High CPU, disk full, service failure, application logs, network connectivity | Case studies with Problem, Symptoms, Investigation, Commands used, Root cause, Resolution. Can reuse the Linux Lab engine with a scenario-specific initial state (`initialState()` is a plain factory) |

## Foundations already in place

- `initialState()` is a factory, so scenarios (e.g. a "disk full" machine) are just different starting states.
- Command docs (`explain.ts`) and challenges (`challenges.ts`) are data, so new scenarios can bring their own.
- Theme tokens, `FileBanner`, `Section` and `Badge` components are shared, so labs inherit the dark/light themes.

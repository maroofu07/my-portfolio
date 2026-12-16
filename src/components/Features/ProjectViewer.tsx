import { VscArrowDown, VscGithubAlt, VscLinkExternal, VscLock } from 'react-icons/vsc';
import { getProject, type ProjectStatus } from '@/data/projects';
import { ExampleNotice, Pill } from '../IDE/Badge';

const STATUS: Record<ProjectStatus, { text: string; cls: string }> = {
  completed: { text: 'COMPLETED', cls: 'border-syn-green/60 bg-syn-green/10 text-syn-green' },
  'in-progress': { text: 'IN PROGRESS', cls: 'border-syn-yellow/60 bg-syn-yellow/10 text-syn-yellow' },
};

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 mt-8 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">{children}</h2>;
}

export function ProjectViewer({ projectId }: { projectId: string }) {
  const p = getProject(projectId);
  if (!p) return null;
  const hasLinks = p.links.repo || p.links.demo || p.links.repoNote;
  return (
    <article className="mx-auto w-full max-w-3xl px-6 py-6 md:px-10">
      <p className="mb-1 font-mono text-xs text-muted">{p.category}</p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-syn-keyword">{p.name}</h1>
        {p.status && <span className={`rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${STATUS[p.status].cls}`}>{STATUS[p.status].text}</span>}
      </div>

      <H2>Overview</H2>
      <p className="leading-7">{p.overview}</p>

      <H2>Problem statement</H2>
      <p className="leading-7 text-fg">{p.problem}</p>

      <H2>Technology stack</H2>
      <ul className="flex flex-wrap gap-2">{p.stack.map((s) => <li key={s}><Pill>{s}</Pill></li>)}</ul>

      <H2>{p.featuresLabel ?? 'Features'}</H2>
      <ul className="list-disc space-y-1.5 pl-6 marker:text-muted">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>

      {p.architecture && (
        <>
          <H2>Architecture</H2>
          {!p.architectureActual && <ExampleNotice>Illustrative layered architecture based on the listed stack, not a diagram of the exact codebase.</ExampleNotice>}
          <ol className="flex flex-col items-start gap-1" aria-label="Architecture layers">
            {p.architecture.map((layer, i) => (
              <li key={layer} className="flex flex-col items-start gap-1">
                <span className="rounded-sm border border-line bg-sidebar px-3 py-1.5 font-mono text-[13px] text-syn-cyan">{layer}</span>
                {i < p.architecture!.length - 1 && <VscArrowDown className="ml-4 text-muted" aria-hidden />}
              </li>
            ))}
          </ol>
        </>
      )}

      {p.responsibilities?.length ? (
        <>
          <H2>My responsibilities</H2>
          <ul className="list-disc space-y-1.5 pl-6 marker:text-muted">{p.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
        </>
      ) : null}

      {p.decisions?.length ? (
        <>
          <H2>Technical decisions</H2>
          <ul className="list-disc space-y-1.5 pl-6 marker:text-muted">{p.decisions.map((d) => <li key={d}>{d}</li>)}</ul>
        </>
      ) : null}

      <H2>Links</H2>
      {hasLinks ? (
        <ul className="space-y-2 text-sm">
          {p.links.repo && (
            <li>
              <a href={p.links.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-syn-keyword hover:underline">
                <VscGithubAlt aria-hidden /> GitHub repository <VscLinkExternal size={12} aria-hidden />
              </a>
            </li>
          )}
          {p.links.demo && (
            <li>
              <a href={p.links.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-syn-keyword hover:underline">
                <VscLinkExternal aria-hidden /> Demo / write-up
              </a>
            </li>
          )}
          {p.links.repoNote && (
            <li className="inline-flex items-center gap-2 text-fg2"><VscLock aria-hidden /> {p.links.repoNote}</li>
          )}
        </ul>
      ) : (
        <p className="text-sm text-muted">No public repository or live demo is linked for this project.</p>
      )}

      {p.screenshots?.length ? (
        <>
          <H2>Screenshots</H2>
          <div className="grid gap-3 sm:grid-cols-2">
            {p.screenshots.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt={`${p.name} screenshot`} loading="lazy" className="rounded-sm border border-line" />
            ))}
          </div>
        </>
      ) : null}
    </article>
  );
}

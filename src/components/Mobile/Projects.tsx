import { VscChevronDown, VscGithub } from 'react-icons/vsc';
import { projects } from '@/data/projects';
import { cn } from '@/lib/utils';
import { Reveal } from './Reveal';
import { Section } from './Section';

const STATUS = { completed: 'Completed', 'in-progress': 'In progress' } as const;

export function Projects() {
  return (
    <Section id="projects" kicker="projects" title="Projects" intro="Things I have built or am building. Open a card for the problem and features." className="border-t border-ink-line bg-ink-900">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p.id} delay={(i % 2) * 70}>
            <article className="group flex h-full flex-col rounded-2xl border border-ink-line bg-ink-800 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-line2 hover:bg-ink-700 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
              <div className="flex items-start justify-between gap-3">
                <p className="font-mono text-[11px] uppercase tracking-wide text-dim">{p.category}</p>
                {p.status && (
                  <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide', p.status === 'in-progress' ? 'border-syn-orange/50 bg-syn-orange/10 text-syn-orange' : 'border-syn-cyan/50 bg-syn-cyan/10 text-syn-cyan')}>
                    {STATUS[p.status]}
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-[17px] font-semibold leading-snug text-snow">{p.name}</h3>
              <p className="mt-1.5 text-[14px] leading-6 text-mist">{p.overview}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Tech stack">
                {p.stack.map((t) => (
                  <li key={t} className="rounded-md border border-ink-line2 px-2 py-0.5 font-mono text-[11.5px] text-syn-blue">{t}</li>
                ))}
              </ul>

              <details className="mt-3 border-t border-ink-line pt-1">
                <summary className="flex min-h-11 cursor-pointer items-center justify-between text-[13px] font-medium text-mist transition-colors hover:text-snow">
                  Details <VscChevronDown className="chev" aria-hidden />
                </summary>
                <div className="pb-1 text-[14px] leading-6 text-mist">
                  <p>{p.problem}</p>
                  <p className="mt-3 text-[13px] font-semibold text-snow">{p.featuresLabel ?? 'Key features'}</p>
                  <ul className="mt-1 space-y-1">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2.5"><span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-dim" aria-hidden />{f}</li>
                    ))}
                  </ul>
                  {p.decisions?.length ? (
                    <>
                      <p className="mt-3 text-[13px] font-semibold text-snow">Technical decisions</p>
                      <ul className="mt-1 space-y-1">
                        {p.decisions.map((d) => (
                          <li key={d} className="flex gap-2.5"><span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-dim" aria-hidden />{d}</li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </div>
              </details>

              <div className="mt-auto pt-3">
                {p.links.repo ? (
                  <a href={p.links.repo} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-ink-line2 px-4 text-[14px] font-medium text-snow transition-colors hover:border-mist/50 hover:bg-wash/5 active:bg-wash/10">
                    <VscGithub aria-hidden /> Source code
                  </a>
                ) : p.links.repoNote ? (
                  <p className="text-[13px] italic text-dim">{p.links.repoNote}</p>
                ) : null}
                {p.links.demo && (
                  <a href={p.links.demo} target="_blank" rel="noopener noreferrer" className="ml-2 inline-flex min-h-11 items-center rounded-lg border border-ink-line2 px-4 text-[14px] font-medium text-snow hover:bg-wash/5">
                    Live demo
                  </a>
                )}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

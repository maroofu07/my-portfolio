import { aboutParagraphs } from '@/data/mobile';
import { roadmap } from '@/data/roadmap';
import { BADGE, LEVEL_LABEL } from '@/data/skills';
import { cn } from '@/lib/utils';
import { Reveal } from './Reveal';
import { Section } from './Section';

export function About() {
  return (
    <Section id="about" kicker="about" title="About me">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-12">
        <Reveal className="space-y-4 text-[15px] leading-7 text-mist">
          {aboutParagraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Reveal>
        <Reveal delay={80}>
          <h3 className="text-sm font-semibold text-snow">Learning path</h3>
          <p className="mt-1 text-[13px] leading-6 text-dim">Java Backend → Linux → Docker → CI/CD → AWS → Kubernetes. Labels show where I honestly am with each.</p>
          <ol className="mt-4 space-y-2.5">
            {roadmap.map((s) => (
              <li key={s.name} className="flex items-start gap-3 rounded-xl border border-ink-line bg-ink-800 px-3.5 py-3">
                <span className={cn('mt-0.5 shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide', BADGE[s.level].className)}>{LEVEL_LABEL[s.level]}</span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-x-2 text-[15px] font-medium text-snow">
                    {s.name}
                    {s.current && <span className="rounded bg-syn-cyan/10 px-1.5 py-0.5 font-mono text-[10px] font-normal text-syn-cyan">practicing now</span>}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-dim">{s.note}</span>
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </Section>
  );
}

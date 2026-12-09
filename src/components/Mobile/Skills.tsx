import { skillOverview } from '@/data/mobile';
import { BADGE, LEVEL_LABEL, type SkillLevel } from '@/data/skills';
import { cn } from '@/lib/utils';
import { Reveal } from './Reveal';
import { Section } from './Section';

const LEVELS: SkillLevel[] = ['hands-on', 'intermediate', 'learning', 'exploring'];

export function Skills() {
  return (
    <Section id="skills" kicker="skills" title="Technical skills" intro="Grouped by area. Each label is an honest self-assessment, so what I use hands-on is clearly separate from what I am still learning.">
      <Reveal>
        <ul className="mb-6 flex flex-wrap gap-2" aria-label="Level legend">
          {LEVELS.map((l) => (
            <li key={l} className={cn('rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide', BADGE[l].className)}>{LEVEL_LABEL[l]}</li>
          ))}
        </ul>
      </Reveal>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {skillOverview.map((g, i) => (
          <Reveal key={g.title} delay={i * 60}>
            <div className="h-full rounded-2xl border border-ink-line bg-ink-800 p-4">
              <h3 className="text-[15px] font-semibold text-snow">{g.title}</h3>
              <p className="mt-0.5 text-[13px] text-dim">{g.note}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {g.items.map((s) => (
                  <li key={s.name} className={cn('inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[14px] text-snow', BADGE[s.level].className.split(' ').filter((c) => c.startsWith('border-') || c.startsWith('bg-')).join(' '))}>
                    {s.name}
                    <span className={cn('text-[9.5px] font-semibold uppercase tracking-wide', BADGE[s.level].className.split(' ').find((c) => c.startsWith('text-')))}>{LEVEL_LABEL[s.level]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

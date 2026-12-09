import { education, educationLines } from '@/data/education';
import { experience } from '@/data/mobile';
import { Reveal } from './Reveal';
import { Section } from './Section';

export function Experience() {
  const lines = educationLines();
  return (
    <Section id="experience" kicker="experience & education" title="Experience & education" className="border-t border-ink-line bg-ink-900">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
        <Reveal>
          <h3 className="text-sm font-semibold text-snow">Experience</h3>
          <div className="relative mt-4 border-l border-ink-line2 pl-5">
            <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-syn-cyan bg-ink-900" aria-hidden />
            <p className="text-[17px] font-semibold text-snow">{experience.role}</p>
            <p className="text-[15px] text-syn-cyan">{experience.company}</p>
            <p className="mt-0.5 font-mono text-xs text-dim">{experience.team}</p>
            <ul className="mt-3 space-y-2 text-[14px] leading-6 text-mist">
              {experience.points.map((p) => (
                <li key={p} className="flex gap-2.5"><span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-dim" aria-hidden />{p}</li>
              ))}
            </ul>
            <p className="mt-3 text-[13px] leading-5 text-dim">{experience.note}</p>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <h3 className="text-sm font-semibold text-snow">Education</h3>
          <div className="relative mt-4 border-l border-ink-line2 pl-5">
            <span className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-syn-blue bg-ink-900" aria-hidden />
            {education.degree && <p className="text-[17px] font-semibold text-snow">{education.degree}</p>}
            <p className={education.degree ? 'text-[15px] text-syn-blue' : 'text-[17px] font-semibold text-snow'}>{education.university}</p>
            {education.year && <p className="mt-0.5 font-mono text-xs text-dim">Completed {education.year}</p>}
            {lines.length === 0 && null}
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

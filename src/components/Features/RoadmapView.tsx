import { roadmap } from '@/data/roadmap';
import { LevelBadge } from '../IDE/Badge';

export function RoadmapView() {
  return (
    <section aria-label="Learning roadmap" className="mt-10">
      <h2 className="mb-1 mt-0 text-xl font-semibold text-syn-keyword">Learning roadmap</h2>
      <p className="mb-4 text-sm text-fg2">Java Backend → Linux → Docker → CI/CD → AWS → Kubernetes. Labels show where I honestly am with each.</p>
      <ol className="grid gap-2 sm:grid-cols-2">
        {roadmap.map((s, i) => (
          <li key={s.name} className="rounded-sm border border-line bg-sidebar p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-sm text-syn-cyan">{i + 1}. {s.name}</span>
              <span className="flex items-center gap-2">
                {s.current && <span className="font-mono text-[10px] uppercase tracking-wider text-syn-green">● practicing now</span>}
                <LevelBadge level={s.level} />
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-6 text-fg2">{s.note}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

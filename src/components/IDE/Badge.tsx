import { BADGE, type SkillLevel } from '@/data/skills';
import { cn } from '@/lib/utils';

export function LevelBadge({ level }: { level: SkillLevel }) {
  const b = BADGE[level];
  return (
    <span className={cn('rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider', b.className)}>
      {b.text}
    </span>
  );
}

export function Pill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn('rounded-sm border border-line bg-white/5 px-2 py-0.5 font-mono text-xs text-syn-cyan', className)}>
      {children}
    </span>
  );
}

/** Marks illustrative / simulated content so it is never mistaken for real source code. */
export function ExampleNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="my-3 flex items-start gap-2 rounded-sm border border-syn-yellow/40 bg-syn-yellow/10 px-3 py-2 text-xs text-syn-yellow">
      <span className="font-mono font-semibold uppercase tracking-wide">Example</span>
      <span className="text-fg2">{children}</span>
    </p>
  );
}

/** Banner shown above learning notes so they are never read as shipped work. */
export function FileBanner({ kind }: { kind: 'learning' | 'example' }) {
  return kind === 'learning' ? (
    <p className="mb-4 flex items-start gap-2 rounded-sm border border-syn-orange/40 bg-syn-orange/10 px-3 py-2 text-xs">
      <span className="font-mono font-semibold uppercase tracking-wide text-syn-orange">Learning notes</span>
      <span className="text-fg2">Written while studying. Not production or professional experience.</span>
    </p>
  ) : (
    <p className="mb-4 flex items-start gap-2 rounded-sm border border-syn-yellow/40 bg-syn-yellow/10 px-3 py-2 text-xs">
      <span className="font-mono font-semibold uppercase tracking-wide text-syn-yellow">Example</span>
      <span className="text-fg2">Illustrative content for learning, not taken from a deployed system.</span>
    </p>
  );
}

import { skillGroupJson, skillGroups } from '@/data/skills';
import { CodeView } from '../IDE/CodeView';
import { LevelBadge } from '../IDE/Badge';

export function SkillViewer({ groupId }: { groupId: string }) {
  const group = skillGroups.find((g) => g.id === groupId);
  if (!group) return null;
  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-6 md:px-10">
      <h1 className="mb-1 text-2xl font-semibold text-syn-keyword">{group.title}</h1>
      <p className="mb-5 text-sm text-fg2">Self-assessed levels. Items marked LEARNING are topics I am actively studying, not professional experience.</p>
      <ul className="mb-6 grid gap-2 sm:grid-cols-2">
        {group.skills.map((s) => (
          <li key={s.name} className="flex items-center justify-between gap-3 rounded-sm border border-line bg-sidebar px-3 py-2">
            <span className="text-sm">{s.name}</span>
            <LevelBadge level={s.level} />
          </li>
        ))}
      </ul>
      <div className="mb-2 text-xs uppercase tracking-wide text-muted">{group.id}.json</div>
      <div className="rounded-sm border border-line bg-[#1A1A1A] py-3">
        <CodeView code={skillGroupJson(group)} lang="json" label={`${group.id}.json`} />
      </div>
    </div>
  );
}

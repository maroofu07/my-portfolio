'use client';

import { useState } from 'react';
import { countByLevel, getSkillGroup, skillGroupJson, LEVEL_LABEL, type SkillLevel } from '@/data/skills';
import { cn } from '@/lib/utils';
import { CodeView } from '../IDE/CodeView';
import { LevelBadge } from '../IDE/Badge';

const ORDER: SkillLevel[] = ['hands-on', 'intermediate', 'learning', 'exploring'];

export function SkillViewer({ groupId }: { groupId: string }) {
  const group = getSkillGroup(groupId);
  const [mode, setMode] = useState<'explorer' | 'json'>('explorer');
  if (!group) return null;
  const counts = countByLevel(group);

  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6 md:px-10">
      <h1 className="mb-1 text-2xl font-semibold text-syn-keyword">{group.title}</h1>
      <p className="mb-3 text-sm leading-6 text-fg2">{group.summary}</p>
      <p className="mb-5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-muted">
        {ORDER.filter((l) => counts[l]).map((l) => <span key={l}>{LEVEL_LABEL[l]}: {counts[l]}</span>)}
      </p>

      <div role="group" aria-label="View mode" className="mb-5 inline-flex overflow-hidden rounded-sm border border-line text-xs">
        {([['explorer', 'Skills'], ['json', 'JSON']] as const).map(([m, label]) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={cn('px-3 py-1 transition-colors', mode === m ? 'bg-selected text-white' : 'text-fg2 hover:bg-hover')}>
            {label}
          </button>
        ))}
      </div>

      {mode === 'explorer' ? (
        <>
          <div className="space-y-5">
            {group.categories.map((c) => (
              <section key={c.title} aria-label={c.title}>
                <h2 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">{c.title}</h2>
                <ul className="grid gap-1.5 sm:grid-cols-2">
                  {c.items.map((i) => (
                    <li key={i.name} className="flex items-center justify-between gap-3 rounded-sm border border-line bg-sidebar px-3 py-2">
                      <span className="min-w-0 text-sm leading-5">{i.name}</span>
                      <LevelBadge level={i.level} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <section className="mt-8" aria-label="Practical examples">
            <h2 className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Practical examples</h2>
            <ul className="list-disc space-y-1.5 pl-6 text-sm leading-6 marker:text-muted">
              {group.examples.map((e) => <li key={e}>{e}</li>)}
            </ul>
          </section>
        </>
      ) : (
        <div className="rounded-sm border border-line bg-[#1A1A1A] py-3">
          <CodeView code={skillGroupJson(group)} lang="json" label={`${group.id}.json`} />
        </div>
      )}
    </div>
  );
}

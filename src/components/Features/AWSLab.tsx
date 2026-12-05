import { awsServices, awsStack } from '@/data/labs';
import { ExampleNotice } from '../IDE/Badge';
import { LevelBadge } from '../IDE/Badge';

export function AWSLab() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6 md:px-10">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-syn-keyword">AWS Lab</h1>
        <LevelBadge level="learning" />
      </div>
      <ExampleNotice>A learning-oriented architecture. AWS is a topic I am studying, not an environment I operate professionally.</ExampleNotice>

      <h2 className="mb-3 mt-6 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Request path</h2>
      <ol className="flex flex-col items-start" aria-label="Request path from Internet to database">
        {awsStack.map((s, i) => (
          <li key={s.label} className="flex flex-col items-start">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="rounded-sm border border-line bg-sidebar px-3 py-1.5 font-mono text-[13px] text-syn-cyan">{s.label}</span>
              <span className="text-xs text-fg2">{s.note}</span>
            </div>
            {i < awsStack.length - 1 && <span aria-hidden className="ml-6 font-mono text-muted">│<br />▼</span>}
          </li>
        ))}
      </ol>

      <h2 className="mb-3 mt-8 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Service roles</h2>
      <dl className="grid gap-2 sm:grid-cols-2">
        {awsServices.map((s) => (
          <div key={s.name} className="rounded-sm border border-line bg-sidebar p-3">
            <dt className="flex items-center justify-between font-mono text-sm text-syn-yellow">
              {s.name}
              {s.name !== 'Security Groups' && <LevelBadge level="learning" />}
            </dt>
            <dd className="mt-1 text-sm leading-6 text-fg2">{s.role}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

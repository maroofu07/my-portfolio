import { cicdStages, workflowExample } from '@/data/labs';
import { CodeView } from '../IDE/CodeView';
import { ExampleNotice, LevelBadge } from '../IDE/Badge';

export function CICDLab() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6 md:px-10">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-syn-keyword">CI/CD Pipeline Lab</h1>
        <LevelBadge level="learning" />
      </div>
      <ExampleNotice>Demonstration only. This workflow is not connected to a live repository or deployment.</ExampleNotice>

      <h2 className="mb-3 mt-6 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Pipeline</h2>
      <ol className="flex flex-col items-start" aria-label="CI/CD pipeline stages">
        {cicdStages.map((s, i) => (
          <li key={s} className="flex flex-col items-start">
            <span className="rounded-sm border border-line bg-sidebar px-3 py-1.5 font-mono text-[13px] text-syn-cyan">{s}</span>
            {i < cicdStages.length - 1 && <span aria-hidden className="ml-6 font-mono text-muted">↓</span>}
          </li>
        ))}
      </ol>

      <h2 className="mb-2 mt-8 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Sample GitHub Actions workflow</h2>
      <div className="rounded-sm border border-line bg-[#1A1A1A] py-3"><CodeView code={workflowExample} lang="yaml" label="Sample GitHub Actions workflow" /></div>
    </div>
  );
}

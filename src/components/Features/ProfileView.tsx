'use client';

import { site } from '@/data/site';
import { PortraitView } from './PortraitView';

const rows: [string, string][] = [
  ['name', site.name],
  ['location', site.location],
  ['role', site.headline],
  ['main stack', 'Java, Spring Boot, MySQL'],
  ['practicing', 'Linux'],
  ['learning', 'Docker, CI/CD, AWS, Kubernetes'],
];

export function ProfileView() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6 md:px-10">
      <p className="mb-4 font-mono text-xs text-muted">
        <span className="text-syn-green">maroof@portfolio</span>:<span className="text-syn-blue">~</span>$ cat profile.txt
      </p>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="w-full max-w-[460px] shrink-0">
          <div className="rounded-sm border border-line bg-term p-4"><PortraitView /></div>
        </div>
        <dl className="min-w-0 space-y-1.5 font-mono text-[13px]">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-wrap gap-x-3">
              <dt className="w-28 shrink-0 text-syn-blue">{k}</dt>
              <dd className="min-w-0 text-fg">{v}</dd>
            </div>
          ))}
          <p className="pt-4 text-xs text-muted"># Each particle is one pixel of a small portrait generated locally (scripts/make-portrait.py); the photograph itself is never served. Move your cursor over it: the particles part, the eyes follow.</p>
        </dl>
      </div>
    </div>
  );
}

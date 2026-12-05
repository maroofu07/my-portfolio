'use client';

import { useState } from 'react';
import { linuxCommands } from '@/data/labs';
import { cn } from '@/lib/utils';
import { ExampleNotice } from '../IDE/Badge';

export function LinuxLab() {
  const [idx, setIdx] = useState(0);
  const c = linuxCommands[idx];
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6 md:px-10">
      <h1 className="text-2xl font-semibold text-syn-keyword">Linux Lab</h1>
      <ExampleNotice>Simulated output. Nothing runs on your computer or on a server; these are static examples.</ExampleNotice>
      <div className="mt-4 grid gap-4 md:grid-cols-[200px_1fr]">
        <div role="tablist" aria-label="Linux commands" aria-orientation="vertical" className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {linuxCommands.map((x, i) => (
            <button
              key={x.cmd}
              type="button"
              role="tab"
              aria-selected={i === idx}
              onClick={() => setIdx(i)}
              className={cn('shrink-0 rounded-sm border px-3 py-1.5 text-left font-mono text-[13px] transition-colors', i === idx ? 'border-status bg-selected text-white' : 'border-line text-fg2 hover:bg-hover')}
            >
              <span className="text-syn-green">$</span> {x.cmd}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="min-w-0 space-y-4">
          <section>
            <h2 className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">What it does</h2>
            <p className="leading-7">{c.does}</p>
          </section>
          <section>
            <h2 className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Example output (simulated)</h2>
            <pre className="overflow-x-auto rounded-sm bg-term p-3 font-mono text-[13px] leading-6" tabIndex={0}>
              <span className="text-syn-green">maroof@dev-box</span>:<span className="text-syn-blue">~</span>$ {c.cmd}{'\n'}
              {c.output}
            </pre>
          </section>
          <section>
            <h2 className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">When it is useful</h2>
            <p className="leading-7">{c.useful}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

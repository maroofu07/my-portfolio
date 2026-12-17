'use client';

import { useState } from 'react';
import { commandTopics, playground } from '@/data/linux';
import { cn } from '@/lib/utils';
import { FileBanner, ExampleNotice } from '../IDE/Badge';

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 mt-8 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">{children}</h2>;
}

export function LinuxCommands() {
  const [idx, setIdx] = useState(0);
  const c = playground[idx];
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-6 md:px-10">
      <FileBanner kind="learning" />
      <h1 className="text-2xl font-semibold text-syn-keyword">Linux commands</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-fg2">The commands I am learning and practicing, grouped by topic, with a safe playground below.</p>

      <H2>Command reference</H2>
      <div className="grid gap-3 md:grid-cols-2">
        {commandTopics.map((t) => (
          <section key={t.title} aria-label={t.title} className="rounded-sm border border-line bg-sidebar p-3">
            <h3 className="mb-2 text-sm font-semibold text-syn-cyan">{t.title}</h3>
            <ul className="space-y-1 text-[13px]">
              {t.commands.map((x) => (
                <li key={x.cmd} className="flex gap-3">
                  <code className="w-[7.5rem] shrink-0 font-mono text-syn-yellow">{x.cmd}</code>
                  <span className="text-fg2">{x.desc}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <H2>Command playground</H2>
      <ExampleNotice>Simulated output. Nothing runs on your computer or on a server; these are static examples.</ExampleNotice>
      <div className="mt-4 grid gap-4 md:grid-cols-[230px_1fr]">
        <div role="tablist" aria-label="Playground commands" aria-orientation="vertical" className="flex gap-1 overflow-x-auto pb-1 md:max-h-[28rem] md:flex-col md:overflow-y-auto md:overflow-x-hidden">
          {playground.map((x, i) => (
            <button
              key={x.cmd}
              type="button"
              role="tab"
              aria-selected={i === idx}
              onClick={() => setIdx(i)}
              className={cn('shrink-0 rounded-sm border px-3 py-1.5 text-left font-mono text-[13px] transition-colors', i === idx ? 'border-status bg-selected text-strong' : 'border-line text-fg2 hover:bg-hover')}
            >
              <span className="text-syn-green">$</span> {x.cmd}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="min-w-0 space-y-4">
          <section>
            <h3 className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">What it does</h3>
            <p className="leading-7">{c.does}</p>
          </section>
          <section>
            <h3 className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">Example output (simulated)</h3>
            <pre className="overflow-x-auto rounded-sm bg-term p-3 font-mono text-[13px] leading-6" tabIndex={0}>
              <span className="text-syn-green">maroof@dev-box</span>:<span className="text-syn-blue">~</span>$ {c.cmd}{'\n'}
              {c.output}
            </pre>
          </section>
          <section>
            <h3 className="mb-1 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">When it is useful</h3>
            <p className="leading-7">{c.useful}</p>
          </section>
        </div>
      </div>
    </div>
  );
}

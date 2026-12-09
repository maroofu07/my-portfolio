import { cn } from '@/lib/utils';
import { PortraitView } from '../Features/PortraitView';
import type { Entry, Line, Seg, Tone } from './types';

const TONE: Record<Tone, string> = {
  green: 'text-syn-green',
  blue: 'text-syn-blue',
  orange: 'text-syn-orange',
  yellow: 'text-syn-yellow',
  purple: 'text-syn-purple',
  cyan: 'text-syn-cyan',
  muted: 'text-muted',
  red: 'text-[#F48771]',
};

export function Prompt({ cwd = '' }: { cwd?: string }) {
  return (
    <span className="select-none whitespace-pre">
      <span className="text-syn-green">maroof@portfolio</span>
      <span className="text-fg">:</span>
      <span className="text-syn-blue">{cwd ? `~/${cwd}` : '~'}</span>
      <span className="text-fg">$ </span>
    </span>
  );
}

function SegView({ seg, onRun }: { seg: Seg; onRun: (cmd: string) => void }) {
  const cls = cn(seg.tone && TONE[seg.tone], seg.bold && 'font-semibold');
  if (seg.run) {
    return (
      <button type="button" onClick={() => onRun(seg.run!)} className={cn(cls, 'cursor-pointer text-left underline-offset-2 hover:underline')}>
        {seg.t}
      </button>
    );
  }
  if (seg.href) {
    const external = /^https?:/.test(seg.href);
    return (
      <a
        href={seg.href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : { download: true })}
        className={cn(cls, 'underline-offset-2 hover:underline')}
      >
        {seg.t}
      </a>
    );
  }
  return <span className={cls}>{seg.t}</span>;
}

function LineView({ line, onRun }: { line: Line; onRun: (cmd: string) => void }) {
  return (
    <div className="min-h-[1.5em] whitespace-pre-wrap break-words">
      {line.map((s, i) => <SegView key={i} seg={s} onRun={onRun} />)}
    </div>
  );
}

export function TerminalOutput({ entries, onRun, compact = false }: { entries: Entry[]; onRun: (cmd: string) => void; compact?: boolean }) {
  return (
    <>
      {entries.map((e) =>
        e.kind === 'input' ? (
          <div key={e.id} className="whitespace-pre-wrap break-all">
            <Prompt cwd={e.cwd} />
            <span>{e.text}</span>
          </div>
        ) : e.kind === 'achievement' ? (
          <div key={e.id} role="status" className="term-pop my-2 inline-block max-w-full rounded-md border border-syn-yellow/40 bg-syn-yellow/10 px-3 py-1.5 text-[12.5px] leading-5">
            <div className="font-semibold text-syn-yellow">★ {e.title}</div>
            <div className="text-fg2">{e.text}</div>
          </div>
        ) : e.kind === 'portrait' ? (
          compact ? (
            <div key={e.id} className="my-1 text-muted">[ portrait rendered in the Terminal tab ]</div>
          ) : (
            <div key={e.id} className="my-3 block w-full max-w-[500px] rounded-xl border border-white/10 bg-black/40 p-2.5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)] 2xl:max-w-[560px]">
              <PortraitView animate={e.animate} size="default" showControls />
            </div>
          )
        ) : (
          <div key={e.id} className="mb-2 mt-1">
            {e.lines.map((l, i) => <LineView key={i} line={l} onRun={onRun} />)}
          </div>
        ),
      )}
    </>
  );
}

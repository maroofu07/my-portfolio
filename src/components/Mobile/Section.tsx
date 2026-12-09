import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Reveal } from './Reveal';

export function Section({ id, kicker, title, intro, children, className }: { id: string; kicker: string; title: string; intro?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('scroll-mt-16 px-5 py-12 md:py-16 short:scroll-mt-12', className)}>
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <p className="font-mono text-xs text-syn-cyan">{`// ${kicker}`}</p>
          <h2 id={`${id}-title`} className="mt-1.5 text-2xl font-semibold tracking-tight text-snow">{title}</h2>
          {intro && <p className="mt-2 max-w-xl text-[15px] leading-7 text-mist">{intro}</p>}
        </Reveal>
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}

import { VscArrowRight, VscMail } from 'react-icons/vsc';
import { site } from '@/data/site';
import { DitherPortrait } from '../Features/DitherPortrait';
import { PortraitView } from '../Features/PortraitView';

const ROLES = [site.role, ...site.roleSecondary.split('|').map((r) => r.trim())];

export function Hero() {
  return (
    <section id="home" aria-labelledby="home-title" className="scroll-mt-16 px-5 pb-12 pt-[calc(4.5rem+env(safe-area-inset-top))] md:pb-16 md:pt-[calc(6rem+env(safe-area-inset-top))] short:pt-[calc(3.5rem+env(safe-area-inset-top))]">
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-9 md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-12">
        <div>
          <p className="rise inline-flex items-center gap-2 font-mono text-xs text-mist" style={{ '--d': '0ms' } as React.CSSProperties}>
            <span className="h-1.5 w-1.5 rounded-full bg-syn-cyan" aria-hidden /> {site.location}
          </p>
          <h1 id="home-title" className="rise mt-3 text-[1.85rem] font-semibold leading-[1.15] tracking-tight text-snow sm:text-4xl" style={{ '--d': '70ms' } as React.CSSProperties}>
            Hi, I&apos;m <span className="whitespace-nowrap text-syn-cyan">{site.name}.</span>
          </h1>
          <p className="sr-only">{site.headline}</p>
          <ul aria-hidden className="rise mt-4 flex flex-wrap gap-2" style={{ '--d': '140ms' } as React.CSSProperties}>
            {ROLES.map((r, i) => (
              <li key={r} className={i === 0 ? 'rounded-full border border-syn-cyan/40 bg-syn-cyan/10 px-3 py-1 text-[13.5px] font-medium text-syn-cyan' : 'rounded-full border border-ink-line2 px-3 py-1 text-[13.5px] text-snow/90'}>
                {r}
              </li>
            ))}
          </ul>
          <p className="rise mt-4 max-w-md text-[15px] leading-7 text-mist" style={{ '--d': '210ms' } as React.CSSProperties}>{site.tagline}</p>
          <div className="rise mt-6 flex flex-wrap gap-3" style={{ '--d': '280ms' } as React.CSSProperties}>
            <a href="#projects" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-syn-cyan px-5 text-[15px] font-semibold text-ink-950 transition-all duration-150 hover:brightness-110 active:scale-[0.98]">
              View projects <VscArrowRight aria-hidden />
            </a>
            <a href="#contact" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-ink-line2 px-5 text-[15px] font-medium text-snow transition-all duration-150 hover:border-mist/50 hover:bg-white/5 active:scale-[0.98]">
              <VscMail aria-hidden /> Contact me
            </a>
          </div>
        </div>

        <div className="rise mx-auto w-full max-w-[420px] space-y-3 md:max-w-none" style={{ '--d': '350ms' } as React.CSSProperties}>
          <DitherPortrait />
          <details className="group overflow-hidden rounded-2xl border border-ink-line bg-term">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 px-3.5 font-mono text-[11px] text-dim hover:text-mist">
              <span className="h-2.5 w-2.5 rounded-full bg-ink-line2" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-ink-line2" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-ink-line2" aria-hidden />
              <span className="ml-2 min-w-0 truncate">maroof@portfolio:~$ render --portrait</span>
              <span className="ml-auto shrink-0 text-mist group-open:hidden">styles</span>
            </summary>
            <div className="border-t border-ink-line p-3 sm:p-4">
              <PortraitView size="fill" />
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}

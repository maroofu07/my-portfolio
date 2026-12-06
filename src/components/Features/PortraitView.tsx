'use client';

import { portraitLarge, portraitSmall } from '@/data/portrait.generated';
import { useMediaQuery } from '@/hooks/useMediaQuery';

/** Shown if the generated portrait is missing or empty. */
const FALLBACK = [
  '      .-""""-.',
  '     /  .--.  \\',
  '    |  |    |  |',
  '    |  |____|  |',
  '     \\        /',
  "      '------'",
];

interface Props {
  animate?: boolean;
}

/** Terminal-style ASCII portrait generated from the owner's photo (scripts/make-portrait.py). */
export function PortraitView({ animate = true }: Props) {
  const compact = useMediaQuery('(max-width: 639px)');
  const source = compact ? portraitSmall : portraitLarge;
  const usable = Array.isArray(source) && source.length > 0;
  const lines = usable ? source : FALLBACK;
  return (
    <figure
      role="img"
      aria-label={usable ? 'Terminal-style ASCII portrait of Maroof Uddin' : 'Placeholder terminal sketch'}
      className="m-0 max-w-full overflow-hidden"
    >
      <pre
        aria-hidden="true"
        className="m-0 font-mono text-[10px] leading-[12px] text-[#7CC68A] sm:text-[12px] sm:leading-[14.4px]"
      >
        {lines.map((l, i) => (
          <div
            key={i}
            className={animate && usable ? 'portrait-line whitespace-pre' : 'whitespace-pre'}
            style={animate && usable ? { animationDelay: `${i * 22}ms` } : undefined}
          >
            {l || ' '}
          </div>
        ))}
      </pre>
      {!usable && <figcaption className="mt-1 text-xs text-muted">portrait unavailable</figcaption>}
    </figure>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { SECTIONS, type NavId } from './sections';

/** Scroll-spy: which section crosses the middle of the viewport. */
export function useActiveSection(): NavId {
  const [active, setActive] = useState<NavId>('home');
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const s = SECTIONS.find((x) => x.id === e.target.id);
          if (s) setActive(('navKey' in s ? s.navKey : s.id) as NavId);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

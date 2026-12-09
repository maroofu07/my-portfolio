'use client';

import { motion } from 'framer-motion';
import { VscAccount, VscFolderOpened, VscHome, VscMail, VscTools } from 'react-icons/vsc';
import { cn } from '@/lib/utils';
import { NAV } from './sections';
import { useActiveSection } from './useActiveSection';

const ICON = { home: VscHome, about: VscAccount, skills: VscTools, projects: VscFolderOpened, contact: VscMail } as const;

/** Compact bottom tab bar. Anchors do the scrolling, so it works without JS; JS adds the active state. */
export function MobileNav() {
  const active = useActiveSection();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-line bg-ink-900 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto grid h-14 max-w-xl grid-cols-5 px-[env(safe-area-inset-left)] short:h-11">
        {NAV.map(({ id, label }) => {
          const Icon = ICON[id];
          const on = active === id;
          return (
            <li key={id} className="relative">
              <a
                href={`#${id}`}
                aria-current={on ? 'true' : undefined}
                className={cn(
                  'flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 short:flex-row short:gap-1.5',
                  on ? 'text-syn-cyan' : 'text-dim active:text-snow',
                )}
              >
                {on && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute inset-x-5 top-0 h-0.5 rounded-b bg-syn-cyan"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
                <Icon size={20} aria-hidden />
                <span>{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

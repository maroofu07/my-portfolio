'use client';

import type { ComponentType } from 'react';
import { VscBeaker, VscFiles, VscMail, VscRepo, VscSearch } from 'react-icons/vsc';
import { useWorkspace, type SidebarView } from '@/hooks/useWorkspace';
import { cn } from '@/lib/utils';

interface Item {
  id: SidebarView | 'contact';
  label: string;
  Icon: ComponentType<{ size?: number; 'aria-hidden'?: boolean }>;
}

const ITEMS: Item[] = [
  { id: 'explorer', label: 'Explorer', Icon: VscFiles },
  { id: 'search', label: 'Search', Icon: VscSearch },
  { id: 'projects', label: 'Projects', Icon: VscRepo },
  { id: 'labs', label: 'Learning', Icon: VscBeaker },
  { id: 'contact', label: 'Contact', Icon: VscMail },
];

export function ActivityBar({ orientation = 'vertical' }: { orientation?: 'vertical' | 'horizontal' }) {
  const { sidebar, setSidebar, showSidebar, openFile, active } = useWorkspace();
  const vertical = orientation === 'vertical';
  return (
    <nav
      aria-label="Activity bar"
      className={cn('flex shrink-0 bg-activity', vertical ? 'w-12 flex-col items-center' : 'h-11 w-full items-stretch justify-around border-b border-line')}
    >
      {ITEMS.map(({ id, label, Icon }) => {
        const isActive = id === 'contact' ? active === 'contact.md' : sidebar === id;
        return (
          <button
            key={id}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={isActive}
            onClick={() => {
              if (id === 'contact') openFile('contact.md');
              else if (vertical) setSidebar(id);
              else showSidebar(id);
            }}
            className={cn(
              'relative flex items-center justify-center transition-colors',
              vertical ? 'h-12 w-12' : 'h-11 flex-1',
              isActive ? 'text-strong' : 'text-muted hover:text-strong',
            )}
          >
            {isActive && (
              <span className={cn('absolute bg-strong', vertical ? 'left-0 top-0 h-full w-0.5' : 'bottom-0 left-0 h-0.5 w-full')} />
            )}
            <Icon size={24} aria-hidden />
          </button>
        );
      })}
    </nav>
  );
}

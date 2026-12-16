import type { ComponentType } from 'react';
import { FaJava } from 'react-icons/fa';
import { VscFile, VscFileCode, VscFilePdf, VscJson, VscMarkdown, VscTerminal, VscTerminalBash } from 'react-icons/vsc';
import type { IconKey } from '@/data/files';

const MAP: Record<IconKey, { Icon: ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>; color: string }> = {
  terminal: { Icon: VscTerminal, color: 'text-fg' },
  markdown: { Icon: VscMarkdown, color: 'text-ic-md' },
  json: { Icon: VscJson, color: 'text-ic-json' },
  java: { Icon: FaJava, color: 'text-ic-java' },
  text: { Icon: VscFile, color: 'text-fg2' },
  shell: { Icon: VscTerminalBash, color: 'text-ic-sh' },
  yaml: { Icon: VscFileCode, color: 'text-ic-yaml' },
  pdf: { Icon: VscFilePdf, color: 'text-ic-pdf' },
};

export function FileIcon({ icon, size = 16 }: { icon: IconKey; size?: number }) {
  const { Icon, color } = MAP[icon];
  return <Icon size={size} className={`shrink-0 ${color}`} aria-hidden />;
}

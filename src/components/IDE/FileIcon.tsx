import type { ComponentType } from 'react';
import { FaJava, FaPython } from 'react-icons/fa';
import { VscFileCode, VscFilePdf, VscJson, VscMarkdown, VscTerminal, VscTerminalBash } from 'react-icons/vsc';
import type { IconKey } from '@/data/files';

const MAP: Record<IconKey, { Icon: ComponentType<{ size?: number; className?: string; 'aria-hidden'?: boolean }>; color: string }> = {
  terminal: { Icon: VscTerminal, color: 'text-fg' },
  markdown: { Icon: VscMarkdown, color: 'text-[#519ABA]' },
  json: { Icon: VscJson, color: 'text-[#CBCB41]' },
  java: { Icon: FaJava, color: 'text-[#E76F00]' },
  python: { Icon: FaPython, color: 'text-[#4B8BBE]' },
  shell: { Icon: VscTerminalBash, color: 'text-[#89E051]' },
  yaml: { Icon: VscFileCode, color: 'text-[#CB6BAA]' },
  pdf: { Icon: VscFilePdf, color: 'text-[#E2574C]' },
};

export function FileIcon({ icon, size = 16 }: { icon: IconKey; size?: number }) {
  const { Icon, color } = MAP[icon];
  return <Icon size={size} className={`shrink-0 ${color}`} aria-hidden />;
}

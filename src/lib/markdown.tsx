import type { ReactNode } from 'react';
import { CodeView } from '@/components/IDE/CodeView';
import type { Lang } from '@/lib/highlight';

/** Minimal Markdown renderer for the portfolio's own content (headings, paragraphs, lists, bold, code, links). */
function inline(text: string, keyPrefix: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyPrefix}-${n++}`;
    if (tok.startsWith('**')) parts.push(<strong key={key} className="font-semibold text-fg">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith('`')) parts.push(<code key={key} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-syn-orange">{tok.slice(1, -1)}</code>);
    else {
      const [, label, href] = /\[([^\]]+)\]\(([^)]+)\)/.exec(tok)!;
      parts.push(<a key={key} href={href} target="_blank" rel="noopener noreferrer" className="text-syn-keyword underline-offset-2 hover:underline">{label}</a>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function renderMarkdown(src: string): ReactNode[] {
  const lines = src.split('\n');
  const out: ReactNode[] = [];
  let list: string[] = [];
  let k = 0;
  const flushList = () => {
    if (!list.length) return;
    const items = list;
    list = [];
    out.push(
      <ul key={`ul-${k++}`} className="my-3 list-disc space-y-1.5 pl-6 text-fg marker:text-muted">
        {items.map((it, i) => <li key={i}>{inline(it, `li-${k}-${i}`)}</li>)}
      </ul>,
    );
  };
  let fence: { lang: Lang; buf: string[] } | null = null;
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (fence) {
      if (line.startsWith('```')) {
        const f = fence;
        fence = null;
        out.push(
          <div key={`code-${k++}`} className="my-4 rounded-sm border border-line bg-[#1A1A1A] py-3">
            <CodeView code={f.buf.join('\n')} lang={f.lang} noLineNumbers />
          </div>,
        );
      } else fence.buf.push(raw);
      continue;
    }
    const open = /^```(\w*)/.exec(line);
    if (open) {
      flushList();
      const l = open[1] as string;
      fence = { lang: (['bash', 'yaml', 'json', 'java', 'dockerfile', 'markdown'].includes(l) ? l : 'plain') as Lang, buf: [] };
      continue;
    }
    if (/^[-*] /.test(line)) { list.push(line.slice(2)); continue; }
    flushList();
    if (!line.trim()) continue;
    const h = /^(#{1,3}) (.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const cls = level === 1
        ? 'mt-0 mb-4 border-b border-line pb-2 text-3xl font-semibold text-syn-keyword'
        : level === 2 ? 'mt-8 mb-2 text-xl font-semibold text-syn-keyword' : 'mt-6 mb-2 text-lg font-semibold text-syn-keyword';
      const Tag = (`h${level}`) as 'h1' | 'h2' | 'h3';
      out.push(<Tag key={`h-${k++}`} className={cls}>{inline(h[2], `h-${k}`)}</Tag>);
      continue;
    }
    out.push(<p key={`p-${k++}`} className="my-3 leading-7 text-fg">{inline(line, `p-${k}`)}</p>);
  }
  flushList();
  return out;
}

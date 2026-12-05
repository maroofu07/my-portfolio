/**
 * Tiny line-based syntax highlighter. No dependencies; good enough for the
 * handful of languages shown in this portfolio.
 */
export type Lang = 'java' | 'json' | 'yaml' | 'bash' | 'dockerfile' | 'markdown' | 'plain';
export interface Token { text: string; cls?: string }

type Rule = [RegExp, string];
const y = (src: string) => new RegExp(src, 'y');

const STR = '"(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\'';

const RULES: Record<Lang, Rule[]> = {
  java: [
    [y('//.*'), 'tok-comment'],
    [y(STR), 'tok-string'],
    [y('@\\w+'), 'tok-ann'],
    [y('\\b(?:public|private|protected|class|interface|extends|implements|return|new|static|final|void|import|package|if|else|for|while|try|catch|throw|throws|this|null|true|false)\\b'), 'tok-keyword'],
    [y('\\b[A-Z]\\w*'), 'tok-type'],
    [y('\\b\\d+(?:\\.\\d+)?\\b'), 'tok-number'],
    [y('\\w+(?=\\()'), 'tok-func'],
  ],
  json: [
    [y('"(?:[^"\\\\]|\\\\.)*"(?=\\s*:)'), 'tok-prop'],
    [y(STR), 'tok-string'],
    [y('\\b(?:true|false|null)\\b'), 'tok-keyword'],
    [y('-?\\d+(?:\\.\\d+)?'), 'tok-number'],
  ],
  yaml: [
    [y('#.*'), 'tok-comment'],
    [y('\\$\\{\\{.*?\\}\\}'), 'tok-ann'],
    [y('\\$\\{[^}]*\\}'), 'tok-ann'],
    [y('[\\w./-]+(?=:(?:\\s|$))'), 'tok-prop'],
    [y(STR), 'tok-string'],
    [y('\\b(?:true|false|null)\\b'), 'tok-keyword'],
    [y('\\b\\d+(?:\\.\\d+)?\\b'), 'tok-number'],
  ],
  bash: [
    [y('#.*'), 'tok-comment'],
    [y(STR), 'tok-string'],
    [y('\\$\\{?\\w+\\}?'), 'tok-prop'],
    [y('\\b(?:if|then|else|fi|for|do|done|while|case|esac|function|echo|export|cd|set)\\b'), 'tok-keyword'],
    [y('(?<=\\s)-{1,2}[\\w-]+'), 'tok-type'],
  ],
  dockerfile: [
    [y('#.*'), 'tok-comment'],
    [y('\\b(?:FROM|WORKDIR|COPY|EXPOSE|ENTRYPOINT|RUN|CMD|ENV|ARG|ADD|USER|VOLUME)\\b'), 'tok-keyword'],
    [y(STR), 'tok-string'],
    [y('\\b\\d+\\b'), 'tok-number'],
  ],
  markdown: [
    [y('#{1,6} .*'), 'tok-heading'],
    [y('\\*\\*[^*]+\\*\\*'), 'tok-type'],
    [y('`[^`]+`'), 'tok-string'],
    [y('\\[[^\\]]*\\]\\([^)]*\\)'), 'tok-func'],
    [y('[-*] '), 'tok-keyword'],
  ],
  plain: [],
};

export function tokenizeLine(line: string, lang: Lang): Token[] {
  const rules = RULES[lang];
  const out: Token[] = [];
  let plain = '';
  let i = 0;
  const flush = () => {
    if (plain) out.push({ text: plain });
    plain = '';
  };
  while (i < line.length) {
    let hit: Token | null = null;
    for (const [re, cls] of rules) {
      re.lastIndex = i;
      const m = re.exec(line);
      if (m && m[0].length > 0) {
        hit = { text: m[0], cls };
        break;
      }
    }
    if (hit) {
      flush();
      out.push(hit);
      i += hit.text.length;
    } else {
      plain += line[i];
      i += 1;
    }
  }
  flush();
  return out;
}

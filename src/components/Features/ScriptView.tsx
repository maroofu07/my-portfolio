import { FileBanner } from '../IDE/Badge';
import { CodeView } from '../IDE/CodeView';

export function ScriptView({ source }: { source: string }) {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6 md:px-10">
      <FileBanner kind="example" />
      <div className="rounded-sm border border-line bg-[#1A1A1A] py-3">
        <CodeView code={source.trimEnd()} lang="bash" label="Example Bash script" />
      </div>
    </div>
  );
}

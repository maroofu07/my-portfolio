import { composeExample, containerLifecycle, dockerfileExample } from '@/data/labs';
import { CodeView } from '../IDE/CodeView';
import { ExampleNotice } from '../IDE/Badge';

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-2 mt-8 font-mono text-xs font-semibold uppercase tracking-wider text-syn-purple">{children}</h2>;
}

function Box({ children, accent }: { children: React.ReactNode; accent?: string }) {
  return <div className={`rounded-sm border bg-sidebar px-3 py-2 text-center font-mono text-[13px] ${accent ?? 'border-line text-fg'}`}>{children}</div>;
}

export function DockerLab() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 py-6 md:px-10">
      <h1 className="text-2xl font-semibold text-syn-keyword">Docker Lab</h1>

      <H2>What are containers?</H2>
      <p className="max-w-3xl leading-7">
        A container packages an application with its runtime and dependencies and runs it as an isolated process on the host operating system. The same image behaves the same on a laptop, a CI runner or a server, and containers start much faster than virtual machines because they share the host kernel.
      </p>

      <H2>Container lifecycle</H2>
      <ol className="grid gap-2 sm:grid-cols-5">
        {containerLifecycle.map((s, i) => (
          <li key={s.step} className="rounded-sm border border-line bg-sidebar p-3">
            <p className="font-mono text-xs text-syn-cyan">{i + 1}. {s.step}</p>
            <p className="mt-1 text-xs leading-5 text-fg2">{s.text}</p>
          </li>
        ))}
      </ol>

      <H2>Dockerfile</H2>
      <ExampleNotice>Illustrative Dockerfile for a Spring Boot jar, not taken from a specific deployed project.</ExampleNotice>
      <div className="rounded-sm border border-line bg-[#1A1A1A] py-3"><CodeView code={dockerfileExample} lang="dockerfile" label="Illustrative Dockerfile" /></div>

      <H2>Docker Compose</H2>
      <ExampleNotice>Illustrative compose file: an application container plus a MySQL container. Credentials come from environment variables.</ExampleNotice>
      <div className="rounded-sm border border-line bg-[#1A1A1A] py-3"><CodeView code={composeExample} lang="yaml" label="Illustrative docker-compose.yml" /></div>

      <H2>Container-to-database architecture</H2>
      <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-center" role="img" aria-label="Diagram: client calls the app container on port 8080, which connects to the MySQL container on port 3306, backed by a volume">
        <Box>Client</Box>
        <span className="font-mono text-xs text-muted sm:rotate-0">:8080 →</span>
        <Box accent="border-syn-cyan/60 text-syn-cyan">app container<br /><span className="text-[11px] text-fg2">Spring Boot</span></Box>
        <span className="font-mono text-xs text-muted">:3306 →</span>
        <Box accent="border-syn-orange/60 text-syn-orange">db container<br /><span className="text-[11px] text-fg2">MySQL</span></Box>
        <span className="font-mono text-xs text-muted">→</span>
        <Box>volume<br /><span className="text-[11px] text-fg2">db-data</span></Box>
      </div>
    </div>
  );
}

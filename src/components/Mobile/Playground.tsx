import { MobileTerminal } from './MobileTerminal';
import { Section } from './Section';

export function Playground({ resumeAvailable }: { resumeAvailable: boolean }) {
  return (
    <Section id="playground" kicker="playground" title="Terminal playground" intro="Optional: type commands, browse the Command Guide, and see what happens. It is a simulation, so nothing real runs.">
      <MobileTerminal resumeAvailable={resumeAvailable} />
    </Section>
  );
}

import { LinuxLab } from '../Lab/LinuxLab';
import { Section } from './Section';

export function LinuxLabSection() {
  return (
    <Section id="linux-lab" kicker="linux lab" title="Linux Lab" intro="Practice real commands safely. It runs only in your browser, on a virtual filesystem, and Reset puts everything back.">
      <LinuxLab embedded />
    </Section>
  );
}

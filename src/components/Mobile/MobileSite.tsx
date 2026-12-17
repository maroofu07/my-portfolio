import { site } from '@/data/site';
import { About } from './About';
import { Contact } from './Contact';
import { Experience } from './Experience';
import { Hero } from './Hero';
import { MobileHeader } from './MobileHeader';
import { LinuxLabSection } from './LinuxLabSection';
import { MobileNav } from './MobileNav';
import { MotionRoot } from './MotionRoot';
import { Playground } from './Playground';
import { Projects } from './Projects';
import { Skills } from './Skills';

/** The small-screen portfolio: a purpose-built, scrolling page (not the IDE shrunk down). */
export function MobileSite({ resumeAvailable }: { resumeAvailable: boolean }) {
  return (
    <MotionRoot>
      <div className="min-h-dvh bg-ink-950 text-snow">
        <MobileHeader resumeAvailable={resumeAvailable} />
        <main className="pb-[calc(3.5rem+env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] short:pb-[calc(2.75rem+env(safe-area-inset-bottom))]">
          <Hero resumeAvailable={resumeAvailable} />
          <About />
          <Experience />
          <Skills />
          <Projects />
          <LinuxLabSection />
          <Playground resumeAvailable={resumeAvailable} />
          <Contact resumeAvailable={resumeAvailable} />
          <footer className="border-t border-ink-line px-5 py-8 text-center text-[13px] leading-6 text-dim">
            <p>{site.name} · {site.location}</p>
            <p className="mt-1">On a laptop or desktop, this site opens as an interactive developer workspace.</p>
          </footer>
        </main>
        <MobileNav />
      </div>
    </MotionRoot>
  );
}

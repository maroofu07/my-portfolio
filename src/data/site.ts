import { normalizeWhatsAppNumber } from '@/lib/contact';

/**
 * Central site configuration. Every external link used anywhere in the UI comes from here.
 * Set a value to `null` to hide the corresponding link/button.
 */
export const site = {
  name: 'Maroof Uddin',
  brand: 'MAROOF.DEV',
  windowTitle: 'Maroof Uddin — Engineering Portfolio',
  role: 'Aspiring DevOps Engineer',
  roleSecondary: 'Linux • Cloud • Automation',
  /** Full positioning line shown in the terminal and metadata. */
  headline: 'Aspiring DevOps Engineer | Linux • Cloud • Automation',
  location: 'Bhopal, India',
  tagline:
    'I build backend applications with Java and Spring Boot, and I am learning the systems, infrastructure and automation behind reliable software delivery.',
  /** Simulated branch label for the status bar. It is not live Git data. */
  branch: 'main',
  url: 'https://maroof.runs-on.dev',
  github: 'https://github.com/maroofu07' as string | null,
  linkedin: 'https://www.linkedin.com/in/maroofuddin846/' as string | null,
  /** Taken from the footer of the previous portfolio. Please confirm it is the profile you want to show. */
  instagram: 'https://www.instagram.com/_iam.shaikh_/' as string | null,
  repo: 'https://github.com/maroofu07/my-portfolio' as string | null,
  email: 'maroofu007@gmail.com' as string | null,
  /** Served from /public. */
  resume: '/resume.pdf' as string | null,
  /**
   * WhatsApp number for click-to-chat: country code + number, digits only (e.g. 919876543210).
   * Not set yet: put it in NEXT_PUBLIC_WHATSAPP_NUMBER (see .env.example) or replace `null` here.
   * Until a valid number is configured the WhatsApp button is hidden in production.
   */
  whatsapp: normalizeWhatsAppNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '917000229512'),
} as const;

export const seo = {
  title: 'Maroof Uddin | Aspiring DevOps Engineer | Linux, Cloud, Automation',
  description:
    'Personal engineering portfolio of Maroof Uddin: Java and Spring Boot backend projects, Linux practice, Docker, and a DevOps learning path (CI/CD, AWS, Kubernetes).',
};

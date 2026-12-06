/**
 * Central site configuration. Every external link used anywhere in the UI comes from here.
 * Set a value to `null` to hide the corresponding link/button.
 */
export const site = {
  name: 'Maroof Uddin',
  brand: 'MAROOF.DEV',
  windowTitle: 'Maroof Uddin — Engineering Portfolio',
  role: 'Java Backend Developer',
  roleSecondary: 'Linux Enthusiast | Aspiring DevOps Engineer',
  /** Full positioning line shown in the terminal and metadata. */
  headline: 'Java Backend Developer | Linux Enthusiast | Aspiring DevOps Engineer',
  location: 'Bhopal, India',
  tagline:
    'I build backend applications with Java and Spring Boot, practice Linux, and am learning the DevOps ecosystem.',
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
   * Contact form endpoint (reuses the formsubmit.co integration from the previous portfolio).
   * Override with NEXT_PUBLIC_CONTACT_ENDPOINT. No secrets are involved.
   */
  contactEndpoint:
    process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ?? 'https://formsubmit.co/ajax/maroofu007@gmail.com',
} as const;

export const seo = {
  title: 'Maroof Uddin | Java Backend Developer & Aspiring DevOps Engineer',
  description:
    'Personal engineering portfolio of Maroof Uddin: Java and Spring Boot backend projects, Linux practice, Docker, and a DevOps learning path (CI/CD, AWS, Kubernetes).',
};

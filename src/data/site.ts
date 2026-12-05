/**
 * Central site configuration. Every external link used anywhere in the UI comes from here.
 * Set a value to `null` to hide the corresponding link/button.
 */
export const site = {
  name: 'Maroof Uddin',
  brand: 'MAROOF.DEV',
  windowTitle: 'Maroof Uddin — Engineering Portfolio',
  role: 'Java Backend Developer',
  roleSecondary: 'DevOps & Cloud Enthusiast',
  tagline:
    'I build backend applications using Java and Spring Boot and explore Linux, Docker, cloud infrastructure and automation.',
  url: 'https://maroof.runs-on.dev',
  github: 'https://github.com/maroofu07' as string | null,
  linkedin: 'https://www.linkedin.com/in/maroofuddin846/' as string | null,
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
  title: 'Maroof Uddin | Java Backend Developer & DevOps Enthusiast',
  description:
    'Personal engineering portfolio of Maroof Uddin showcasing Java backend development, Spring Boot, Linux, Docker, AWS and DevOps learning projects.',
};

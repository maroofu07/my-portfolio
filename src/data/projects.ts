export type ProjectStatus = 'completed' | 'in-progress';

export interface Project {
  id: string;
  /** File name shown in the explorer. */
  fileName: string;
  name: string;
  category: 'Professional / client work' | 'Personal project';
  /**
   * Set to 'completed' or 'in-progress' to show a status badge.
   * Left undefined where the status has not been confirmed.
   */
  status?: ProjectStatus;
  overview: string;
  problem: string;
  stack: string[];
  /** Heading for the features list. */
  featuresLabel?: string;
  features: string[];
  /** Layers are drawn top to bottom. Labelled "illustrative" in the UI unless `architectureActual` is set. */
  architecture?: string[];
  /** Set only when the layers describe the real code (e.g. this portfolio's own features). */
  architectureActual?: boolean;
  /** What I personally implemented. Left out until confirmed; never guessed. */
  responsibilities?: string[];
  /** Notable technical decisions, only where they are visible in the code. */
  decisions?: string[];
  links: {
    repo?: string;
    demo?: string;
    /** Shown when no repo is available, e.g. a confidential codebase. */
    repoNote?: string;
  };
  /** Paths under /public, e.g. '/screenshots/duty-1.png'. */
  screenshots?: string[];
}

export const projects: Project[] = [
  {
    id: 'linux-lab',
    fileName: 'linux-lab.md',
    name: 'Linux Lab: Simulated Linux Environment',
    category: 'Personal project',
    overview: 'A browser-based Linux practice environment built into this portfolio. Visitors type commands and get realistic output from a simulated machine, with plain-language explanations and a few small challenges.',
    problem: 'Learning Linux needs somewhere safe to make mistakes. A simulator lets anyone try files, permissions, processes and services without installing anything or risking a real system.',
    stack: ['TypeScript', 'React', 'Next.js', 'Tailwind CSS'],
    features: [
      'In-memory virtual filesystem with ownership and permission checks',
      'Around 30 simulated commands, including ls, chmod, ps, systemctl, journalctl and grep',
      'Pipes into grep, > and >> redirection, wildcards and sudo',
      'Learning mode that explains each command and its flags',
      'Six optional challenges with instant feedback, and a reset button',
    ],
    architecture: ['Input line', 'Parser (quotes, pipes, redirects, wildcards)', 'Command engine (pure TypeScript functions)', 'In-memory filesystem, processes and services', 'Terminal output'],
    architectureActual: true,
    decisions: [
      'The engine is made of pure functions over an in-memory state. It has no network, file or process access, so nothing a visitor types can run on a server or on their machine.',
      'State is deterministic (fixed clock, hosts and process list), so output stays consistent and can be tested.',
      'Commands the lab does not simulate explain that they are real Linux commands outside the lab, instead of failing silently.',
    ],
    links: { repo: 'https://github.com/maroofu07/my-portfolio' },
  },
  {
    id: 'school-duty-management',
    fileName: 'school-duty-management.java',
    name: 'School Duty Management System',
    category: 'Professional / client work',
    overview: 'A Spring Boot-based application for managing additional school duties and staff assignments.',
    problem:
      'Schools need a consistent way to define extra duties, assign staff to them, record who actually attended and work out the related compensation without manual coordination.',
    stack: ['Java', 'Spring Boot', 'MySQL', 'Spring Security', 'JWT', 'JPA'],
    features: [
      'Staff management',
      'Duty types',
      'Events',
      'Duty assignments',
      'Compensation tracking',
      'Staff check-in and check-out',
      'Location and photo-based check-in',
      'Swap requests',
      'Notifications',
    ],
    architecture: ['Client', 'Spring Security (JWT filter)', 'REST controllers', 'Service layer', 'JPA repositories', 'MySQL'],
    links: { repoNote: 'Source code is confidential and cannot be shared publicly.' },
  },
  {
    id: 'employee-management',
    fileName: 'employee-management.java',
    name: 'Employee Management System',
    category: 'Personal project',
    overview: 'A Java Spring Boot application focused on employee management and CRUD functionality.',
    problem: 'Employee records need a simple, consistent backend that supports creating, reading, updating and deleting data through a REST interface.',
    stack: ['Java', 'Spring Boot', 'MySQL', 'REST APIs'],
    features: ['Employee management', 'CRUD functionality', 'MySQL persistence'],
    architecture: ['Client', 'REST controllers', 'Service layer', 'Repositories', 'MySQL'],
    links: { repo: 'https://github.com/maroofu07/Employee-Managment' },
  },
  {
    id: 'denvol9-ecommerce',
    fileName: 'denvol9-ecommerce.java',
    name: 'Denvol9 E-commerce Backend',
    category: 'Professional / client work',
    overview: 'A Spring Boot e-commerce backend.',
    problem: 'A store selling custom-printed products needs a backend that manages the catalogue, users and orders.',
    stack: ['Java', 'Spring Boot', 'MySQL', 'JWT'],
    features: [
      'Product management',
      'Categories',
      'User management',
      'JWT-based authentication',
      'MySQL integration',
      'Backend API development',
      'Custom product ordering concepts',
    ],
    architecture: ['Client', 'JWT authentication', 'REST controllers', 'Service layer', 'Repositories', 'MySQL'],
    links: {},
  },
  {
    id: 'marvis',
    fileName: 'marvis.md',
    name: 'M.A.R.V.I.S.',
    category: 'Personal project',
    status: 'in-progress',
    overview:
      "Maroof's AI-Reactive Virtual Intelligence System: a personal local assistant project for exploring how an assistant can run on my own machine.",
    problem: 'A hands-on way to explore running AI models locally and interacting with them by voice, without relying on a hosted service.',
    stack: ['Ollama', 'Local AI models', 'Speech-to-text'],
    featuresLabel: 'Areas explored',
    features: [
      'Local AI models',
      'Ollama',
      'Voice interaction',
      'Speech-to-text',
      'Push-to-talk interaction',
      'Local system automation',
      'Personal assistant architecture',
    ],
    links: {},
  },
];

export const getProject = (id: string) => projects.find((p) => p.id === id);

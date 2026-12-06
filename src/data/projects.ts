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
  /** Layers are drawn top to bottom. Always labelled "illustrative" in the UI. */
  architecture?: string[];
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

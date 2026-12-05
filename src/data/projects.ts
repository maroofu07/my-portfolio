export type ProjectStatus = 'completed' | 'in-progress';

export interface Project {
  id: string;
  /** File name shown in the explorer. */
  fileName: string;
  name: string;
  category: 'Professional / client work' | 'Personal project';
  /**
   * Set to 'completed' or 'in-progress' to show a status badge.
   * Left undefined on purpose where the status is not confirmed.
   */
  status?: ProjectStatus;
  overview: string;
  problem: string;
  stack: string[];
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
    overview:
      'A school duty management system designed to manage additional staff duties, duty assignments, attendance check-in/check-out and compensation workflows.',
    problem:
      'Schools need a consistent way to define extra duties, assign staff to them, record who actually attended and work out the related compensation without manual coordination.',
    stack: ['Java', 'Spring Boot', 'MySQL', 'Spring Security', 'JWT', 'JPA'],
    features: [
      'Additional staff duty management',
      'Duty assignment workflows',
      'Attendance check-in / check-out',
      'Compensation workflows',
      'JWT-based authentication with Spring Security',
    ],
    architecture: ['Client', 'Spring Security (JWT filter)', 'REST controllers', 'Service layer', 'JPA repositories', 'MySQL'],
    links: { repoNote: 'Source code is confidential and cannot be shared publicly.' },
  },
  {
    id: 'employee-management',
    fileName: 'employee-management.java',
    name: 'Employee Management System',
    category: 'Personal project',
    overview: 'An employee management application focused on employee records and backend CRUD operations.',
    problem:
      'Employee records need a simple, consistent backend that supports creating, reading, updating and deleting data through a REST interface.',
    stack: ['Java', 'Spring Boot', 'MySQL', 'REST APIs'],
    features: ['Employee record management', 'CRUD REST endpoints', 'MySQL persistence'],
    architecture: ['Client', 'REST controllers', 'Service layer', 'Repositories', 'MySQL'],
    links: { repo: 'https://github.com/maroofu07/Employee-Managment' },
  },
  {
    id: 'denvol9-ecommerce',
    fileName: 'denvol9-ecommerce.java',
    name: 'Denvol9 E-commerce Backend',
    category: 'Professional / client work',
    overview:
      'An e-commerce backend supporting product management, custom printing products and order workflows.',
    problem:
      'A store selling custom-printed products needs a backend that manages the catalogue, handles customisable products and tracks orders.',
    stack: ['Java', 'Spring Boot', 'MySQL', 'JWT'],
    features: ['Product management', 'Custom printing products', 'Order workflows', 'JWT-based authentication'],
    architecture: ['Client', 'JWT authentication', 'REST controllers', 'Service layer', 'Repositories', 'MySQL'],
    links: {},
  },
  {
    id: 'marvis-reflect',
    fileName: 'marvis-reflect.py',
    name: 'M.A.R.V.I.S Reflect — AI Smartwatch Assistant',
    category: 'Personal project',
    overview:
      'A personal AI assistant that sends daily reflection prompts, coaching reminders and work alerts to a smartwatch, running in the cloud.',
    problem: 'Keeping up a daily reflection and productivity routine without opening yet another app.',
    stack: ['Python', 'Telegram Bot API', 'Render', 'UptimeRobot'],
    features: ['Daily reflection prompts', 'Coaching reminders', 'Work alerts delivered to a smartwatch'],
    links: {
      repo: 'https://github.com/maroofu07/marvis-reflect_SW',
      demo: 'https://www.linkedin.com/posts/maroofuddin846_python-ai-smartwatch-activity-7346639340598366213-Avqt',
    },
  },
];

export const getProject = (id: string) => projects.find((p) => p.id === id);

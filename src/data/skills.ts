export type SkillLevel = 'hands-on' | 'intermediate' | 'learning' | 'exploring';

export interface SkillItem {
  name: string;
  level: SkillLevel;
}

export interface SkillCategory {
  title: string;
  items: SkillItem[];
}

export interface SkillGroup {
  /** File name without extension, e.g. 'java-backend' -> skills/java-backend.json */
  id: string;
  title: string;
  summary: string;
  categories: SkillCategory[];
  /** Practical examples. Only things that are true of my projects or practice. */
  examples: string[];
}

export const LEVEL_LABEL: Record<SkillLevel, string> = {
  'hands-on': 'Hands-on',
  intermediate: 'Working knowledge',
  learning: 'Currently learning',
  exploring: 'Currently exploring',
};

export const BADGE: Record<SkillLevel, { text: string; className: string }> = {
  'hands-on': { text: 'HANDS-ON', className: 'text-syn-cyan border-syn-cyan/50 bg-syn-cyan/10' },
  intermediate: { text: 'WORKING KNOWLEDGE', className: 'text-syn-blue border-syn-blue/50 bg-syn-blue/10' },
  learning: { text: 'LEARNING', className: 'text-syn-orange border-syn-orange/50 bg-syn-orange/10' },
  exploring: { text: 'EXPLORING', className: 'text-syn-purple border-syn-purple/50 bg-syn-purple/10' },
};

const it = (level: SkillLevel, ...names: string[]): SkillItem[] => names.map((name) => ({ name, level }));

/*
 * Levels are a first-pass self-assessment. Adjust them here; every view (explorer, terminal, JSON) updates.
 * Rule of thumb: if unsure, use 'exploring' or 'learning', not 'hands-on'.
 */
const baseGroups: SkillGroup[] = [
  {
    id: 'java-backend',
    title: 'Java Backend Development',
    summary: 'My primary development area: Java fundamentals and the backend tooling around it.',
    categories: [
      {
        title: 'Java',
        items: [
          ...it('hands-on', 'Object-Oriented Programming (OOP)', 'Classes and Objects', 'Inheritance', 'Polymorphism', 'Encapsulation', 'Abstraction', 'Collections Framework', 'Exception Handling', 'Writing reusable and structured code', 'Problem-solving and programming fundamentals'),
          ...it('intermediate', 'Basic Java Streams and Lambda Expressions'),
        ],
      },
      {
        title: 'Backend Tools',
        items: [...it('hands-on', 'Maven', 'Lombok', 'Postman', 'Git', 'GitHub'), ...it('intermediate', 'Swagger / OpenAPI')],
      },
    ],
    examples: [
      'Java and Spring Boot are the core of the School Duty Management, Employee Management and Denvol9 backends.',
      'Maven for builds and dependency management; Postman for testing REST endpoints.',
    ],
  },
  {
    id: 'spring-boot',
    title: 'Spring Boot',
    summary: 'Building REST APIs with a layered architecture, JPA and basic security.',
    categories: [
      {
        title: 'Spring Boot',
        items: [
          ...it('hands-on', 'Spring Boot application development', 'REST API development', 'Controller-Service-Repository architecture', 'Dependency Injection', 'DTOs', 'Spring Data JPA', 'Hibernate', 'Entity relationships', 'Database integration', 'Application configuration'),
          ...it('intermediate', 'Basic authentication and authorization concepts'),
        ],
      },
    ],
    examples: [
      'JWT-based authentication in the Denvol9 backend; Spring Security with JWT in the School Duty Management System.',
      'Controller-Service-Repository layering with DTOs across the Spring Boot projects.',
    ],
  },
  {
    id: 'mysql',
    title: 'MySQL and Databases',
    summary: 'Relational modelling and SQL, used together with JPA and Hibernate.',
    categories: [
      {
        title: 'Database',
        items: [
          ...it('hands-on', 'MySQL', 'SQL queries', 'CRUD operations', 'Database relationships', 'Primary and Foreign Keys', 'Joins', 'JPA and Hibernate integration'),
          ...it('intermediate', 'Basic database normalization'),
        ],
      },
    ],
    examples: ['MySQL is the database behind the School Duty Management, Employee Management and Denvol9 projects.'],
  },
  {
    id: 'linux',
    title: 'Linux',
    summary: 'Recently learned and actively practicing. Fundamentals, not professional server administration.',
    categories: [
      {
        title: 'Fundamentals',
        items: [
          ...it('intermediate', 'Linux filesystem hierarchy', 'Absolute and relative paths', 'File and directory management'),
          ...it('learning', 'Linux architecture and distributions', 'Hidden files and directories', 'File types', 'Environment variables', 'Standard input, output, and error'),
        ],
      },
      {
        title: 'Essential commands',
        items: [
          ...it('intermediate', 'pwd, ls, cd, mkdir, touch, cp, mv, rm', 'cat, less, head, tail', 'grep, find'),
          ...it('learning', 'which, whereis, file, man', 'history, clear'),
        ],
      },
      { title: 'Permissions and users', items: [...it('intermediate', 'chmod, chown, chgrp', 'Read, write and execute permissions'), ...it('learning', 'Numeric and symbolic permissions', 'Users and groups, sudo', 'Basic user management')] },
      { title: 'Package management', items: it('learning', 'APT fundamentals', 'apt update / upgrade / install / remove', 'Understanding package managers') },
      { title: 'Processes and services', items: it('learning', 'ps, top, htop', 'kill, killall', 'systemctl, journalctl', 'Background processes', 'Reading service logs') },
      { title: 'Disk and system monitoring', items: it('learning', 'df, du, free, uname, uptime', 'lsblk, mount', 'Basic resource monitoring') },
      { title: 'Networking', items: it('learning', 'ip, ping, curl, wget, ss, netstat', 'DNS fundamentals', 'Ports and protocols', 'Basic network troubleshooting', 'SSH fundamentals', 'Remote server access concepts') },
      { title: 'Text processing and shell', items: it('learning', 'Pipes and redirection (|, >, >>, 2>)', 'sort, uniq, cut, tr', 'Basic sed and awk', 'Bash fundamentals and shell variables', 'Simple Bash scripts') },
      { title: 'Other practical topics', items: it('learning', 'Symbolic links', 'tar and gzip', 'Cron jobs and scheduled tasks', 'Log inspection', 'Basic troubleshooting', 'Server directory structures') },
    ],
    examples: [
      'Practicing every command in the Linux Command Playground (linux/commands.md).',
      'A practice Bash script that counts errors in log files and archives them (linux/bash-scripting.sh).',
    ],
  },
  {
    id: 'docker',
    title: 'Docker and Containerization',
    summary: 'Hands-on exposure to containerizing backend applications.',
    categories: [
      {
        title: 'Docker',
        items: [
          ...it('hands-on', 'Docker fundamentals', 'Images and containers', 'Dockerfile basics', 'Building Docker images', 'Running and managing containers', 'Port mapping', 'Environment variables', 'Containerizing backend applications'),
          ...it('intermediate', 'Docker volumes', 'Docker networks', 'Container logs', 'Docker Compose fundamentals'),
        ],
      },
    ],
    examples: ['Containerizing a Spring Boot application and pairing it with a MySQL container using Docker Compose (see devops/docker.md for an illustrative example).'],
  },
  {
    id: 'web-technologies',
    title: 'Web Technologies',
    summary: 'The front-end tools used in this portfolio. Secondary to my backend work.',
    categories: [
      {
        title: 'Web',
        items: [
          ...it('intermediate', 'HTML', 'CSS', 'Tailwind CSS', 'REST APIs'),
          ...it('learning', 'JavaScript fundamentals', 'TypeScript fundamentals', 'Next.js fundamentals'),
          ...it('exploring', 'Basic API documentation'),
        ],
      },
    ],
    examples: ['This portfolio is built with Next.js, TypeScript, Tailwind CSS and Framer Motion.'],
  },
];

const base = (id: string) => {
  const g = baseGroups.find((x) => x.id === id);
  if (!g) throw new Error(`skills: unknown base group ${id}`);
  return g;
};

/** The three honest buckets shown to visitors. 'learning' and 'exploring' are both "currently learning". */
export type SkillBucket = 'hands-on' | 'working' | 'learning';
export const BUCKET_LABEL: Record<SkillBucket, string> = { 'hands-on': 'Hands-on experience', working: 'Working knowledge', learning: 'Currently learning' };
export const bucketOf = (l: SkillLevel): SkillBucket => (l === 'hands-on' ? 'hands-on' : l === 'intermediate' ? 'working' : 'learning');

/*
 * Positioning: DevOps-first. Linux, containers, cloud and automation lead; Java backend development is the
 * supporting background and appears under "Development". Levels are the ones stated by the owner:
 * Linux intermediate and practicing, Docker hands-on, Git/GitHub hands-on, Java/Spring Boot hands-on,
 * Bash learning, GitHub Actions learning, AWS learning, Kubernetes learning/exploring.
 */
export const skillGroups: SkillGroup[] = [
  { ...base('linux'), id: 'linux-systems', title: 'Linux & Systems', summary: 'Linux fundamentals I practise regularly: filesystems and permissions, processes and services, the shell and basic troubleshooting. Practice and study, not professional server administration.', examples: [...base('linux').examples, 'Practice commands safely in the Linux Lab (linux/linux-lab), a simulated environment in the browser.'] },
  { ...base('docker'), id: 'containerization', title: 'Containerization', summary: 'Hands-on exposure to containerizing backend applications: images, containers, volumes, networks and Docker Compose.' },
  {
    id: 'cloud',
    title: 'Cloud',
    summary: 'AWS is something I am learning. These are concepts I am studying, not services I have operated in production.',
    categories: [
      { title: 'AWS fundamentals', items: it('learning', 'AWS cloud fundamentals', 'EC2 (virtual servers)', 'IAM (users, roles, policies)', 'VPC (networks, subnets)', 'S3 (object storage)', 'CloudWatch (monitoring and logs)', 'Security groups') },
    ],
    examples: ['Study notes and an illustrative architecture are in devops/aws-learning.md. No production AWS ownership is claimed.'],
  },
  {
    id: 'automation-cicd',
    title: 'Automation & CI/CD',
    summary: 'Version control is everyday tooling; Bash and GitHub Actions are things I am learning and practising.',
    categories: [
      { title: 'Version control', items: it('hands-on', 'Git', 'GitHub') },
      { title: 'Shell automation', items: it('learning', 'Bash fundamentals and shell variables', 'Simple Bash scripts', 'Pipes and redirection') },
      { title: 'CI/CD', items: [...it('learning', 'CI/CD fundamentals', 'Build and test automation concepts'), ...it('exploring', 'GitHub Actions workflows (YAML)')] },
    ],
    examples: ['A practice Bash script that counts errors in log files and archives them (linux/bash-scripting.sh).', 'An illustrative GitHub Actions workflow for a Maven project (devops/github-actions.yml). It is an example, not a pipeline I operate.'],
  },
  {
    id: 'orchestration',
    title: 'Orchestration',
    summary: 'Kubernetes is something I am learning and exploring. I have not run it in production.',
    categories: [{ title: 'Kubernetes fundamentals', items: [...it('learning', 'Container orchestration concepts', 'Pods and Deployments', 'Services'), ...it('exploring', 'Namespaces', 'YAML manifests')] }],
    examples: ['Study notes with an illustrative manifest are in devops/kubernetes.md.'],
  },
  {
    id: 'development',
    title: 'Development',
    summary: 'My background: building backend applications with Java, Spring Boot and MySQL. It supports my DevOps direction by showing what gets built, deployed and operated.',
    categories: [...base('java-backend').categories, ...base('spring-boot').categories, ...base('mysql').categories],
    examples: [...base('java-backend').examples, ...base('spring-boot').examples, ...base('mysql').examples],
  },
  { ...base('web-technologies'), title: 'Web (supporting)' },
];

export const getSkillGroup = (id: string) => skillGroups.find((g) => g.id === id);

export function skillGroupJson(group: SkillGroup): string {
  const obj = {
    area: group.title,
    summary: group.summary,
    categories: Object.fromEntries(
      group.categories.map((c) => [c.title, Object.fromEntries(c.items.map((i) => [i.name, LEVEL_LABEL[i.level]]))]),
    ),
    practicalExamples: group.examples,
  };
  return JSON.stringify(obj, null, 2);
}

export function countByLevel(group: SkillGroup): Record<SkillLevel, number> {
  const out: Record<SkillLevel, number> = { 'hands-on': 0, intermediate: 0, learning: 0, exploring: 0 };
  group.categories.forEach((c) => c.items.forEach((i) => (out[i.level] += 1)));
  return out;
}

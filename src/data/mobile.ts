import { content } from './content.generated';
import { roadmap } from './roadmap';
import type { SkillLevel } from './skills';

/** Level of a roadmap stage, so the mobile overview can never disagree with the roadmap. */
const stage = (name: string): SkillLevel => roadmap.find((r) => r.name === name)?.level ?? 'exploring';

export interface OverviewGroup {
  title: string;
  note: string;
  items: { name: string; level: SkillLevel }[];
}

/**
 * Compact skills overview for the mobile site, DevOps-first. Levels mirror skills.ts and roadmap.ts. Full detail stays in the desktop workspace under skills/.
 */
export const skillOverview: OverviewGroup[] = [
  {
    title: 'Linux & Systems',
    note: 'Fundamentals I practise regularly.',
    items: [
      { name: 'Linux fundamentals', level: stage('Linux') },
      { name: 'Permissions', level: 'intermediate' },
      { name: 'Processes & services', level: 'learning' },
      { name: 'Shell & CLI', level: 'intermediate' },
      { name: 'Troubleshooting', level: 'learning' },
    ],
  },
  {
    title: 'Containerization',
    note: 'Containerizing backend applications.',
    items: [
      { name: 'Docker', level: stage('Docker') },
      { name: 'Docker Compose', level: 'intermediate' },
      { name: 'Volumes & networking', level: 'intermediate' },
    ],
  },
  {
    title: 'Cloud',
    note: 'Learning AWS. Concepts, not production use.',
    items: [
      { name: 'AWS', level: stage('AWS') },
      { name: 'EC2', level: 'learning' },
      { name: 'IAM', level: 'learning' },
      { name: 'VPC', level: 'learning' },
      { name: 'S3', level: 'learning' },
      { name: 'CloudWatch', level: 'learning' },
    ],
  },
  {
    title: 'Automation & CI/CD',
    note: 'Git is everyday; the rest I am learning.',
    items: [
      { name: 'Git', level: 'hands-on' },
      { name: 'GitHub', level: 'hands-on' },
      { name: 'Bash', level: 'learning' },
      { name: 'GitHub Actions', level: 'exploring' },
      { name: 'CI/CD fundamentals', level: stage('CI/CD') },
    ],
  },
  {
    title: 'Orchestration',
    note: 'Learning and exploring.',
    items: [{ name: 'Kubernetes fundamentals', level: stage('Kubernetes') }],
  },
  {
    title: 'Development',
    note: 'My background: backend applications.',
    items: [
      { name: 'Java', level: 'hands-on' },
      { name: 'Spring Boot', level: 'hands-on' },
      { name: 'REST APIs', level: 'hands-on' },
      { name: 'MySQL', level: 'hands-on' },
      { name: 'Hibernate / JPA', level: 'hands-on' },
    ],
  },
];

const bullets = (md: string) => md.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2).trim());
const paragraphs = (md: string) =>
  md
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

/** About copy comes from src/content/about.md (skipping the headline and location lines). */
export const aboutParagraphs: string[] = paragraphs(content.about ?? '').slice(2);

export const experience = {
  company: 'Amazon',
  role: 'VCS Associate',
  team: 'US Customer Support | Chat Process',
  points: bullets(content.experience ?? ''),
  note: 'This is a customer support role. My technical work is in the Projects section.',
};

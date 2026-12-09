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
 * Compact skills overview for the mobile site. Levels mirror skills.ts (hands-on items) and roadmap.ts
 * (Linux / CI/CD / AWS / Kubernetes). Full detail stays in the desktop workspace under skills/.
 */
export const skillOverview: OverviewGroup[] = [
  {
    title: 'Backend',
    note: 'My main development area.',
    items: [
      { name: 'Java', level: 'hands-on' },
      { name: 'Spring Boot', level: 'hands-on' },
      { name: 'REST APIs', level: 'hands-on' },
    ],
  },
  {
    title: 'Database',
    note: 'Relational data and ORM.',
    items: [
      { name: 'MySQL', level: 'hands-on' },
      { name: 'JPA', level: 'hands-on' },
      { name: 'Hibernate', level: 'hands-on' },
    ],
  },
  {
    title: 'Tools & Platforms',
    note: 'Everyday development tooling.',
    items: [
      { name: 'Git', level: 'hands-on' },
      { name: 'GitHub', level: 'hands-on' },
      { name: 'Docker', level: stage('Docker') },
    ],
  },
  {
    title: 'Linux & DevOps',
    note: 'Actively learning. Fundamentals, not production experience.',
    items: [
      { name: 'Linux', level: stage('Linux') },
      { name: 'Bash', level: 'learning' },
      { name: 'GitHub Actions', level: stage('CI/CD') },
      { name: 'AWS', level: stage('AWS') },
      { name: 'Kubernetes', level: stage('Kubernetes') },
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

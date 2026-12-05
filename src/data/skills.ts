export type SkillLevel = 'hands-on' | 'intermediate' | 'practical' | 'learning';

export interface Skill {
  name: string;
  level: SkillLevel;
  /** Human wording used in the JSON view. */
  label: string;
}

export interface SkillGroup {
  id: 'backend' | 'linux' | 'devops' | 'cloud';
  title: string;
  skills: Skill[];
}

export const BADGE: Record<SkillLevel, { text: string; className: string }> = {
  'hands-on': { text: 'HANDS-ON', className: 'text-syn-cyan border-syn-cyan/50 bg-syn-cyan/10' },
  intermediate: { text: 'INTERMEDIATE', className: 'text-syn-blue border-syn-blue/50 bg-syn-blue/10' },
  practical: { text: 'PRACTICAL', className: 'text-syn-yellow border-syn-yellow/50 bg-syn-yellow/10' },
  learning: { text: 'LEARNING', className: 'text-syn-orange border-syn-orange/50 bg-syn-orange/10' },
};

export const skillGroups: SkillGroup[] = [
  {
    id: 'backend',
    title: 'Backend',
    skills: [
      { name: 'Java', level: 'hands-on', label: 'Hands-on' },
      { name: 'Spring Boot', level: 'hands-on', label: 'Hands-on' },
      { name: 'REST APIs', level: 'hands-on', label: 'Hands-on' },
      { name: 'JPA / Hibernate', level: 'hands-on', label: 'Hands-on' },
      { name: 'MySQL', level: 'hands-on', label: 'Hands-on' },
    ],
  },
  {
    id: 'linux',
    title: 'Linux',
    skills: [
      { name: 'Linux', level: 'intermediate', label: 'Intermediate' },
      { name: 'Bash', level: 'learning', label: 'Learning / Practice' },
      { name: 'Command line', level: 'practical', label: 'Practical knowledge' },
      { name: 'File permissions', level: 'learning', label: 'Learning / Practice' },
      { name: 'Service management', level: 'learning', label: 'Learning / Practice' },
    ],
  },
  {
    id: 'devops',
    title: 'DevOps',
    skills: [
      { name: 'Docker', level: 'hands-on', label: 'Hands-on' },
      { name: 'Git', level: 'hands-on', label: 'Hands-on' },
      { name: 'GitHub', level: 'hands-on', label: 'Hands-on' },
      { name: 'GitHub Actions', level: 'learning', label: 'Learning / Practice' },
      { name: 'Kubernetes', level: 'learning', label: 'Learning' },
    ],
  },
  {
    id: 'cloud',
    title: 'Cloud',
    skills: [
      { name: 'AWS', level: 'learning', label: 'Learning' },
      { name: 'EC2', level: 'learning', label: 'Learning' },
      { name: 'S3', level: 'learning', label: 'Learning' },
      { name: 'IAM', level: 'learning', label: 'Learning' },
      { name: 'VPC', level: 'learning', label: 'Learning' },
    ],
  },
];

export function skillGroupJson(group: SkillGroup): string {
  const obj = {
    category: group.id,
    skills: Object.fromEntries(group.skills.map((s) => [s.name, s.label])),
  };
  return JSON.stringify(obj, null, 2);
}

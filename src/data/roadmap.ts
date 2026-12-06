import type { SkillLevel } from './skills';

export interface RoadmapStage {
  name: string;
  level: SkillLevel;
  note: string;
  /** Marks where I am actively practicing right now. */
  current?: boolean;
}

/** Java Backend -> Linux -> Docker -> CI/CD -> AWS -> Kubernetes */
export const roadmap: RoadmapStage[] = [
  { name: 'Java Backend', level: 'hands-on', note: 'Java, Spring Boot, MySQL. My main development area.' },
  { name: 'Linux', level: 'learning', note: 'Actively practicing commands, permissions, services and networking.', current: true },
  { name: 'Docker', level: 'hands-on', note: 'Images, containers, volumes and Compose for backend apps.' },
  { name: 'CI/CD', level: 'learning', note: 'GitHub Actions and pipeline concepts.' },
  { name: 'AWS', level: 'exploring', note: 'IAM, EC2, S3, VPC and security groups, at concept level.' },
  { name: 'Kubernetes', level: 'learning', note: 'Pods, Deployments, Services and YAML manifests.' },
];

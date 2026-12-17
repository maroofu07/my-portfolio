export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience', navKey: 'about' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'linux-lab', label: 'Linux Lab', navKey: 'projects' },
  { id: 'contact', label: 'Contact' },
] as const;

/** Bottom-nav tabs. Experience & education sits under About. */
export const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const;

export type NavId = (typeof NAV)[number]['id'];

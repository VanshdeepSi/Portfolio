// Type definitions for portfolio content

export interface SiteMetadata {
  title: string;
  description: string;
  url: string;
  ogImage: string;
}

export interface HeroContent {
  name: string;
  role: string;
  location: string;
  cta: {
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
  };
}

export interface AboutContent {
  bio: string;
}

export interface SkillPillar {
  label: string;
  tech: string;
  detail: string;
}

export interface SkillGroup {
  category: string;
  skills: string[];
}

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  title: string;
  subtitle: string;
  date: string;
  description: string;
  tech: string[];
  links: ProjectLink[];
}

export interface ExperienceItem {
  title: string;
  org: string;
  period: string;
}

export interface ContactLink {
  platform: string;
  url: string;
  label: string;
}

export interface ContactContent {
  heading: string;
  subtext: string;
  links: ContactLink[];
}

export interface FooterContent {
  text: string;
  builtWith: string;
}

export type SectionId = 'about' | 'skills' | 'projects' | 'experience' | 'contact';

export type SectionId = 'about' | 'services' | 'projects' | 'approach' | 'contact';

export interface TowerPanelConfig {
  id: Exclude<SectionId, 'contact'>;
  title: string;
  subtitle: string;
  tooltip: string;
  bgColor: string;
  inkColor: string;
  accentColor: string;
  angleRad: number;
}

export interface ServiceCardItem {
  id: string;
  title: string;
  description: string;
  linkLabel: string;
  projectId: string;
  footnote?: string;
  deliverables: string[];
  timeline: string;
}

export interface ProjectCaseStudy {
  id: string;
  name: string;
  category: string;
  year: string;
  clientLocation: string;
  summary: string;
  outcome: string;
  palette: [string, string, string];
  deliverables: string[];
}

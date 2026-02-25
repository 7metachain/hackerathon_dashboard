export interface ProgressItem {
  done: boolean;
  url: string;
}

export interface ProjectProgress {
  pitchVideo: ProgressItem;
  deployLink: ProgressItem;
  githubLink: ProgressItem;
  projectDesc: { done: boolean };
}

export interface HackathonProject {
  id: string;
  name: string;
  deadline: string;
  submissionUrl: string;
  importance: 1 | 2 | 3 | 4 | 5;
  notes: string;
  progress: ProjectProgress;
  createdAt: string;
  archived: boolean;
}

export type UrgencyLevel = 'expired' | 'critical' | 'upcoming' | 'normal' | 'relaxed';

export const PROGRESS_LABELS: Record<keyof ProjectProgress, string> = {
  pitchVideo: 'Pitch Video',
  deployLink: '部署链接',
  githubLink: 'GitHub 链接',
  projectDesc: '项目描述',
};

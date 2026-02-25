import type { HackathonProject, ProjectProgress } from '../types';
import { getTimeRemaining } from './time';

function getUrgencyScore(deadline: string): number {
  const ms = getTimeRemaining(deadline);
  const hours = ms / (1000 * 60 * 60);

  if (ms <= 0) return 100;
  if (hours <= 48) return 90;
  if (hours <= 168) return 60;
  if (hours <= 336) return 30;
  return 10;
}

export function getProjectScore(project: HackathonProject): number {
  const urgency = getUrgencyScore(project.deadline);
  const importance = project.importance * 20;
  return urgency * 0.7 + importance * 0.3;
}

export type SortMode = 'score' | 'importance' | 'deadline';

export function sortProjects(projects: HackathonProject[], mode: SortMode = 'score'): HackathonProject[] {
  return [...projects].sort((a, b) => {
    switch (mode) {
      case 'importance':
        return b.importance - a.importance || getProjectScore(b) - getProjectScore(a);
      case 'deadline':
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      default:
        return getProjectScore(b) - getProjectScore(a);
    }
  });
}

export const SORT_LABELS: Record<SortMode, string> = {
  score: '综合排序',
  importance: '按重要性',
  deadline: '按截止时间',
};

export function getCompletionRate(progress: ProjectProgress): number {
  const items = [progress.pitchVideo.done, progress.deployLink.done, progress.githubLink.done, progress.projectDesc.done];
  const done = items.filter(Boolean).length;
  return done / items.length;
}

export function getCompletedCount(progress: ProjectProgress): number {
  return [progress.pitchVideo.done, progress.deployLink.done, progress.githubLink.done, progress.projectDesc.done].filter(Boolean).length;
}

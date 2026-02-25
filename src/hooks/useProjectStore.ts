import { useState, useEffect, useCallback } from 'react';
import type { HackathonProject } from '../types';
import { sortProjects } from '../utils/scoring';
import type { SortMode } from '../utils/scoring';

const STORAGE_KEY = 'hackathon_projects';

function normalizeString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function normalizeBoolean(value: unknown): boolean {
  return value === true;
}

function normalizeProject(raw: unknown): HackathonProject | null {
  if (!raw || typeof raw !== 'object') return null;

  const item = raw as Record<string, unknown>;
  const progressRaw = item.progress as Record<string, unknown> | undefined;

  const project: HackathonProject = {
    id: normalizeString(item.id) || crypto.randomUUID(),
    name: normalizeString(item.name),
    deadline: normalizeString(item.deadline),
    submissionUrl: normalizeString(item.submissionUrl),
    importance: [1, 2, 3, 4, 5].includes(item.importance as number)
      ? (item.importance as 1 | 2 | 3 | 4 | 5)
      : 3,
    notes: normalizeString(item.notes),
    progress: {
      pitchVideo: {
        done: normalizeBoolean(progressRaw?.pitchVideo && (progressRaw.pitchVideo as Record<string, unknown>).done),
        url: normalizeString(progressRaw?.pitchVideo && (progressRaw.pitchVideo as Record<string, unknown>).url),
      },
      deployLink: {
        done: normalizeBoolean(progressRaw?.deployLink && (progressRaw.deployLink as Record<string, unknown>).done),
        url: normalizeString(progressRaw?.deployLink && (progressRaw.deployLink as Record<string, unknown>).url),
      },
      githubLink: {
        done: normalizeBoolean(progressRaw?.githubLink && (progressRaw.githubLink as Record<string, unknown>).done),
        url: normalizeString(progressRaw?.githubLink && (progressRaw.githubLink as Record<string, unknown>).url),
      },
      projectDesc: {
        done: normalizeBoolean(progressRaw?.projectDesc && (progressRaw.projectDesc as Record<string, unknown>).done),
      },
    },
    createdAt: normalizeString(item.createdAt) || new Date().toISOString(),
    archived: normalizeBoolean(item.archived),
  };

  if (!project.name || !project.deadline) return null;
  return project;
}

function normalizeProjects(raw: unknown): HackathonProject[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeProject)
    .filter((project): project is HackathonProject => project !== null);
}

function loadProjects(): HackathonProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return normalizeProjects(raw ? JSON.parse(raw) : []);
  } catch {
    return [];
  }
}

function saveProjects(projects: HackathonProject[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

export function useProjectStore(sortMode: SortMode = 'score') {
  const [projects, setProjects] = useState<HackathonProject[]>(loadProjects);

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  const addProject = useCallback((project: Omit<HackathonProject, 'id' | 'createdAt' | 'archived'>) => {
    const newProject: HackathonProject = {
      ...project,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      archived: false,
    };
    setProjects(prev => [...prev, newProject]);
  }, []);

  const updateProject = useCallback((id: string, updates: Partial<HackathonProject>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
  }, []);

  const archiveProject = useCallback((id: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, archived: true } : p));
  }, []);

  const restoreProject = useCallback((id: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, archived: false } : p));
  }, []);

  const activeProjects = sortProjects(projects.filter(p => !p.archived), sortMode);
  const archivedProjects = projects.filter(p => p.archived);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hackathon-dashboard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [projects]);

  const importData = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        const projects = normalizeProjects(data);
        if (projects.length > 0) {
          setProjects(projects);
        }
      } catch { /* ignore invalid files */ }
    };
    reader.readAsText(file);
  }, []);

  return {
    projects,
    activeProjects,
    archivedProjects,
    addProject,
    updateProject,
    deleteProject,
    archiveProject,
    restoreProject,
    exportData,
    importData,
  };
}

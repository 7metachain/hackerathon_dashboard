import { useState } from 'react';
import type { HackathonProject, ProjectProgress } from '../types';
import { PROGRESS_LABELS } from '../types';
import { getUrgencyLevel, getUrgencyColor, getUrgencyLabel } from '../utils/time';
import { getCompletionRate, getCompletedCount } from '../utils/scoring';
import { useCountdown } from '../hooks/useCountdown';
import { ProgressRing } from './ProgressRing';

interface ProjectCardProps {
  project: HackathonProject;
  onUpdate: (id: string, updates: Partial<HackathonProject>) => void;
  onDelete: (id: string) => void;
  onArchive: (id: string) => void;
  onEdit: (project: HackathonProject) => void;
}

const linkIcon = (
  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101M10.172 13.828a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>
);

export function ProjectCard({ project, onUpdate, onDelete, onArchive, onEdit }: ProjectCardProps) {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const countdown = useCountdown(project.deadline);
  const urgency = getUrgencyLevel(project.deadline);
  const colors = getUrgencyColor(urgency);
  const completion = getCompletionRate(project.progress);
  const completedCount = getCompletedCount(project.progress);

  const toggleProgress = (key: keyof ProjectProgress) => {
    const current = project.progress[key];
    onUpdate(project.id, {
      progress: {
        ...project.progress,
        [key]: { ...current, done: !current.done },
      },
    });
  };

  const stars = Array.from({ length: 5 }, (_, i) => (
    <span key={i} className={i < project.importance ? 'text-amber-400' : 'text-slate-600'}>★</span>
  ));

  return (
    <div className={`rounded-xl border ${colors.border} ${colors.bg} p-5 backdrop-blur-sm transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-black/20 ${urgency === 'critical' ? 'animate-pulse-urgent' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-bold text-white truncate">{project.name}</h3>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${colors.badge}`}>
              {getUrgencyLabel(urgency)}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs">{stars}</div>
        </div>
        <ProgressRing progress={completion} size={44} strokeWidth={3} />
      </div>

      {/* Countdown */}
      <div className={`text-2xl font-mono font-bold mb-4 ${colors.text}`}>
        {countdown}
      </div>

      {/* Progress checklist */}
      <div className="space-y-2 mb-4">
        {(Object.keys(PROGRESS_LABELS) as (keyof ProjectProgress)[]).map(key => {
          const item = project.progress[key];
          const url = typeof (item as { url?: unknown }).url === 'string' ? (item as { url: string }).url : '';
          const hasUrl = url.trim().length > 0;
          return (
            <div key={key} className="flex items-center gap-2 group">
              <button
                onClick={() => toggleProgress(key)}
                className={`w-4.5 h-4.5 rounded flex-shrink-0 border transition-all flex items-center justify-center ${
                  item.done
                    ? 'bg-emerald-500/80 border-emerald-400'
                    : 'border-slate-500 hover:border-slate-400'
                }`}
              >
                {item.done && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
              <span className={`text-sm flex-1 ${item.done ? 'text-slate-400 line-through' : 'text-slate-200'}`}>
                {PROGRESS_LABELS[key]}
              </span>
              {hasUrl && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-400 hover:text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  {linkIcon}
                </a>
              )}
            </div>
          );
        })}
      </div>

      {/* Progress summary */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1 h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${completion * 100}%`,
              backgroundColor: completion >= 1 ? '#10b981' : completion >= 0.5 ? '#f59e0b' : '#ef4444',
            }}
          />
        </div>
        <span className="text-xs text-slate-400 font-medium">{completedCount}/4</span>
      </div>

      {/* Notes */}
      {project.notes && (
        <p className="text-xs text-slate-400 mb-4 line-clamp-2 italic">"{project.notes}"</p>
      )}

      {/* Quick links */}
      {project.submissionUrl && (
        <a
          href={project.submissionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 mb-4 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          提交入口
        </a>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-slate-700/50">
        <button
          onClick={() => onEdit(project)}
          className="text-xs px-3 py-1.5 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white transition-all"
        >
          编辑
        </button>
        <button
          onClick={() => onArchive(project.id)}
          className="text-xs px-3 py-1.5 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 hover:text-white transition-all"
        >
          归档
        </button>
        {showConfirmDelete ? (
          <div className="flex items-center gap-1 ml-auto">
            <span className="text-xs text-red-400">确认?</span>
            <button
              onClick={() => onDelete(project.id)}
              className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-all"
            >
              删除
            </button>
            <button
              onClick={() => setShowConfirmDelete(false)}
              className="text-xs px-2 py-1 rounded bg-slate-700/50 text-slate-400 hover:bg-slate-600/50 transition-all"
            >
              取消
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowConfirmDelete(true)}
            className="text-xs px-3 py-1.5 rounded-lg ml-auto text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            删除
          </button>
        )}
      </div>
    </div>
  );
}

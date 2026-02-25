import type { HackathonProject } from '../types';
import { getCompletionRate } from '../utils/scoring';

interface ArchiveSectionProps {
  projects: HackathonProject[];
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ArchiveSection({ projects, onRestore, onDelete }: ArchiveSectionProps) {
  if (projects.length === 0) {
    return (
      <div className="text-center py-16 text-slate-500">
        <svg className="w-12 h-12 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
        </svg>
        <p className="text-sm">暂无归档项目</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {projects.map(project => {
        const completion = getCompletionRate(project.progress);
        return (
          <div
            key={project.id}
            className="flex items-center gap-4 bg-slate-800/30 border border-slate-700/30 rounded-xl px-5 py-3"
          >
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-slate-300 truncate">{project.name}</h4>
              <p className="text-xs text-slate-500">
                完成度 {Math.round(completion * 100)}% · 截止 {new Date(project.deadline).toLocaleDateString('zh-CN')}
              </p>
            </div>
            <button
              onClick={() => onRestore(project.id)}
              className="text-xs px-3 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition-all"
            >
              恢复
            </button>
            <button
              onClick={() => onDelete(project.id)}
              className="text-xs px-3 py-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              删除
            </button>
          </div>
        );
      })}
    </div>
  );
}

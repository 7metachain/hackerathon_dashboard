import { useRef } from 'react';
import type { HackathonProject } from '../types';
import { getCompletionRate } from '../utils/scoring';

interface SidebarProps {
  activeProjects: HackathonProject[];
  archivedCount: number;
  showArchived: boolean;
  onToggleArchived: () => void;
  onAddNew: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
}

export function Sidebar({
  activeProjects,
  archivedCount,
  showArchived,
  onToggleArchived,
  onAddNew,
  onExport,
  onImport,
}: SidebarProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const totalProjects = activeProjects.length;
  const fullyCompleted = activeProjects.filter(p => getCompletionRate(p.progress) >= 1).length;
  const avgCompletion = totalProjects > 0
    ? activeProjects.reduce((sum, p) => sum + getCompletionRate(p.progress), 0) / totalProjects
    : 0;

  const btnClass = 'w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all';

  return (
    <aside className="w-64 flex-shrink-0 bg-slate-800/40 border-r border-slate-700/40 p-5 flex flex-col gap-5 h-screen sticky top-0 overflow-y-auto">
      {/* Logo / Title */}
      <div className="mb-2">
        <h1 className="text-lg font-bold text-white tracking-tight">⚡ Hackathon</h1>
        <p className="text-xs text-slate-500">项目提交进度追踪</p>
      </div>

      {/* Add button */}
      <button
        onClick={onAddNew}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-xl transition-all text-sm"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        添加项目
      </button>

      {/* Stats */}
      <div className="bg-slate-800/60 rounded-xl p-4 space-y-3">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">概览</h3>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <div className="text-2xl font-bold text-white">{totalProjects}</div>
            <div className="text-xs text-slate-500">进行中</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-400">{fullyCompleted}</div>
            <div className="text-xs text-slate-500">已完成</div>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>平均进度</span>
            <span>{Math.round(avgCompletion * 100)}%</span>
          </div>
          <div className="h-1.5 bg-slate-700/50 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${avgCompletion * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="space-y-1">
        <button
          onClick={onToggleArchived}
          className={`${btnClass} ${showArchived ? 'bg-slate-700/50 text-white' : 'text-slate-400 hover:bg-slate-700/30 hover:text-slate-200'}`}
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
            归档项目
            {archivedCount > 0 && (
              <span className="ml-auto bg-slate-600/50 text-slate-400 text-xs px-1.5 py-0.5 rounded-full">
                {archivedCount}
              </span>
            )}
          </span>
        </button>
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Data management */}
      <div className="space-y-1 border-t border-slate-700/40 pt-4">
        <button onClick={onExport} className={`${btnClass} text-slate-400 hover:bg-slate-700/30 hover:text-slate-200`}>
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            导出数据
          </span>
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className={`${btnClass} text-slate-400 hover:bg-slate-700/30 hover:text-slate-200`}
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            导入数据
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) onImport(file);
            e.target.value = '';
          }}
        />
      </div>
    </aside>
  );
}

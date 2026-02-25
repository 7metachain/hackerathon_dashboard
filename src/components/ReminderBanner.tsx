import type { HackathonProject } from '../types';
import { getUrgencyLevel } from '../utils/time';
import { getCompletionRate } from '../utils/scoring';
import { useCountdown } from '../hooks/useCountdown';

interface ReminderBannerProps {
  projects: HackathonProject[];
}

function ReminderItem({ project }: { project: HackathonProject }) {
  const countdown = useCountdown(project.deadline);
  const completion = getCompletionRate(project.progress);
  const allDone = completion >= 1;

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${allDone ? 'bg-emerald-400' : 'bg-red-400 animate-pulse'}`} />
      <span className="font-medium text-white truncate">{project.name}</span>
      <span className="text-red-300 font-mono text-xs whitespace-nowrap">{countdown}</span>
      {allDone ? (
        <span className="text-emerald-400 text-xs whitespace-nowrap">✓ 准备提交</span>
      ) : (
        <span className="text-red-300 text-xs whitespace-nowrap">
          {Math.round(completion * 100)}% 完成
        </span>
      )}
    </div>
  );
}

export function ReminderBanner({ projects }: ReminderBannerProps) {
  const criticalProjects = projects.filter(p => {
    const level = getUrgencyLevel(p.deadline);
    return level === 'critical' || level === 'expired';
  });

  if (criticalProjects.length === 0) return null;

  const hasExpired = criticalProjects.some(p => getUrgencyLevel(p.deadline) === 'expired');

  return (
    <div className={`rounded-xl border px-5 py-4 mb-6 animate-slide-in ${
      hasExpired
        ? 'bg-red-500/10 border-red-500/30'
        : 'bg-amber-500/10 border-amber-500/30'
    }`}>
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <h3 className="text-sm font-bold text-white">
          {hasExpired ? '⚠ 有项目已过期！' : '⏰ 紧急提醒 — 48小时倒计时'}
        </h3>
        <span className="ml-auto text-xs text-slate-400 bg-slate-800/50 px-2 py-0.5 rounded-full">
          {criticalProjects.length} 个项目
        </span>
      </div>
      <div className="space-y-2">
        {criticalProjects
          .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
          .map(p => <ReminderItem key={p.id} project={p} />)
        }
      </div>
    </div>
  );
}

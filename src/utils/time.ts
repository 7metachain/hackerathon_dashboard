import type { UrgencyLevel } from '../types';

export function getTimeRemaining(deadline: string): number {
  return new Date(deadline).getTime() - Date.now();
}

export function getTimeRemainingAt(deadline: string, now: number): number {
  return new Date(deadline).getTime() - now;
}

export function getUrgencyLevel(deadline: string): UrgencyLevel {
  const ms = getTimeRemaining(deadline);
  const hours = ms / (1000 * 60 * 60);

  if (ms <= 0) return 'expired';
  if (hours <= 48) return 'critical';
  if (hours <= 168) return 'upcoming';
  if (hours <= 336) return 'normal';
  return 'relaxed';
}

export function formatCountdown(deadline: string, now = Date.now()): string {
  const ms = getTimeRemainingAt(deadline, now);

  if (ms <= 0) {
    const abMs = Math.abs(ms);
    const days = Math.floor(abMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((abMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    if (days > 0) return `已过期 ${days}天${hours}小时`;
    return `已过期 ${hours}小时`;
  }

  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);

  if (days > 0) return `${days}天 ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function getUrgencyColor(level: UrgencyLevel) {
  switch (level) {
    case 'expired': return { border: 'border-red-500/60', bg: 'bg-red-500/10', text: 'text-red-400', badge: 'bg-red-500/20 text-red-300' };
    case 'critical': return { border: 'border-red-400/50', bg: 'bg-red-500/5', text: 'text-red-300', badge: 'bg-red-500/20 text-red-300' };
    case 'upcoming': return { border: 'border-amber-400/40', bg: 'bg-amber-500/5', text: 'text-amber-300', badge: 'bg-amber-500/20 text-amber-300' };
    case 'normal': return { border: 'border-blue-400/30', bg: 'bg-blue-500/5', text: 'text-blue-300', badge: 'bg-blue-500/20 text-blue-300' };
    case 'relaxed': return { border: 'border-emerald-400/30', bg: 'bg-emerald-500/5', text: 'text-emerald-300', badge: 'bg-emerald-500/20 text-emerald-300' };
  }
}

export function getUrgencyLabel(level: UrgencyLevel): string {
  switch (level) {
    case 'expired': return '已过期';
    case 'critical': return '紧急';
    case 'upcoming': return '即将截止';
    case 'normal': return '进行中';
    case 'relaxed': return '从容';
  }
}

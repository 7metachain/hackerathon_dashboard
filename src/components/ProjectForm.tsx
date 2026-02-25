import { useState } from 'react';
import type { HackathonProject } from '../types';

interface ProjectFormProps {
  onSubmit: (data: Omit<HackathonProject, 'id' | 'createdAt' | 'archived'>) => void;
  onUpdate?: (id: string, data: Partial<HackathonProject>) => void;
  editingProject?: HackathonProject | null;
  onCancel: () => void;
}

const emptyForm = {
  name: '',
  deadline: '',
  submissionUrl: '',
  importance: 3 as 1 | 2 | 3 | 4 | 5,
  notes: '',
  progress: {
    pitchVideo: { done: false, url: '' },
    deployLink: { done: false, url: '' },
    githubLink: { done: false, url: '' },
    projectDesc: { done: false },
  },
};

export function ProjectForm({ onSubmit, onUpdate, editingProject, onCancel }: ProjectFormProps) {
  const [form, setForm] = useState(() => {
    if (editingProject) {
      return {
        name: editingProject.name,
        deadline: editingProject.deadline,
        submissionUrl: editingProject.submissionUrl,
        importance: editingProject.importance,
        notes: editingProject.notes,
        progress: { ...editingProject.progress },
      };
    }
    return emptyForm;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.deadline) return;

    if (editingProject && onUpdate) {
      onUpdate(editingProject.id, form);
    } else {
      onSubmit(form);
    }
    setForm(emptyForm);
    onCancel();
  };

  const inputClass = 'w-full bg-slate-800/60 border border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all';
  const labelClass = 'block text-xs font-medium text-slate-400 mb-1.5';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-slide-in">
      <form onSubmit={handleSubmit} className="bg-slate-800/95 border border-slate-700/50 rounded-2xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto shadow-2xl">
        <h2 className="text-xl font-bold text-white mb-6">
          {editingProject ? '编辑项目' : '添加新项目'}
        </h2>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className={labelClass}>项目名称 *</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className={inputClass}
              placeholder="例: ETH Global Bangkok 2025"
              required
            />
          </div>

          {/* Deadline */}
          <div>
            <label className={labelClass}>截止时间 *</label>
            <input
              type="datetime-local"
              value={form.deadline}
              onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))}
              className={inputClass}
              required
            />
          </div>

          {/* Submission URL */}
          <div>
            <label className={labelClass}>提交网站</label>
            <input
              type="url"
              value={form.submissionUrl}
              onChange={e => setForm(f => ({ ...f, submissionUrl: e.target.value }))}
              className={inputClass}
              placeholder="https://..."
            />
          </div>

          {/* Importance */}
          <div>
            <label className={labelClass}>重要性</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, importance: n as 1 | 2 | 3 | 4 | 5 }))}
                  className={`text-2xl transition-all hover:scale-110 ${n <= form.importance ? 'text-amber-400' : 'text-slate-600'}`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          {/* Progress section */}
          <div>
            <label className={labelClass}>进度链接（可选）</label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">Pitch Video URL</label>
                <input
                  type="url"
                  value={form.progress.pitchVideo.url}
                  onChange={e => setForm(f => ({
                    ...f,
                    progress: { ...f.progress, pitchVideo: { ...f.progress.pitchVideo, url: e.target.value } }
                  }))}
                  className={inputClass}
                  placeholder="https://youtube.com/..."
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">部署链接</label>
                <input
                  type="url"
                  value={form.progress.deployLink.url}
                  onChange={e => setForm(f => ({
                    ...f,
                    progress: { ...f.progress, deployLink: { ...f.progress.deployLink, url: e.target.value } }
                  }))}
                  className={inputClass}
                  placeholder="https://your-app.vercel.app"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">GitHub 链接</label>
                <input
                  type="url"
                  value={form.progress.githubLink.url}
                  onChange={e => setForm(f => ({
                    ...f,
                    progress: { ...f.progress, githubLink: { ...f.progress.githubLink, url: e.target.value } }
                  }))}
                  className={inputClass}
                  placeholder="https://github.com/..."
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className={labelClass}>备注</label>
            <textarea
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              className={`${inputClass} resize-none`}
              rows={3}
              placeholder="任何需要记住的事项..."
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            type="submit"
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg transition-all text-sm"
          >
            {editingProject ? '保存修改' : '添加项目'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2.5 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 transition-all text-sm"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useProjectStore } from './hooks/useProjectStore';
import { Sidebar } from './components/Sidebar';
import { ReminderBanner } from './components/ReminderBanner';
import { ProjectCard } from './components/ProjectCard';
import { ProjectForm } from './components/ProjectForm';
import { ArchiveSection } from './components/ArchiveSection';
import { EmptyState } from './components/EmptyState';
import type { HackathonProject } from './types';
import type { SortMode } from './utils/scoring';
import { SORT_LABELS } from './utils/scoring';

function App() {
  const [sortMode, setSortMode] = useState<SortMode>('score');
  const store = useProjectStore(sortMode);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<HackathonProject | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const supportsNotification = typeof window !== 'undefined' && 'Notification' in window;

  useEffect(() => {
    if (!supportsNotification) return;
    if (Notification.permission === 'default') {
      void Notification.requestPermission().catch(() => {
        // Ignore permission request failures in restricted environments.
      });
    }
  }, [supportsNotification]);

  useEffect(() => {
    if (!supportsNotification) return;
    if (Notification.permission !== 'granted') return;

    const check = () => {
      store.activeProjects.forEach(p => {
        const ms = new Date(p.deadline).getTime() - Date.now();
        const hours = ms / (1000 * 60 * 60);
        if (hours > 0 && hours <= 48) {
          const incomplete = [
            !p.progress.pitchVideo.done && 'Pitch Video',
            !p.progress.deployLink.done && '部署链接',
            !p.progress.githubLink.done && 'GitHub链接',
            !p.progress.projectDesc.done && '项目描述',
          ].filter(Boolean);

          if (incomplete.length > 0) {
            new Notification(`⏰ ${p.name} 即将截止`, {
              body: `剩余 ${Math.round(hours)}h，未完成: ${incomplete.join(', ')}`,
              tag: p.id,
            });
          }
        }
      });
    };

    check();
    const timer = setInterval(check, 30 * 60 * 1000);
    return () => clearInterval(timer);
  }, [store.activeProjects, supportsNotification]);

  const handleEdit = (project: HackathonProject) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProject(null);
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar
        activeProjects={store.activeProjects}
        archivedCount={store.archivedProjects.length}
        showArchived={showArchived}
        onToggleArchived={() => setShowArchived(v => !v)}
        onAddNew={() => { setEditingProject(null); setShowForm(true); }}
        onExport={store.exportData}
        onImport={store.importData}
      />

      <main className="flex-1 p-8 overflow-y-auto">
        {showArchived ? (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <button
                onClick={() => setShowArchived(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <h2 className="text-xl font-bold text-white">归档项目</h2>
            </div>
            <ArchiveSection
              projects={store.archivedProjects}
              onRestore={store.restoreProject}
              onDelete={store.deleteProject}
            />
          </div>
        ) : (
          <div>
            <ReminderBanner projects={store.activeProjects} />

            {store.activeProjects.length === 0 ? (
              <EmptyState />
            ) : (
              <>
              <div className="flex items-center gap-1.5 mb-5">
                {(Object.keys(SORT_LABELS) as SortMode[]).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setSortMode(mode)}
                    className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                      sortMode === mode
                        ? 'bg-indigo-600/80 text-white'
                        : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                    }`}
                  >
                    {SORT_LABELS[mode]}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                {store.activeProjects.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onUpdate={store.updateProject}
                    onDelete={store.deleteProject}
                    onArchive={store.archiveProject}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
              </>
            )}
          </div>
        )}
      </main>

      {showForm && (
        <ProjectForm
          key={editingProject?.id ?? 'new-project'}
          onSubmit={store.addProject}
          onUpdate={store.updateProject}
          editingProject={editingProject}
          onCancel={handleCloseForm}
        />
      )}
    </div>
  );
}

export default App;

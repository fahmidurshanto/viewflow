'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Check, Calendar, Pencil, Trash2, X, AlertTriangle, Building2, User } from 'lucide-react';
import { toast } from 'sonner';
import { Task } from '@/types';
import { useModalFocus } from '@/hooks/useModalFocus';

interface TasksViewProps {
  tasks: Task[];
  onRefresh: () => void;
  api: any;
}

type TaskFilter = 'all' | 'today' | 'overdue' | 'completed';

const FILTERS: { id: TaskFilter; label: string }[] = [
  { id: 'all', label: 'All open' },
  { id: 'today', label: 'Due today' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
];

const startOfDay = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const isOverdueTask = (t: Task) => t.status !== 'Completed' && startOfDay(new Date(t.dueDate)) < startOfDay(new Date());
const isDueToday = (t: Task) =>
  t.status !== 'Completed' && startOfDay(new Date(t.dueDate)).getTime() === startOfDay(new Date()).getTime();

const dueLabel = (t: Task) => {
  const d = new Date(t.dueDate);
  const diff = Math.round((startOfDay(d).getTime() - startOfDay(new Date()).getTime()) / 86400000);
  const date = d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  if (t.status === 'Completed') return `Was due ${date}`;
  if (diff < 0) return `Overdue by ${Math.abs(diff)} day${Math.abs(diff) === 1 ? '' : 's'} · ${date}`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `Due ${date}`;
};

const priorityClasses = (priority: Task['priority']) =>
  priority === 'High'
    ? 'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/40'
    : priority === 'Medium'
      ? 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40'
      : 'bg-slate-100 text-slate-700 border border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

export const TasksView: React.FC<TasksViewProps> = ({ tasks, onRefresh, api }) => {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('Medium');
  const [saving, setSaving] = useState(false);

  const formRef = useModalFocus(showForm, () => setShowForm(false));
  const deleteRef = useModalFocus(!!deletingTask, () => setDeletingTask(null));

  const counts = useMemo(() => ({
    open: tasks.filter((t) => t.status !== 'Completed').length,
    today: tasks.filter(isDueToday).length,
    overdue: tasks.filter(isOverdueTask).length,
    completed: tasks.filter((t) => t.status === 'Completed').length,
  }), [tasks]);

  const visible = useMemo(() => {
    const list = tasks.filter((t) => {
      if (filter === 'completed') return t.status === 'Completed';
      if (filter === 'overdue') return isOverdueTask(t);
      if (filter === 'today') return isDueToday(t);
      return t.status !== 'Completed';
    });
    return [...list].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [tasks, filter]);

  const openCreate = () => {
    setEditingTask(null);
    setTitle('');
    setDueDate(new Date().toISOString().slice(0, 10));
    setPriority('Medium');
    setShowForm(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDueDate(new Date(task.dueDate).toISOString().slice(0, 10));
    setPriority(task.priority);
    setShowForm(true);
  };

  const handleToggleStatus = async (task: Task) => {
    try {
      const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
      await api.updateTask(task._id, { status: newStatus });
      toast.success(newStatus === 'Completed' ? 'Task marked as completed' : 'Task restored to pending');
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update task');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        dueDate: new Date(`${dueDate}T09:00:00`).toISOString(),
        priority,
      };
      if (editingTask) {
        await api.updateTask(editingTask._id, payload);
        toast.success('Task updated');
      } else {
        await api.createTask({ ...payload, status: 'Pending' });
        toast.success('Task created');
      }
      setShowForm(false);
      setEditingTask(null);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingTask) return;
    setSaving(true);
    try {
      await api.deleteTask(deletingTask._id);
      toast.success('Task deleted');
      setDeletingTask(null);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete task');
    } finally {
      setSaving(false);
    }
  };

  const summary = [
    { label: 'Open', value: counts.open, tone: 'text-blue-700 dark:text-blue-300' },
    { label: 'Due today', value: counts.today, tone: 'text-amber-700 dark:text-amber-300' },
    { label: 'Overdue', value: counts.overdue, tone: counts.overdue ? 'text-rose-700 dark:text-rose-300' : 'text-slate-500 dark:text-slate-400' },
    { label: 'Completed', value: counts.completed, tone: 'text-emerald-700 dark:text-emerald-300' },
  ];

  return (
    <div className="space-y-6">
      {/* Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {summary.map((item) => (
          <div key={item.label} className="glass-card rounded-2xl p-4">
            <div className={`text-2xl font-extrabold ${item.tone}`}>{item.value}</div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-0.5">
              {item.label}
            </div>
          </div>
        ))}
      </div>

      {/* Filters + add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter tasks">
          {FILTERS.map((f) => {
            const count = f.id === 'all' ? counts.open : f.id === 'today' ? counts.today : f.id === 'overdue' ? counts.overdue : counts.completed;
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`min-h-10 px-3.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/25'
                    : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                {f.label} <span className={active ? 'text-blue-100' : 'text-slate-400'}>({count})</span>
              </button>
            );
          })}
        </div>
        <button
          onClick={openCreate}
          className="min-h-11 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Follow-up Task
        </button>
      </div>

      <div className="glass-panel p-4 sm:p-6 rounded-2xl">
        {visible.length === 0 ? (
          <div className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
            {filter === 'overdue'
              ? 'Nothing overdue. Follow-ups are on track.'
              : filter === 'today'
                ? 'Nothing due today.'
                : filter === 'completed'
                  ? 'No completed tasks yet.'
                  : 'All tasks are completed. Add a new follow-up when you need one.'}
          </div>
        ) : (
          <div className="space-y-3">
            {visible.map((task) => {
              const isCompleted = task.status === 'Completed';
              const overdue = isOverdueTask(task);
              return (
                <div
                  key={task._id}
                  className={`p-4 rounded-xl border transition-all flex items-center gap-3 ${
                    isCompleted
                      ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800/60 opacity-70'
                      : overdue
                        ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-300 dark:border-rose-500/40'
                        : 'bg-white dark:bg-slate-900/80 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    aria-label={isCompleted ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
                    aria-pressed={isCompleted}
                    onClick={() => handleToggleStatus(task)}
                    className={`w-10 h-10 shrink-0 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-600 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-blue-500 text-transparent bg-white dark:bg-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-medium ${isCompleted ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                      {task.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs mt-1">
                      <span className={`flex items-center gap-1 ${overdue ? 'text-rose-700 dark:text-rose-300 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                        <Calendar className="w-3.5 h-3.5" />
                        {dueLabel(task)}
                      </span>
                      {task.relatedLead?.name && (
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <User className="w-3.5 h-3.5" />
                          Lead: <strong className="text-slate-700 dark:text-slate-200">{task.relatedLead.name}</strong>
                        </span>
                      )}
                      {task.relatedProperty?.title && (
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Building2 className="w-3.5 h-3.5" />
                          <span className="line-clamp-1">{task.relatedProperty.title}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <span className={`hidden sm:inline-flex text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${priorityClasses(task.priority)}`}>
                    {task.priority}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(task)}
                      aria-label={`Edit task "${task.title}"`}
                      title="Edit task"
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTask(task)}
                      aria-label={`Delete task "${task.title}"`}
                      title="Delete task"
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:text-rose-700 dark:text-slate-400 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create / edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 dark:bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            ref={formRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-form-title"
            tabIndex={-1}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 outline-none"
          >
            <div className="flex items-center justify-between">
              <h3 id="task-form-title" className="font-bold text-lg text-slate-900 dark:text-white">
                {editingTask ? 'Edit Task' : 'Create Follow-up Task'}
              </h3>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setShowForm(false)}
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="task-title" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Task Title</label>
                <input
                  id="task-title"
                  data-autofocus
                  type="text"
                  required
                  placeholder="e.g. Call Michael regarding lease terms"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="task-due" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Due Date</label>
                  <input
                    id="task-due"
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label htmlFor="task-priority" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Priority</label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Task['priority'])}
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="min-h-11 px-4 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving…' : editingTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deletingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 dark:bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            ref={deleteRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="task-delete-title"
            aria-describedby="task-delete-desc"
            tabIndex={-1}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl space-y-4 outline-none"
          >
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 id="task-delete-title" className="font-bold text-base text-slate-900 dark:text-white">Delete this task?</h3>
                <p id="task-delete-desc" className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  “{deletingTask.title}” will be permanently removed. This cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                data-autofocus
                onClick={() => setDeletingTask(null)}
                className="min-h-11 px-4 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Keep task
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="min-h-11 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm shadow-lg shadow-rose-600/30 transition-all disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

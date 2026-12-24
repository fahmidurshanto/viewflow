'use client';

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  CalendarCheck, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight,
  MapPin,
  Calendar,
  Activity,
  ArrowRightCircle,
  CheckCheck,
  UserPlus,
  Sparkles
} from 'lucide-react';
import { DashboardMetrics, ActivityLog } from '@/types';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface DashboardViewProps {
  data: DashboardMetrics | null;
  onNavigateTab: (tab: string) => void;
  onRefresh?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ data, onNavigateTab, onRefresh }) => {
  const { user } = useAuth();
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loadingActivities, setLoadingActivities] = useState<boolean>(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        setLoadingActivities(true);
        const res = await api.getActivities({ limit: 6 });
        if (res && Array.isArray(res.activities)) {
          setActivities(res.activities);
        }
      } catch (err) {
        console.error('Failed to load dashboard activities', err);
      } finally {
        setLoadingActivities(false);
      }
    };
    fetchRecent();
  }, []);
  const metrics = data?.metrics || {
    totalProperties: 0,
    availableProperties: 0,
    soldProperties: 0,
    totalLeads: 0,
    totalViewings: 0,
    completedViewings: 0,
    conversionRate: 0,
  };

  const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date(startOfToday); endOfToday.setDate(endOfToday.getDate() + 1);
  const upcoming = (data?.upcomingViewings || []).filter(
    (v) => v.status === 'Scheduled' && new Date(v.scheduledDate) >= startOfToday
  );
  const viewingsToday = upcoming.filter((v) => new Date(v.scheduledDate) < endOfToday).length;
  const pending = data?.pendingTasks || [];
  const overdueTasks = pending.filter((t) => new Date(t.dueDate) < startOfToday);
  const dueTodayTasks = pending.filter((t) => {
    const d = new Date(t.dueDate);
    return d >= startOfToday && d < endOfToday;
  });
  const firstName = user?.name?.trim().split(' ')[0];

  const dueLabel = (iso: string) => {
    const d = new Date(iso);
    const day = new Date(d); day.setHours(0, 0, 0, 0);
    const diff = Math.round((day.getTime() - startOfToday.getTime()) / 86400000);
    if (diff < 0) return `Overdue · ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
    if (diff === 0) return 'Due today';
    if (diff === 1) return 'Due tomorrow';
    return `Due ${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}`;
  };

  const handleCompleteTask = async (taskId: string) => {
    setCompletingTaskId(taskId);
    try {
      await api.updateTask(taskId, { status: 'Completed' });
      toast.success('Task marked as completed');
      onRefresh?.();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to complete task');
    } finally {
      setCompletingTaskId(null);
    }
  };

  const statCards = [
    {
      label: 'Active Properties',
      value: metrics.availableProperties,
      total: `${metrics.totalProperties} total`,
      icon: Building2,
      color: 'from-blue-500 to-cyan-500',
      action: () => onNavigateTab('properties')
    },
    {
      label: 'Total Pipeline Leads',
      value: metrics.totalLeads,
      total: 'Active buyers & renters',
      icon: Users,
      color: 'from-violet-500 to-purple-500',
      action: () => onNavigateTab('pipeline')
    },
    {
      label: 'Scheduled Viewings',
      value: metrics.totalViewings,
      total: `${metrics.completedViewings} completed`,
      icon: CalendarCheck,
      color: 'from-emerald-500 to-teal-500',
      action: () => onNavigateTab('calendar')
    },
    {
      label: 'Lead Conversion Rate',
      value: `${metrics.conversionRate}%`,
      total: 'Enquiry to Offer / Sold',
      icon: TrendingUp,
      color: 'from-amber-500 to-orange-500',
      action: () => onNavigateTab('pipeline')
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/80 to-slate-50/90 dark:from-blue-900/40 dark:via-indigo-900/30 dark:to-slate-900/40 border border-blue-200/80 dark:border-blue-500/20 backdrop-blur-md shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Welcome back{firstName ? `, ${firstName}` : ''}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">
            {viewingsToday > 0
              ? <><span className="text-blue-600 dark:text-blue-400 font-semibold">{viewingsToday} viewing{viewingsToday === 1 ? '' : 's'} today</span>{upcoming.length > viewingsToday ? <> and {upcoming.length - viewingsToday} more coming up</> : null}. </>
              : upcoming.length > 0
                ? <><span className="text-blue-600 dark:text-blue-400 font-semibold">{upcoming.length} upcoming viewing{upcoming.length === 1 ? '' : 's'}</span> on the calendar. </>
                : <>No viewings scheduled yet. </>}
            {overdueTasks.length > 0
              ? <span className="text-rose-600 dark:text-rose-400 font-semibold">{overdueTasks.length} task{overdueTasks.length === 1 ? ' is' : 's are'} overdue</span>
              : dueTodayTasks.length > 0
                ? <span className="text-amber-600 dark:text-amber-400 font-semibold">{dueTodayTasks.length} task{dueTodayTasks.length === 1 ? '' : 's'} due today</span>
                : pending.length > 0
                  ? <>{pending.length} open follow-up{pending.length === 1 ? '' : 's'}</>
                  : <>All follow-ups are done</>}
            .
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab('calendar')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-600/30 flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            Book Viewing
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              onClick={card.action}
              className="glass-card p-4 sm:p-5 rounded-2xl cursor-pointer group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${card.color} flex items-center justify-center text-white force-white stat-icon-badge shadow-md`}>
                  <Icon className="w-4 h-4 text-white force-white" />
                </div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white tracking-tight mb-1 group-hover:text-blue-400 transition-colors">
                  {card.value}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{card.total}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-blue-400" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Upcoming Viewings & Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Viewings (2 Cols) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-slate-950 dark:text-white">Upcoming Viewings</h3>
            </div>
            <button
              onClick={() => onNavigateTab('calendar')}
              className="text-xs text-blue-700 dark:text-blue-300 hover:underline underline-offset-2 font-semibold whitespace-nowrap py-1"
            >
              Open Calendar →
            </button>
          </div>

          <div className="space-y-3.5 flex-1">
            {upcoming.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                No upcoming viewings. Book your next tour from the calendar.
              </div>
            ) : (
              upcoming.slice(0, 4).map((viewing) => (
                <div
                  key={viewing._id}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-blue-500/30 transition-all"
                >
                  <div className="space-y-1">
                    <div className="font-semibold text-sm text-slate-100 flex items-center gap-2">
                      {viewing.property?.title || 'Luxury Property'}
                      {new Date(viewing.scheduledDate) < new Date() ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40">
                          Overdue
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                          {viewing.status}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        {viewing.property?.address?.city || 'City Location'}
                      </span>
                      <span>•</span>
                      <span>Client: <strong className="text-slate-300">{viewing.lead?.name || 'Prospect'}</strong></span>
                    </div>
                  </div>
                  <div className="text-right sm:border-l sm:border-slate-800 sm:pl-4">
                    <div className="text-xs font-semibold text-blue-400">
                      {new Date(viewing.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(viewing.scheduledDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          {upcoming.length > 4 && (
            <button
              onClick={() => onNavigateTab('calendar')}
              className="mt-4 self-start text-xs font-semibold text-blue-700 dark:text-blue-300 hover:underline underline-offset-2 py-1"
            >
              View all {upcoming.length} upcoming viewings →
            </button>
          )}
        </div>

        {/* Actionable Follow-up Tasks */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col h-full">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-slate-950 dark:text-white">Action Reminders</h3>
              </div>
              <button
                onClick={() => onNavigateTab('tasks')}
                className="text-xs text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 font-semibold underline-offset-2 hover:underline py-1"
              >
                View All
              </button>
            </div>

            <div className="space-y-3">
              {pending.length === 0 ? (
                <div className="p-6 text-center text-slate-500 text-sm">
                  All tasks are up to date!
                </div>
              ) : (
                [...pending]
                  .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                  .slice(0, 4)
                  .map((task) => {
                    const isOverdue = new Date(task.dueDate) < startOfToday;
                    return (
                  <div
                    key={task._id}
                    className={`p-3.5 rounded-xl border transition-colors ${isOverdue ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-300 dark:border-rose-500/40' : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-medium text-slate-200">
                        {task.title}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                        task.priority === 'High' 
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                    <div className="text-[11px] mt-2 flex items-center justify-between">
                      <span className={isOverdue ? 'text-rose-700 dark:text-rose-300 font-semibold' : 'text-slate-500'}>
                        {dueLabel(task.dueDate)}
                      </span>
                      <button
                        type="button"
                        disabled={completingTaskId === task._id}
                        onClick={() => handleCompleteTask(task._id)}
                        aria-label={`Mark "${task.title}" as completed`}
                        className="min-h-9 px-3 rounded-lg bg-emerald-100 hover:bg-emerald-600 text-emerald-800 dark:bg-emerald-600/20 dark:text-emerald-300 hover:text-white dark:hover:text-white border border-emerald-300 dark:border-emerald-500/40 text-[11px] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        {completingTaskId === task._id ? 'Saving…' : 'Done'}
                      </button>
                    </div>
                  </div>
                    );
                  })
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {overdueTasks.length > 0
                ? `${overdueTasks.length} overdue — oldest first.`
                : 'Oldest due date first.'}
            </p>
            <button
              onClick={() => onNavigateTab('tasks')}
              className="text-xs font-semibold text-blue-700 dark:text-blue-300 hover:underline underline-offset-2 py-1"
            >
              All tasks →
            </button>
          </div>
        </div>
      </div>

      {/* Live Activity & Notifications Timeline */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-950 dark:text-white">Live Activity Feed</h3>
              <p className="text-xs text-slate-400">Recent bookings, pipeline movements, and client interactions</p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('pipeline')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
          >
            Open Pipeline
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loadingActivities ? (
          <div className="py-12 text-center text-xs text-slate-400">
            Loading recent activities...
          </div>
        ) : activities.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-slate-900/40 border border-slate-800/60 text-slate-400 text-xs flex flex-col items-center gap-2">
            <Sparkles className="w-6 h-6 text-slate-500" />
            <span>No activity recorded yet. New bookings and lead events will appear here.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activities.map((act) => {
              const isBooking = act.type.includes('Viewing');
              const isStage = act.type.includes('Stage');

              return (
                <div
                  key={act._id}
                  onClick={() => {
                    if (isBooking) onNavigateTab('calendar');
                    else if (isStage) onNavigateTab('pipeline');
                  }}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 hover:bg-slate-900/90 transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${
                        isBooking ? 'bg-emerald-500/10 text-emerald-400' :
                        isStage ? 'bg-blue-500/10 text-blue-400' :
                        'bg-violet-500/10 text-violet-400'
                      }`}>
                        {isBooking ? <CalendarCheck className="w-4 h-4" /> :
                         isStage ? <ArrowRightCircle className="w-4 h-4" /> :
                         <UserPlus className="w-4 h-4" />}
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {act.title || act.type}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {new Date(act.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed mb-3">
                    {act.note}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px] text-slate-400">
                    <span>By: <strong className="text-slate-300">{act.author || 'System'}</strong></span>
                    {act.lead && (
                      <span className="text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded font-medium">
                        {act.lead.name}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

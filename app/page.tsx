'use client';

import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  Sun, 
  Moon, 
  Compass, 
  BarChart3, 
  Building2, 
  Users2, 
  CalendarDays, 
  CheckSquare2, 
  Settings,
  CreditCard,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { DashboardView } from '@/components/DashboardView';
import { PropertiesView } from '@/components/PropertiesView';
import { PipelineView } from '@/components/PipelineView';
import { CalendarView } from '@/components/CalendarView';
import { TasksView } from '@/components/TasksView';
import { SettingsView } from '@/components/SettingsView';
import { PricingView } from '@/components/PricingView';
import { DocsView } from '@/components/DocsView';
import { AuthModal } from '@/components/AuthModal';
import { LandingView } from '@/components/LandingView';
import { NotificationBell } from '@/components/NotificationBell';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Property, Lead, Viewing, Task, DashboardMetrics } from '@/types';

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Overview Dashboard', subtitle: 'Live updates, appointments, and client communications' },
  properties: { title: 'Property Listings', subtitle: 'Manage your real estate portfolio, edit details, and copy booking links.' },
  pipeline: { title: 'Lead Pipeline', subtitle: 'Drag deals between columns or click any prospect for full interaction logs.' },
  calendar: { title: 'Viewing Calendar', subtitle: 'Schedule property tours and prevent double bookings automatically.' },
  tasks: { title: 'Tasks & Follow-ups', subtitle: 'Never miss a follow-up call, contract signing, or client inquiry.' },
  pricing: { title: 'Billing & Subscription Plans', subtitle: 'Manage your agency subscription tier, billing frequency, and feature allowances.' },
  settings: { title: 'Agency Settings', subtitle: 'Brand, notification rules, reminder templates, and test delivery.' },
  docs: { title: 'Documentation', subtitle: 'Guides for properties, pipeline, calendar, and billing.' },
};

function MainApp() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [loading, setLoading] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const { theme, toggleTheme } = useTheme();
  const { user, loading: authLoading } = useAuth();

  // App Global State
  const [analytics, setAnalytics] = useState<DashboardMetrics | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [viewings, setViewings] = useState<Viewing[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  const [connectionError, setConnectionError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setConnectionError(null);
      const [analyticsData, propertiesData, leadsData, viewingsData, tasksData] = await Promise.allSettled([
        api.getAnalytics(),
        api.getProperties(),
        api.getLeads(),
        api.getViewings(),
        api.getTasks()
      ]);

      const hasDbFailure = [analyticsData, propertiesData, leadsData, viewingsData, tasksData].some((res) => {
        if (res.status === 'rejected') return true;
        if (res.status === 'fulfilled' && (res.value?.error || res.value?.message?.includes('failed') || res.value?.code === 'ECONNREFUSED')) return true;
        return false;
      });

      if (hasDbFailure && propertiesData.status === 'fulfilled' && propertiesData.value?.error) {
        setConnectionError(propertiesData.value.error || 'Database connection error');
      }

      if (analyticsData.status === 'fulfilled' && !analyticsData.value.error) {
        setAnalytics(analyticsData.value);
      }
      if (propertiesData.status === 'fulfilled' && Array.isArray(propertiesData.value)) {
        setProperties(propertiesData.value);
      }
      if (leadsData.status === 'fulfilled' && Array.isArray(leadsData.value)) {
        setLeads(leadsData.value);
      }
      if (viewingsData.status === 'fulfilled' && Array.isArray(viewingsData.value)) {
        setViewings(viewingsData.value);
      }
      if (tasksData.status === 'fulfilled' && Array.isArray(tasksData.value)) {
        setTasks(tasksData.value);
      }
    } catch (err: any) {
      console.error('Failed to fetch data:', err);
      setConnectionError(err?.message || 'Failed to connect to the server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  // Loading Session Gate
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  // Strictly protected: show Landing/Sign In page if unauthenticated
  if (!user) {
    return <LandingView onLoginSuccess={() => fetchData()} />;
  }

  return (
    <div className="app-shell flex min-h-dvh flex-col md:h-dvh md:flex-row md:overflow-hidden font-sans selection:bg-blue-600 selection:text-white transition-colors duration-200">
      {/* Mobile Top Header (Visible only on small screens) */}
      <header className="md:hidden glass-panel sticky top-0 z-40 px-4 py-3 border-b border-slate-800/80 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="w-10 h-10 -ml-1 flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800 transition-colors" aria-label="Open navigation menu"
            title="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md">
              <Compass className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-tight text-slate-950 dark:text-white block capitalize leading-none">
                {activeTab === 'dashboard' ? 'Overview' : activeTab}
              </span>
              <span className="text-[10px] text-blue-400 font-medium">ViewFlow CRM</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <NotificationBell onNavigateTab={setActiveTab} />
          <button
            onClick={toggleTheme}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/60 transition-colors" aria-label="Toggle light or dark mode"
            title="Toggle Light / Dark Mode"
          >
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-blue-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
          </button>
          {user && (
            <div 
              onClick={() => setActiveTab('settings')}
              className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-[11px] text-white cursor-pointer shadow-sm"
              title={user.name}
            >
              {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
      </header>

      {/* Navigation Sidebar (Desktop sticky & Mobile off-canvas drawer) */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenAuth={() => setShowAuthModal(true)}
        isOpenMobile={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      {/* Main Content Area */}
      <main className="app-main w-full min-w-0 min-h-0 flex-1 p-3.5 pb-24 sm:p-6 md:overflow-y-auto md:p-8 md:pb-8">
        {/* Desktop Top Header Bar */}
        <div className="app-page-header hidden md:flex items-center justify-between pb-4 mb-5 border-b border-slate-200 dark:border-slate-800/60">
          <div>
            <h1 className="text-2xl font-black text-slate-950 dark:text-white tracking-tight">
              {PAGE_META[activeTab]?.title ?? activeTab.replace('-', ' ')}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {PAGE_META[activeTab]?.subtitle ?? ''}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell onNavigateTab={setActiveTab} />
          </div>
        </div>

        {/* Database Connection Alert Banner */}
        {connectionError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-rose-200">Database Connection Issue</p>
                <p className="text-xs text-rose-400/90">{connectionError}. Please ensure MongoDB is active and reachable.</p>
              </div>
            </div>
            <button
              onClick={() => fetchData()}
              className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {loading && !analytics && (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-slate-300 bg-white/60 py-24 dark:border-slate-700 dark:bg-slate-900/40" role="status" aria-label="Loading workspace">
            <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          </div>
        )}

        {(!loading || analytics) && (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView data={analytics} onNavigateTab={setActiveTab} onRefresh={fetchData} />
            )}

            {activeTab === 'properties' && (
              <PropertiesView
                properties={properties}
                onRefresh={fetchData}
                api={api}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'pipeline' && (
              <PipelineView
                leads={leads}
                onRefresh={fetchData}
                api={api}
              />
            )}

            {activeTab === 'calendar' && (
              <CalendarView
                viewings={viewings}
                properties={properties}
                leads={leads}
                onRefresh={fetchData}
                api={api}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'tasks' && (
              <TasksView
                tasks={tasks}
                onRefresh={fetchData}
                api={api}
              />
            )}

            {activeTab === 'pricing' && <PricingView />}

            {activeTab === 'settings' && <SettingsView onNavigateTab={setActiveTab} />}

            {activeTab === 'docs' && <DocsView onNavigateTab={setActiveTab} />}
          </>
        )}
      </main>

      {/* Mobile Bottom Quick-Navigation Bar */}
      <nav aria-label="Primary mobile" className="mobile-bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-slate-200 dark:border-slate-800/80 px-2 py-1.5 flex items-center justify-around shadow-2xl backdrop-blur-xl">
        {[
          { id: 'dashboard', label: 'Home', icon: BarChart3 },
          { id: 'properties', label: 'Properties', icon: Building2 },
          { id: 'pipeline', label: 'Pipeline', icon: Users2 },
          { id: 'calendar', label: 'Calendar', icon: CalendarDays },
          { id: 'tasks', label: 'Tasks', icon: CheckSquare2 },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-w-16 flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                isActive ? 'text-blue-500 font-bold' : 'text-slate-400 hover:text-slate-200 font-medium'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sign In & Agency Registration Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={() => fetchData()}
      />
    </div>
  );
}

export default function Home() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

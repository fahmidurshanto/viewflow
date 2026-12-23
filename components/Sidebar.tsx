'use client';

import { 
  Building2, 
  CalendarDays, 
  Users2, 
  CheckSquare2, 
  BarChart3, 
  Compass, 
  Settings, 
  Sun, 
  Moon, 
  LogIn, 
  LogOut,
  X,
  CreditCard,
  Clock,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePlanAccess } from '@/hooks/usePlanAccess';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  onOpenAuth: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  theme, 
  toggleTheme,
  onOpenAuth,
  isOpenMobile,
  onCloseMobile
}) => {
  const { user, logout } = useAuth();
  const { isTrial, trialDaysLeft, isTrialExpired } = usePlanAccess();
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'properties', label: 'Properties', icon: Building2 },
    { id: 'pipeline', label: 'Lead Pipeline', icon: Users2 },
    { id: 'calendar', label: 'Viewing Calendar', icon: CalendarDays },
    { id: 'tasks', label: 'Tasks & Follow-ups', icon: CheckSquare2 },
    { id: 'pricing', label: 'Plans & Billing', icon: CreditCard },
    { id: 'settings', label: 'Settings & Integrations', icon: Settings },
    { id: 'docs', label: 'Docs', icon: BookOpen },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 md:hidden transition-opacity duration-300" 
        />
      )}

      {/* Sidebar Container: Fixed drawer on mobile, static on desktop */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-72 md:w-64 glass-panel border-r border-slate-800 flex flex-col justify-between shrink-0 h-screen transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Brand & Mobile Close Button */}
          <div className="p-5 md:p-6 flex items-center justify-between border-b border-slate-800/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0">
                <Compass className="w-6 h-6" style={{ color: '#ffffff' }} />
              </div>
              <div>
                <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:via-indigo-300 dark:to-white bg-clip-text text-transparent">
                  ViewFlow
                </h1>
                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Real Estate CRM</p>
              </div>
            </div>

            {/* Close button for mobile screen */}
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-950 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 md:hidden transition-colors" aria-label="Close navigation menu"
                title="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-3 py-2">
            Main Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  setActiveTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                style={isActive ? { color: '#ffffff', backgroundColor: '#2563eb' } : undefined}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 active-nav-tab'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`}
              >
                <Icon 
                  className="w-4 h-4 shrink-0" 
                  style={{ color: isActive ? '#ffffff' : undefined }}
                />
                <span 
                  className={isActive ? 'text-white font-bold' : ''}
                  style={{ color: isActive ? '#ffffff' : undefined }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Pro Badge, Theme Toggle & User Footer */}
      <div className="p-4 space-y-3">
        {/* Full Switch Theme Segment Control */}
        <div 
          onClick={toggleTheme}
          role="switch"
          aria-checked={theme === 'dark'}
          className="relative w-full p-1 rounded-2xl bg-slate-900/90 border border-slate-700/60 flex items-center cursor-pointer select-none shadow-inner transition-all hover:border-slate-600/80 theme-switch-container"
        >
          {/* Animated Sliding Pill Highlight */}
          <div
            className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-xl transition-all duration-300 ease-out shadow-md theme-switch-pill ${
              theme === 'light'
                ? 'left-1 bg-white text-slate-900 shadow-slate-900/10'
                : 'left-[calc(50%+2px)] bg-blue-600 text-white shadow-blue-600/30'
            }`}
          />

          {/* Light Mode Segment */}
          <div
            className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-xl transition-colors duration-300 ${
              theme === 'light' ? 'switch-active-light text-slate-900 font-bold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sun className={`w-4 h-4 transition-transform duration-300 ${theme === 'light' ? 'text-amber-500 scale-110 rotate-12' : 'text-slate-400'}`} />
            <span>Light</span>
          </div>

          {/* Dark Mode Segment */}
          <div
            className={`relative z-10 flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-xl transition-colors duration-300 ${
              theme === 'dark' ? 'text-white font-bold' : 'switch-inactive-dark text-slate-400 hover:text-slate-200'
            }`}
          >
            <Moon className={`w-4 h-4 transition-transform duration-300 ${theme === 'dark' ? 'text-white scale-110 -rotate-12' : 'text-slate-400'}`} />
            <span>Dark</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800/70">
          {user ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 px-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-xs text-white shadow-sm shrink-0">
                  {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="text-left overflow-hidden flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-200 truncate">{user.name}</span>
                    {isTrial ? (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5 text-amber-400" />
                        {isTrialExpired ? 'Expired' : `${trialDaysLeft}d Trial`}
                      </span>
                    ) : (
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30 shrink-0">
                        {user.subscriptionPlan || 'Growth'}
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user.agencyName || user.email}</div>
                </div>
              </div>

              {/* Free Trial Banner / CTA if in trial */}
              {isTrial && (
                <div 
                  onClick={() => setActiveTab('pricing')}
                  className="mx-1 p-2 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 flex items-center justify-between cursor-pointer hover:border-amber-400/50 transition-all group"
                >
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-semibold text-amber-300">
                      {isTrialExpired ? 'Trial Expired' : `${trialDaysLeft} Days Left in Trial`}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-amber-400 group-hover:underline">
                    Upgrade
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1 px-1">
                <button
                  onClick={onOpenAuth}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-blue-400" />
                  <span>Switch</span>
                </button>
                <button
                  onClick={async () => {
                    await logout();
                    window.location.reload();
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-medium border border-rose-500/20 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-1 space-y-2">
              <div className="text-[11px] text-slate-400 text-center">
                Operating in Demo Mode
              </div>
              <button
                onClick={onOpenAuth}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Agent Sign In / Register</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
    </>
  );
};

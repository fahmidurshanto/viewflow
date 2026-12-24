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
  BookOpen
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import { useModalFocus } from '@/hooks/useModalFocus';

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
  // Mobile drawer: Escape closes, Tab is trapped, focus returns to the opener.
  const asideRef = useModalFocus<HTMLElement>(!!isOpenMobile, onCloseMobile);

  const navGroups = [
    {
      label: 'Workspace',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
        { id: 'properties', label: 'Properties', icon: Building2 },
        { id: 'pipeline', label: 'Lead Pipeline', icon: Users2 },
        { id: 'calendar', label: 'Viewing Calendar', icon: CalendarDays },
        { id: 'tasks', label: 'Tasks & Follow-ups', icon: CheckSquare2 },
      ],
    },
    {
      label: 'Manage',
      items: [
        { id: 'pricing', label: 'Plans & Billing', icon: CreditCard },
        { id: 'settings', label: 'Settings', icon: Settings },
        { id: 'docs', label: 'Docs', icon: BookOpen },
      ],
    },
  ];

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={theme === 'dark'}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-[#94a3b8] dark:hover:bg-white/5 dark:hover:text-white"
    >
      {theme === 'dark' ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div
          aria-hidden="true"
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 md:hidden transition-opacity duration-300"
        />
      )}

      {/* Sidebar: fixed drawer on mobile, sticky full-height rail on desktop */}
      <aside
        ref={asideRef}
        aria-label="Primary"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 shrink-0 flex-col border-r border-[#e2e8f0] glass-panel transition-[transform,visibility] duration-300 ease-in-out dark:border-white/10 md:sticky md:top-0 md:h-dvh md:w-64 md:translate-x-0 md:visible ${
          isOpenMobile ? 'visible translate-x-0 shadow-2xl' : 'invisible -translate-x-full'
        }`}
      >
        {/* Brand & Mobile Close Button */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#e2e8f0] px-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#2563eb]">
              <Compass className="h-5 w-5" style={{ color: '#ffffff' }} aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <div className="text-base font-bold tracking-tight text-[#0f172a] dark:text-white">
                ViewFlow
              </div>
              <div className="text-xs font-medium text-[#64748b] dark:text-[#94a3b8]">
                Real Estate CRM
              </div>
            </div>
          </div>

          {/* Close button for mobile screen */}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-[#94a3b8] dark:hover:bg-white/5 dark:hover:text-white md:hidden"
              aria-label="Close navigation menu"
              title="Close Menu"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Navigation — scrolls on short viewports so the footer stays reachable */}
        <nav aria-label="Primary" className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {navGroups.map((group, groupIndex) => (
            <div key={group.label} className={groupIndex > 0 ? 'mt-6' : undefined}>
              <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b] dark:text-[#94a3b8]">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => {
                        setActiveTab(item.id);
                        if (onCloseMobile) onCloseMobile();
                      }}
                      className={`flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${
                        isActive
                          ? 'bg-[#eff6ff] font-semibold text-[#1d4ed8] dark:bg-blue-500/15 dark:text-[#93c5fd]'
                          : 'font-medium text-[#475569] hover:bg-[#f1f5f9] hover:text-[#0f172a] dark:text-[#94a3b8] dark:hover:bg-white/5 dark:hover:text-white'
                      }`}
                    >
                      <span className="flex w-5 shrink-0 items-center justify-center" aria-hidden="true">
                        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Trial, user & account footer */}
        <div className="shrink-0 border-t border-[#e2e8f0] px-4 py-3 dark:border-white/10">
          {user ? (
            <div>
              {/* Quiet trial row */}
              {isTrial && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('pricing');
                    if (onCloseMobile) onCloseMobile();
                  }}
                  className="mb-2 flex min-h-10 w-full items-center gap-2 rounded-[10px] border border-amber-200 bg-amber-50 px-2.5 text-left transition-colors hover:border-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-amber-500/25 dark:bg-amber-500/10 dark:hover:border-amber-500/40"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                  <span className="truncate text-xs font-medium text-amber-800 dark:text-amber-300">
                    {isTrialExpired ? 'Trial expired' : `${trialDaysLeft} days left in trial`}
                  </span>
                  <span className="ml-auto shrink-0 text-xs font-semibold text-amber-700 dark:text-amber-400">
                    Upgrade
                  </span>
                </button>
              )}

              {/* User row with theme toggle */}
              <div className="flex items-center gap-2.5 py-1">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563eb] text-xs font-semibold text-white"
                  aria-hidden="true"
                >
                  {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[13px] font-semibold text-[#0f172a] dark:text-slate-100">
                      {user.name}
                    </span>
                    {isTrial ? null : (
                      <span className="shrink-0 rounded-md border border-blue-200 bg-blue-50 px-1.5 py-px text-[10px] font-semibold text-blue-700 dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300">
                        {user.subscriptionPlan || 'Growth'}
                      </span>
                    )}
                  </div>
                  <div className="truncate text-xs text-[#64748b] dark:text-[#94a3b8]">
                    {user.agencyName || user.email}
                  </div>
                </div>
                {themeButton}
              </div>

              {/* Account actions — full-width rows, single line */}
              <div className="mt-1">
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="flex h-10 w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 dark:text-[#94a3b8] dark:hover:bg-white/5 dark:hover:text-white"
                >
                  <span className="flex w-5 shrink-0 items-center justify-center" aria-hidden="true">
                    <LogIn className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>
                  Switch account
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    window.location.reload();
                  }}
                  className="flex h-10 w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-2 text-sm font-medium text-[#be123c] transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500 dark:text-[#fb7185] dark:hover:bg-rose-500/10"
                >
                  <span className="flex w-5 shrink-0 items-center justify-center" aria-hidden="true">
                    <LogOut className="h-[18px] w-[18px]" strokeWidth={2} />
                  </span>
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center py-1">
                <span className="text-xs font-medium text-[#64748b] dark:text-[#94a3b8]">
                  Operating in Demo Mode
                </span>
                {themeButton}
              </div>
              <button
                type="button"
                onClick={onOpenAuth}
                className="mt-1 flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Agent Sign In / Register</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

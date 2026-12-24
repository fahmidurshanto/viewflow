'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Building2,
  Users2,
  CalendarDays,
  CheckSquare2,
  CreditCard,
  Settings,
  Sparkles,
  ShieldCheck,
  Zap,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Search,
  CheckCircle2,
  HelpCircle,
  Clock,
  Layers,
  Share2
} from 'lucide-react';

interface DocsViewProps {
  onNavigateTab?: (tab: string) => void;
}

export const DocsView: React.FC<DocsViewProps> = ({ onNavigateTab }) => {
  const [activeSection, setActiveSection] = useState<string>('getting-started');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const sections = [
    { id: 'getting-started', label: 'Quick Start Flow', icon: Zap },
    { id: 'properties', label: 'Properties & Quotas', icon: Building2 },
    { id: 'pipeline', label: 'Lead Kanban Pipeline', icon: Users2 },
    { id: 'calendar', label: 'Viewing Calendar & Guard', icon: CalendarDays },
    { id: 'tasks', label: 'Tasks & Reminders', icon: CheckSquare2 },
    { id: 'billing', label: 'Plans & Stripe Billing', icon: CreditCard },
    { id: 'integrations', label: 'Email & WhatsApp Setup', icon: Settings },
    { id: 'faqs', label: 'Frequently Asked Questions', icon: HelpCircle }
  ];

  const filteredSections = sections.filter((s) =>
    s.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-6xl pb-12">
      {/* Hero Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-purple-600/10 border border-blue-500/20 backdrop-blur-md relative overflow-hidden shadow-sm">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Interactive Guide & Documentation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How ViewFlow Works
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
            Master the core workflows of ViewFlow Real Estate CRM. Learn how to manage properties, streamline buyer leads through the Kanban board, and check tours for double-bookings before they are confirmed.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mt-6 max-w-md relative z-10">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search guides, features, workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Sidebar Navigator + Documentation Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 glass-card p-2 sm:p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-1 sticky top-6 shadow-sm">
          <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            Guide Sections
          </div>
          {filteredSections.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{sec.label}</span>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 opacity-60 ${isActive ? 'text-white' : ''}`} />
              </button>
            );
          })}
        </div>

        {/* Content Panel */}
        <div className="lg:col-span-3 space-y-6">
          {/* SECTION 1: QUICK START FLOW */}
          {activeSection === 'getting-started' && (
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" />
                  <span>4-Step Quick Start Workflow</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  From listing your first home to closing a deal.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Add Property Listing</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Upload photos (stored in your own Cloudinary account when its credentials are configured on the server), set pricing, and choose status (Sale or Rent). Images are stored as uploaded — no automatic optimization is applied.
                  </p>
                  {onNavigateTab && (
                    <button
                      onClick={() => onNavigateTab('properties')}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 pt-1"
                    >
                      <span>Go to Properties</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                    2
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Share Self-Booking Portal</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Copy the public booking link for any property. Prospective buyers can select viewing slots on their phone or desktop.
                  </p>
                  <div className="text-[11px] font-mono bg-white dark:bg-slate-900 px-2 py-1 rounded border border-slate-200 dark:border-slate-800 text-slate-500">
                    /book/[propertyId]
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-600/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-xs">
                    3
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Track Kanban Progression</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Booked buyers automatically appear under "Viewing Scheduled". Drag cards to "Offer Made" and "Closed Deal" as deals progress.
                  </p>
                  {onNavigateTab && (
                    <button
                      onClick={() => onNavigateTab('pipeline')}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 pt-1"
                    >
                      <span>Open Lead Pipeline</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 space-y-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                    4
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Automated Client Reminders</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    The background scheduler checks every 5 minutes and sends email and WhatsApp reminders for viewings starting within your agency reminder lead time (Settings → Notifications; 2 hours by default) — live delivery requires your own email/WhatsApp provider credentials configured on the server (see Email & WhatsApp Setup); without them, reminders are only logged as simulated.
                  </p>
                  {onNavigateTab && (
                    <button
                      onClick={() => onNavigateTab('calendar')}
                      className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 pt-1"
                    >
                      <span>View Calendar</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: PROPERTIES & QUOTAS */}
          {activeSection === 'properties' && (
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-blue-500" />
                  <span>Property Listings & Tier Limits</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  How property listings, quotas, and exports work in ViewFlow.
                </p>
              </div>

              <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
                <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-slate-800/50 border border-blue-200/80 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-500" />
                    <span>Listing Allowance by Subscription Tier</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc list-inside">
                    <li><strong>Starter Plan:</strong> Up to 15 property listings. The quota banner on the Properties page shows how many of the 15 you have used.</li>
                    <li><strong>Growth Agency Plan:</strong> Unlimited property listings.</li>
                    <li><strong>Enterprise Plan:</strong> Unlimited listings + all Growth features.</li>
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <h5 className="font-bold text-xs uppercase text-slate-400">Reports & Exporting</h5>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      On Growth and Enterprise, download the property inventory via <strong>Export CSV</strong>, or open a printable report via <strong>Print-to-PDF</strong> and use your browser print dialog to save it as a PDF — it is not a direct PDF download. Lead pipeline CSV and printable exports are available on every plan.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <h5 className="font-bold text-xs uppercase text-slate-400">Public Booking URL</h5>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                      Click the external link icon on any property card to open the client self-booking page, or copy the link directly into your WhatsApp / Email messages.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: LEAD KANBAN PIPELINE */}
          {activeSection === 'pipeline' && (
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users2 className="w-5 h-5 text-indigo-500" />
                  <span>Lead Pipeline & Kanban Stages</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Manage inquiries and deals with drag-and-drop ease.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { stage: '1. New Enquiries', desc: 'Inquiries submitted through client booking forms or manually added by agents.' },
                  { stage: '2. Contacted', desc: 'Agent has reached out via phone, WhatsApp, or email to qualify buyer interest.' },
                  { stage: '3. Viewing Scheduled', desc: 'A tour date and time slot has been set on the calendar.' },
                  { stage: '4. Offer Made', desc: 'The buyer has made a formal price proposal on the property.' },
                  { stage: '5. Closed Deal', desc: 'The deal is completed.' }
                ].map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-xs text-slate-900 dark:text-white">{item.stage}: </span>
                      <span className="text-xs text-slate-600 dark:text-slate-400">{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 4: CALENDAR & COLLISION GUARD */}
          {activeSection === 'calendar' && (
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-blue-500" />
                  <span>Viewing Calendar & Collision Detection</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  How ViewFlow checks new bookings against existing appointments.
                </p>
              </div>

              <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  Real estate tours often suffer from overlapping bookings, so ViewFlow checks each new booking before confirming it:
                </p>
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 space-y-1">
                  <div className="font-bold text-xs flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>How the Double-Booking Check Works:</span>
                  </div>
                  <p>
                    When an agent or client submits a booking, the API compares it with existing scheduled/confirmed viewings for the same property. If the times overlap, the booking is rejected and the person is asked to choose another slot. No slot is held or locked while the booking form is still open, so a slot shown as available can be taken by someone else first.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 5: TASKS & REMINDERS */}
          {activeSection === 'tasks' && (
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckSquare2 className="w-5 h-5 text-emerald-500" />
                  <span>Tasks, Priorities & Due Dates</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Stay on top of paperwork, title deeds, and client follow-ups.
                </p>
              </div>

              <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <p>
                  The Tasks system links directly to leads and property listings. You can organize tasks by:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 font-medium">
                    🔴 High Priority (Immediate action today)
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 font-medium">
                    🟡 Medium Priority (Follow-ups & docs)
                  </div>
                  <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-medium">
                    🔵 Low Priority (General reminders)
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 6: PLANS & STRIPE BILLING */}
          {activeSection === 'billing' && (
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-purple-500" />
                  <span>Plans, Billing & Stripe Portal</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Stripe Checkout subscriptions and the Stripe customer billing portal.
                </p>
              </div>

              <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Stripe Checkout</h4>
                  <p>
                    Select any package (Starter, Growth, or Enterprise) on the Plans page. You are redirected to Stripe's hosted checkout page. Which payment methods appear there (cards, and wallets such as Google Pay or Apple Pay where enabled) depends on the Stripe account configuration and the buyer's device — ViewFlow does not enable specific methods itself.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Customer Billing Portal</h4>
                  <p>
                    After a first payment, subscribers can click <strong>"Manage billing, invoices & cards"</strong> on the Plans page to open the Stripe customer portal, where invoices/receipts, payment-method updates and cancellation are available subject to the Stripe portal configuration. Existing subscribers cannot start a second checkout (the server blocks it to prevent double billing) — plan changes and cancellation go through the portal, and ViewFlow itself does not prorate plan changes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 7: EMAIL & WHATSAPP SETUP */}
          {activeSection === 'integrations' && (
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Settings className="w-5 h-5 text-slate-400" />
                  <span>Email & WhatsApp Notifications Setup</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Optional notification channels for tour confirmations and reminders. Both need your own provider credentials on the server — without them, messages are only simulated in the server log.
                </p>
              </div>

              <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
                <div className="p-4 rounded-2xl bg-blue-50/80 dark:bg-slate-800/50 border border-blue-200/80 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Email via Gmail SMTP (optional)</h4>
                  <p>
                    Set GMAIL_USER and GMAIL_APP_PASSWORD (a Google App Password, which requires 2-Step Verification on the Google account) in the server .env file. Sending uses your own Gmail account and is subject to Google sending limits. Without these credentials, emails are simulated and only written to the server log.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-slate-800/50 border border-emerald-200/80 dark:border-slate-700 space-y-2">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">WhatsApp via Meta Cloud API (optional)</h4>
                  <p>
                    Create your own Meta app with a WhatsApp Business number, then set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID in the server .env file (optionally WHATSAPP_PHONE, WHATSAPP_TEMPLATE_NAME and WHATSAPP_TEMPLATE_LANG). Meta pricing, message-template approval and 24-hour customer-service window rules apply. Without these credentials, WhatsApp alerts are simulated and only written to the server log — no live message is sent.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 8: FAQS */}
          {activeSection === 'faqs' && (
            <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 space-y-6 shadow-sm">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-blue-500" />
                  <span>Frequently Asked Questions</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Quick answers to common questions about ViewFlow.
                </p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                    Can prospective clients book tours without creating an account?
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    Yes! The public property booking page (`/book/[propertyId]`) allows any prospective buyer to select an available time and submit contact info without needing a login.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                    What happens when my 30-day free trial expires?
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    Your existing data stays in place. Adding new properties is blocked until you select a subscription tier, and plan-gated features (such as WhatsApp alerts and property/calendar exports) switch off.
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                    How do I switch between Light and Dark themes?
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                    Click the "Light / Dark" toggle at the bottom of the left sidebar navigation menu anytime to switch themes.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


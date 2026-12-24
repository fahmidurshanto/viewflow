'use client';

import React, { useEffect, useState } from 'react';
import {
  Mail,
  MessageCircle,
  ShieldCheck,
  Save,
  CheckCircle,
  Send,
  Building,
  Phone,
  Clock,
  Sparkles,
  BellRing,
  FileSignature,
  RotateCcw,
  AlertTriangle,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getTemplateTokens } from '@/lib/templateTokens';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import { UpgradeModal } from '@/components/UpgradeModal';

interface SettingsViewProps {
  onNavigateTab?: (tab: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onNavigateTab }) => {
  const { canAccess, userPlan } = usePlanAccess();
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalInfo, setUpgradeModalInfo] = useState<{
    title: string;
    description: string;
    requiredPlan?: 'Growth' | 'Enterprise';
  }>({
    title: 'Feature Locked',
    description: 'Upgrade your subscription to use this feature.'
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [saved, setSaved] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // User-facing business preferences
  const [config, setConfig] = useState({
    agencyName: 'ViewFlow Premier Real Estate',
    agentEmail: '',
    agentPhone: '',
    emailSignature: 'Best regards,\nYour ViewFlow Property Concierge Team',
    enableEmailConfirmation: true,
    enableEmailReminder: true,
    enableWhatsAppReminder: true,
    reminderHoursBefore: 2,
    autoPromoteLeadOnBooking: true,
    emailReminderSubject: 'Reminder: Upcoming Viewing for {propertyTitle} at {viewingTime}',
    emailReminderBody: `Dear {clientName},

This is a friendly reminder that your private property viewing is scheduled for {viewingDate} at {viewingTime}.

Viewing Details:
• Property: {propertyTitle}
• Date: {viewingDate}
• Time: {viewingTime} ({duration})
• Location: {location}

If you need to reschedule or have any questions ahead of time, please reply directly to this email or call {agentPhone}.

{emailSignature}`,
    whatsappReminderBody: 'Hi {clientName}! Friendly reminder from {agencyName}: your property viewing for "{propertyTitle}" is on {viewingDate} at {viewingTime}. Location: {location}. See you there!'
  });

  const [activeTemplateTab, setActiveTemplateTab] = useState<'email' | 'whatsapp'>('email');

  // Test states
  const [testEmailAddress, setTestEmailAddress] = useState<string>('');
  const [testPhoneNumber, setTestPhoneNumber] = useState<string>('');
  const [testingEmail, setTestingEmail] = useState<boolean>(false);
  const [testingWhatsApp, setTestingWhatsApp] = useState<boolean>(false);
  const [emailTestResult, setEmailTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [whatsAppTestResult, setWhatsAppTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Available Placeholders (see lib/templateTokens.ts)
  const placeholders = getTemplateTokens(config);

  // Helper to render live preview string
  const renderPreview = (text: string) => {
    let result = text || '';
    placeholders.forEach((p) => {
      result = result.replaceAll(p.token, p.sample);
    });
    return result;
  };

  // Helper to insert placeholder at cursor or append
  const insertPlaceholder = (token: string, field: 'emailReminderSubject' | 'emailReminderBody' | 'whatsappReminderBody') => {
    setConfig((prev) => ({
      ...prev,
      [field]: prev[field] ? `${prev[field]} ${token}` : token
    }));
    toast.info(`Inserted placeholder: ${token}`);
  };

  // Reset templates to defaults
  const handleResetTemplateDefaults = () => {
    setConfig((prev) => ({
      ...prev,
      emailReminderSubject: 'Reminder: Upcoming Viewing for {propertyTitle} at {viewingTime}',
      emailReminderBody: `Dear {clientName},

This is a friendly reminder that your private property viewing is scheduled for {viewingDate} at {viewingTime}.

Viewing Details:
• Property: {propertyTitle}
• Date: {viewingDate}
• Time: {viewingTime} ({duration})
• Location: {location}

If you need to reschedule or have any questions ahead of time, please reply directly to this email or call {agentPhone}.

{emailSignature}`,
      whatsappReminderBody: 'Hi {clientName}! Friendly reminder from {agencyName}: your property viewing for "{propertyTitle}" is on {viewingDate} at {viewingTime}. Location: {location}. See you there!'
    }));
    toast.success('Reset reminder templates to defaults!');
  };

  // Load existing settings on mount
  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const data = await api.getSettings();
        if (data && !data.error) {
          setConfig({
            agencyName: data.agencyName || 'ViewFlow Premier Real Estate',
            agentEmail: data.agentEmail || '',
            agentPhone: data.agentPhone || '',
            emailSignature: data.emailSignature || 'Best regards,\nYour ViewFlow Property Concierge Team',
            enableEmailConfirmation: data.enableEmailConfirmation !== false,
            enableEmailReminder: data.enableEmailReminder !== false,
            enableWhatsAppReminder: data.enableWhatsAppReminder !== false,
            reminderHoursBefore: data.reminderHoursBefore || 2,
            autoPromoteLeadOnBooking: data.autoPromoteLeadOnBooking !== false,
            emailReminderSubject: data.emailReminderSubject || 'Reminder: Upcoming Viewing for {propertyTitle} at {viewingTime}',
            emailReminderBody: data.emailReminderBody || `Dear {clientName},

This is a friendly reminder that your private property viewing is scheduled for {viewingDate} at {viewingTime}.

Viewing Details:
• Property: {propertyTitle}
• Date: {viewingDate}
• Time: {viewingTime} ({duration})
• Location: {location}

If you need to reschedule or have any questions ahead of time, please reply directly to this email or call {agentPhone}.

{emailSignature}`,
            whatsappReminderBody: data.whatsappReminderBody || 'Hi {clientName}! Friendly reminder from {agencyName}: your property viewing for "{propertyTitle}" is on {viewingDate} at {viewingTime}. Location: {location}. See you there!'
          });
          setTestEmailAddress(data.agentEmail || '');
          setTestPhoneNumber(data.agentPhone || '');
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  // Save Settings
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSettings(config);
      setSaved(true);
      toast.success('Preferences saved successfully!');
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      console.error('Failed to save settings:', err);
      toast.error(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // Test Email
  const handleTestEmail = async () => {
    setTestingEmail(true);
    setEmailTestResult(null);
    try {
      const res = await api.testEmail(testEmailAddress || config.agentEmail);
      if (res.success) {
        setEmailTestResult({
          success: true,
          message: res.simulated
            ? '✓ Email simulated — no live message sent. Add GMAIL_USER & GMAIL_APP_PASSWORD in the server .env for real delivery.'
            : '✓ Real email sent successfully to your inbox via Gmail SMTP!'
        });
      } else {
        setEmailTestResult({
          success: false,
          message: res.error || 'Failed to dispatch test email.'
        });
      }
    } catch (err: any) {
      setEmailTestResult({
        success: false,
        message: err.message || 'Error triggering test email.'
      });
    } finally {
      setTestingEmail(false);
    }
  };

  // Test WhatsApp
  const handleTestWhatsApp = async () => {
    setTestingWhatsApp(true);
    setWhatsAppTestResult(null);
    try {
      const res = await api.testWhatsApp(testPhoneNumber || config.agentPhone);
      if (res.success) {
        setWhatsAppTestResult({
          success: true,
          message: res.simulated
            ? '✓ WhatsApp message simulated — no live message sent. Add WHATSAPP_ACCESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID in the server .env for real delivery.'
            : '✓ Real WhatsApp notification dispatched directly to mobile!'
        });
      } else {
        setWhatsAppTestResult({
          success: false,
          message: res.error || 'Failed to send WhatsApp message.'
        });
      }
    } catch (err: any) {
      setWhatsAppTestResult({
        success: false,
        message: err.message || 'Error triggering WhatsApp message.'
      });
    } finally {
      setTestingWhatsApp(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400 text-sm gap-2">
        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <span>Loading settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">

      <form onSubmit={handleSave} className="space-y-6 pb-24">
        {/* Section navigation */}
        <nav aria-label="Settings sections" className="fixed top-16 md:top-4 left-3 right-3 md:left-72 md:right-8 z-30 px-2 py-2 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow-lg backdrop-blur-md rounded-2xl max-w-4xl">
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {[
              { id: 'settings-branding', label: 'Branding' },
              { id: 'settings-notifications', label: 'Notifications' },
              { id: 'settings-templates', label: 'Templates' },
              { id: 'settings-test', label: 'Test delivery' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                className="min-h-10 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>
        <div aria-hidden="true" className="h-14" />

        {/* 1. Agency & Agent Branding */}
        <section id="settings-branding" className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4 scroll-mt-36 md:scroll-mt-24">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <Building className="w-5 h-5 text-blue-400" />
            <h3 className="font-bold text-base text-slate-950 dark:text-white">Agency & Agent Branding</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Agency Name</label>
              <input
                type="text"
                required
                value={config.agencyName}
                onChange={(e) => setConfig({ ...config, agencyName: e.target.value })}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Agent Email Address</label>
              <input
                type="email"
                required
                value={config.agentEmail}
                onChange={(e) => setConfig({ ...config, agentEmail: e.target.value })}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Agent Phone / WhatsApp</label>
              <input
                type="tel"
                value={config.agentPhone}
                onChange={(e) => setConfig({ ...config, agentPhone: e.target.value })}
                className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1 flex items-center gap-1.5">
              <FileSignature className="w-3.5 h-3.5 text-blue-400" />
              Email Signature (Appended to all client emails)
            </label>
            <textarea
              rows={2}
              value={config.emailSignature}
              onChange={(e) => setConfig({ ...config, emailSignature: e.target.value })}
              className="w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </section>

        {/* 2. Automated Messaging Preferences (Simple Friendly Toggles) */}
        <section id="settings-notifications" className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4 scroll-mt-36 md:scroll-mt-24">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <BellRing className="w-5 h-5 text-indigo-400" />
              <div>
                <h3 className="font-bold text-base text-slate-950 dark:text-white">Client Notification Rules</h3>
                <p className="text-xs text-slate-400">Choose which client messages are sent, and when. Live delivery needs your provider credentials on the server; without them, messages are only logged as simulated.</p>
              </div>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 flex items-center gap-1.5 shrink-0">
              <Sparkles className="w-3 h-3" /> Email & WhatsApp
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {/* Toggle 1: Email Confirmation */}
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 hover:bg-slate-800/70 transition-colors cursor-pointer">
              <div className="space-y-0.5 pr-4">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-400" />
                  Booking Email Confirmation
                </div>
                <div className="text-xs text-slate-400">
                  A confirmation email is attempted as soon as a client books a slot from your link. Live delivery needs Gmail SMTP credentials on the server; without them, the email is only logged as simulated.
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.enableEmailConfirmation}
                onChange={(e) => setConfig({ ...config, enableEmailConfirmation: e.target.checked })}
                className="appearance-none relative w-11 h-6 shrink-0 rounded-full bg-slate-300 dark:bg-slate-700 cursor-pointer transition-colors checked:bg-blue-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow after:transition-transform checked:after:translate-x-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
            </label>

            {/* Toggle 2: Email Reminder */}
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 hover:bg-slate-800/70 transition-colors cursor-pointer">
              <div className="space-y-0.5 pr-4">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  Pre-Viewing Email Reminder
                </div>
                <div className="text-xs text-slate-400">
                  The reminder scheduler checks every 5 minutes and sends an email reminder once a viewing is within your reminder lead time below. Live delivery needs Gmail SMTP credentials on the server; without them, reminders are only logged as simulated.
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.enableEmailReminder}
                onChange={(e) => setConfig({ ...config, enableEmailReminder: e.target.checked })}
                className="appearance-none relative w-11 h-6 shrink-0 rounded-full bg-slate-300 dark:bg-slate-700 cursor-pointer transition-colors checked:bg-blue-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow after:transition-transform checked:after:translate-x-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
            </label>

            {/* Toggle 3: WhatsApp Alert */}
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 hover:bg-slate-800/70 transition-colors cursor-pointer">
              <div className="space-y-0.5 pr-4">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  WhatsApp Viewing Reminders
                </div>
                <div className="text-xs text-slate-400">
                  The reminder scheduler checks every 5 minutes and sends a WhatsApp reminder through the Meta WhatsApp Cloud API once a viewing is within your reminder lead time below, when WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID are configured on the server; without them, reminders are only logged as simulated.
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.enableWhatsAppReminder}
                onChange={(e) => setConfig({ ...config, enableWhatsAppReminder: e.target.checked })}
                className="appearance-none relative w-11 h-6 shrink-0 rounded-full bg-slate-300 dark:bg-slate-700 cursor-pointer transition-colors checked:bg-emerald-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow after:transition-transform checked:after:translate-x-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
            </label>

            {/* Toggle 4: Auto-promote Leads */}
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 hover:bg-slate-800/70 transition-colors cursor-pointer">
              <div className="space-y-0.5 pr-4">
                <div className="text-sm font-semibold text-white">
                  Auto-Advance Pipeline Stage to "Viewing"
                </div>
                <div className="text-xs text-slate-400">
                  Leads in New Enquiries or Contacted move to the Viewing Scheduled column when a viewing is booked for them.
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.autoPromoteLeadOnBooking}
                onChange={(e) => setConfig({ ...config, autoPromoteLeadOnBooking: e.target.checked })}
                className="appearance-none relative w-11 h-6 shrink-0 rounded-full bg-slate-300 dark:bg-slate-700 cursor-pointer transition-colors checked:bg-blue-600 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:shadow after:transition-transform checked:after:translate-x-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
            </label>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Dispatch Reminder Window
            </label>
            <select
              value={config.reminderHoursBefore}
              onChange={(e) => setConfig({ ...config, reminderHoursBefore: Number(e.target.value) })}
              className="w-full sm:w-96 max-w-full bg-slate-800/80 border border-slate-700 rounded-xl px-3.5 py-2.5 min-h-11 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value={0.25}>15 minutes before viewing</option>
              <option value={0.5}>30 minutes before viewing</option>
              <option value={1}>1 hour before viewing</option>
              <option value={2}>2 hours before (recommended)</option>
              <option value={4}>4 hours before viewing</option>
              <option value={12}>12 hours before viewing</option>
              <option value={24}>24 hours before viewing</option>
              <option value={48}>48 hours before viewing</option>
              <option value={72}>72 hours (3 days) before viewing</option>
              <option value={168}>168 hours (7 days) before viewing</option>
            </select>
          </div>
        </section>

        {/* 3. Custom Reminder Templates (Email & WhatsApp with Placeholders) */}
        <section id="settings-templates" className="glass-panel p-4 sm:p-6 rounded-2xl space-y-5 scroll-mt-36 md:scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="font-bold text-base text-slate-950 dark:text-white">Custom Reminder Templates</h3>
                <p className="text-xs text-slate-400">Personalize pre-viewing notifications with dynamic client & property placeholders</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetTemplateDefaults}
                className="text-xs text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Defaults
              </button>
            </div>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <button
              type="button"
              onClick={() => setActiveTemplateTab('email')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTemplateTab === 'email'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              Email Template
            </button>
            <button
              type="button"
              onClick={() => {
                if (!canAccess('allowWhatsApp')) {
                  setUpgradeModalInfo({
                    title: 'WhatsApp Reminders Locked',
                    description: 'WhatsApp viewing reminders (via Meta Cloud API, with your own credentials configured on the server) are available on Growth and Enterprise plans.',
                    requiredPlan: 'Growth'
                  });
                  setUpgradeModalOpen(true);
                  return;
                }
                setActiveTemplateTab('whatsapp');
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                activeTemplateTab === 'whatsapp'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {!canAccess('allowWhatsApp') ? (
                <Lock className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <MessageCircle className="w-3.5 h-3.5" />
              )}
              <span>WhatsApp Template</span>
              {!canAccess('allowWhatsApp') && (
                <span className="text-[10px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded font-medium">Growth</span>
              )}
            </button>
          </div>

          {/* Clickable Dynamic Placeholder Chips */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                Click any placeholder to insert into {activeTemplateTab === 'email' ? 'email body' : 'message'}:
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {placeholders.map((p) => (
                <button
                  key={p.token}
                  type="button"
                  onClick={() =>
                    insertPlaceholder(
                      p.token,
                      activeTemplateTab === 'email' ? 'emailReminderBody' : 'whatsappReminderBody'
                    )
                  }
                  className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-800/80 hover:bg-blue-600/20 hover:border-blue-500/40 border border-slate-700 text-slate-300 hover:text-blue-300 transition-all flex items-center gap-1 cursor-pointer"
                  title={`Sample: ${p.sample}`}
                >
                  <span className="text-blue-400 font-bold">+</span>
                  {p.token}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content: Email Template */}
          {activeTemplateTab === 'email' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-slate-300">Email Subject Line</label>
                    <button
                      type="button"
                      onClick={() => insertPlaceholder('{propertyTitle}', 'emailReminderSubject')}
                      className="text-[10px] text-blue-400 hover:underline cursor-pointer"
                    >
                      + Insert Property Title
                    </button>
                  </div>
                  <input
                    type="text"
                    value={config.emailReminderSubject}
                    onChange={(e) => setConfig({ ...config, emailReminderSubject: e.target.value })}
                    className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    placeholder="e.g. Reminder: Property Viewing for {propertyTitle} at {viewingTime}"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Email Message Body (Plain text or markdown spacing)
                  </label>
                  <textarea
                    rows={10}
                    value={config.emailReminderBody}
                    onChange={(e) => setConfig({ ...config, emailReminderBody: e.target.value })}
                    className="w-full bg-slate-800/90 border border-slate-700 rounded-xl p-3 text-xs text-white font-mono leading-relaxed focus:outline-none focus:border-blue-500"
                    placeholder="Type your message with {clientName}, {propertyTitle}, etc."
                  />
                </div>
              </div>

              {/* Real-time Email Preview Card */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-400" />
                    Live Preview (Rendered Client View)
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Simulated Data</span>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3 shadow-inner">
                  <div className="border-b border-slate-800 pb-2">
                    <div className="text-[11px] text-slate-400">Subject:</div>
                    <div className="text-xs font-semibold text-white mt-0.5">
                      {renderPreview(config.emailReminderSubject)}
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-white text-slate-800 text-xs shadow-sm space-y-3 font-sans">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <span className="font-bold text-blue-600 text-[11px]">
                        {config.agencyName || 'ViewFlow Premier Real Estate'}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[9px] font-semibold bg-blue-50 text-blue-600">
                        Viewing Reminder
                      </span>
                    </div>

                    <div className="whitespace-pre-line leading-relaxed text-slate-700 text-xs">
                      {renderPreview(config.emailReminderBody)}
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] space-y-1">
                      <div className="text-slate-900 font-semibold">Scheduled Appointment:</div>
                      <div className="text-slate-600">Wed, Oct 22 at 10:00 AM (45 mins)</div>
                      <div className="text-slate-500 text-[10px]">124 Marina Blvd, Miami, FL</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content: WhatsApp Template */}
          {activeTemplateTab === 'whatsapp' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    WhatsApp Message Text
                  </label>
                  <textarea
                    rows={6}
                    value={config.whatsappReminderBody}
                    onChange={(e) => setConfig({ ...config, whatsappReminderBody: e.target.value })}
                    className="w-full bg-slate-800/90 border border-slate-700 rounded-xl p-3 text-xs text-white font-mono leading-relaxed focus:outline-none focus:border-emerald-500"
                    placeholder="Type your WhatsApp notification template..."
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Tip: WhatsApp messages are most effective when kept under 2-3 sentences.
                  </p>
                </div>
              </div>

              {/* Real-time WhatsApp Preview Card */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Live WhatsApp Bubble Preview
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Mobile View</span>
                </div>

                <div className="whatsapp-preview-container p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="whatsapp-preview-bubble max-w-[88%] ml-auto bg-emerald-950/90 border border-emerald-700/50 p-3.5 rounded-2xl rounded-tr-sm shadow-lg space-y-1.5">
                    <p className="whatsapp-preview-text whitespace-pre-line leading-relaxed text-[12px] text-white font-sans" style={{ color: '#ffffff' }}>
                      {renderPreview(config.whatsappReminderBody)}
                    </p>
                    <div className="whatsapp-preview-time text-[10px] text-emerald-300 font-mono text-right flex items-center justify-end gap-1 mt-1" style={{ color: '#6ee7b7' }}>
                      <span>10:00 AM</span>
                      <span className="text-emerald-400 font-bold">✓✓</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 4. Notification Test Center */}
        <section id="settings-test" className="glass-panel p-4 sm:p-6 rounded-2xl space-y-4 scroll-mt-36 md:scroll-mt-24">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <Send className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base text-slate-950 dark:text-white">Preview & Test Channel Delivery</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Email Test */}
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-400" />
                Test Email Notification
              </div>
              <input
                type="email"
                placeholder="Enter recipient email..."
                value={testEmailAddress}
                onChange={(e) => setTestEmailAddress(e.target.value)}
                className="w-full bg-slate-800/90 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleTestEmail}
                disabled={testingEmail}
                className="w-full py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 hover:text-white border border-blue-500/30 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                {testingEmail ? (
                  <div className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                Send Test Email
              </button>
              {emailTestResult && (
                <div className={`text-xs p-2 rounded-lg ${emailTestResult.success ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                  }`}>
                  {emailTestResult.message}
                </div>
              )}
            </div>

            {/* WhatsApp Direct Connect Preview */}
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 space-y-2.5">
              <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                Direct WhatsApp Client Connect
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                When clients book via your link, a pre-filled WhatsApp button opens a 1-to-1 chat with appointment details. This manual chat link needs no API keys and is separate from scheduled Meta Cloud API reminders.
              </p>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `🏡 *New Property Viewing Request*
━━━━━━━━━━━━━━━━━━━━
👤 *Client:* Sample Client
📱 *Phone:* +1 (555) 019-2834
📧 *Email:* client@example.com

📍 *Property:* Modern Waterfront Luxury Villa
📅 *Date:* Tomorrow
⏰ *Time:* 10:00 AM (45 mins)
📌 *Location:* Miami, FL
━━━━━━━━━━━━━━━━━━━━
_Booked via ${config.agencyName || 'ViewFlow Premier Real Estate'}_`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30  hover:text-white border border-emerald-500/30 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Preview Direct WhatsApp Chat
              </a>
            </div>
          </div>
        </section>

        {/* Sticky save bar */}
        <div className="fixed bottom-20 md:bottom-4 left-3 right-3 md:left-72 md:right-8 z-30 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 shadow-xl backdrop-blur-md">
          {saved ? (
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold animate-in fade-in">
              <CheckCircle className="w-4 h-4" />
              Preferences saved successfully!
            </div>
          ) : (
            <span className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Changes take effect after you save.
            </span>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto min-h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Preferences
          </button>
        </div>
      </form>

      {/* Upgrade Modal */}
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        title={upgradeModalInfo.title}
        description={upgradeModalInfo.description}
        requiredPlan={upgradeModalInfo.requiredPlan || 'Growth'}
        onUpgradeClick={() => {
          if (onNavigateTab) onNavigateTab('pricing');
        }}
      />
    </div>
  );
};

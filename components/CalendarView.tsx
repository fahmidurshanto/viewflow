'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  User,
  MapPin,
  AlertTriangle,
  Check,
  X,
  Star,
  CheckCircle2,
  MessageCircle,
  Mail,
  FileSpreadsheet,
  Printer,
  Lock,
  ChevronLeft,
  ChevronRight,
  List,
  LayoutGrid
} from 'lucide-react';
import { toast } from 'sonner';
import { Viewing, Property, Lead } from '@/types';
import { exportToCSV, exportToPDFReport } from '@/lib/exportUtils';
import { usePlanAccess } from '@/hooks/usePlanAccess';
import { UpgradeModal } from '@/components/UpgradeModal';
import { useModalFocus } from '@/hooks/useModalFocus';

interface CalendarViewProps {
  viewings: Viewing[];
  properties: Property[];
  leads: Lead[];
  onRefresh: () => void;
  api: any;
  onNavigateTab?: (tab: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  viewings,
  properties,
  leads,
  onRefresh,
  api,
  onNavigateTab
}) => {
  const { canAccess, userPlan } = usePlanAccess();

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalInfo, setUpgradeModalInfo] = useState<{
    title: string;
    description: string;
    requiredPlan?: 'Growth' | 'Enterprise';
  }>({
    title: 'Feature Locked',
    description: 'Upgrade your subscription to unlock this feature.'
  });
  const [showBookModal, setShowBookModal] = useState(false);
  const [conflictError, setConflictError] = useState<string | null>(null);

  // Post-Viewing Feedback State
  const [feedbackViewing, setFeedbackViewing] = useState<Viewing | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'month'>('list');
  const [monthCursor, setMonthCursor] = useState<Date>(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const modalRef = useModalFocus(showBookModal || !!feedbackViewing, () => {
    setShowBookModal(false);
    setFeedbackViewing(null);
  });

  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComments, setFeedbackComments] = useState<string>('');
  const [feedbackOfferInterest, setFeedbackOfferInterest] = useState<boolean>(false);
  const [feedbackAutoAdvance, setFeedbackAutoAdvance] = useState<boolean>(true);
  const [submittingFeedback, setSubmittingFeedback] = useState<boolean>(false);

  // Form State
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(properties[0]?._id || '');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(leads[0]?._id || '');
  const [dateStr, setDateStr] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [timeStr, setTimeStr] = useState<string>('11:00');
  const [durationMinutes, setDurationMinutes] = useState<number>(45);
  const [occupiedSlots, setOccupiedSlots] = useState<Array<{ start: string; end: string; timeString: string; durationMinutes: number }>>([]);
  const [checkingAvailability, setCheckingAvailability] = useState<boolean>(false);

  // Check occupied slots when selected property or date changes
  React.useEffect(() => {
    if (!selectedPropertyId || !dateStr) {
      setOccupiedSlots([]);
      return;
    }
    let isCancelled = false;
    const fetchOccupied = async () => {
      setCheckingAvailability(true);
      try {
        const res = await api.getViewingAvailability(selectedPropertyId, dateStr);
        if (!isCancelled && res.occupiedSlots) {
          setOccupiedSlots(res.occupiedSlots);
        }
      } catch (err) {
        console.error('Failed to load slots availability', err);
      } finally {
        if (!isCancelled) setCheckingAvailability(false);
      }
    };
    fetchOccupied();
    return () => {
      isCancelled = true;
    };
  }, [selectedPropertyId, dateStr]);

  const handleBookViewing = async (e: React.FormEvent) => {
    e.preventDefault();
    setConflictError(null);

    const scheduledDate = new Date(`${dateStr}T${timeStr}:00`);

    try {
      const res = await api.createViewing({
        property: selectedPropertyId,
        lead: selectedLeadId,
        scheduledDate: scheduledDate.toISOString(),
        durationMinutes: Number(durationMinutes)
      });

      if (res.error) {
        setConflictError(res.message || res.error);
        toast.error(res.message || res.error || 'Scheduling conflict detected');
        return;
      }

      setShowBookModal(false);
      toast.success('Viewing scheduled successfully!');
      onRefresh();
    } catch (err: any) {
      setConflictError(err.message || 'Failed to book viewing');
      toast.error(err.message || 'Failed to book viewing');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.updateViewingStatus(id, status);
      toast.success(`Viewing status updated to ${status}`);
      onRefresh();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Failed to update viewing status');
    }
  };

  const handleOpenFeedback = (viewing: Viewing) => {
    setFeedbackViewing(viewing);
    setFeedbackRating(viewing.feedback?.rating || 5);
    setFeedbackComments(viewing.feedback?.comments || '');
    setFeedbackOfferInterest(viewing.feedback?.interestedInOffer || false);
    setFeedbackAutoAdvance(true);
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackViewing) return;
    try {
      setSubmittingFeedback(true);
      await api.updateViewingStatus(
        feedbackViewing._id,
        'Completed',
        {
          rating: feedbackRating,
          comments: feedbackComments.trim(),
          interestedInOffer: feedbackOfferInterest
        },
        feedbackOfferInterest && feedbackAutoAdvance
      );
      toast.success('Viewing marked as completed & feedback logged!');
      setFeedbackViewing(null);
      onRefresh();
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit feedback');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Viewing Export Helpers
  const viewingExportColumns = [
    { header: 'Property Title', accessor: (v: Viewing) => v.property?.title || 'N/A' },
    { header: 'Client Name', accessor: (v: Viewing) => v.lead?.name || 'N/A' },
    { header: 'Client Phone', accessor: (v: Viewing) => v.lead?.phone || 'N/A' },
    { header: 'Client Email', accessor: (v: Viewing) => v.lead?.email || 'N/A' },
    { 
      header: 'Viewing Date', 
      accessor: (v: Viewing) => new Date(v.scheduledDate).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
    },
    { 
      header: 'Viewing Time', 
      accessor: (v: Viewing) => new Date(v.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    { header: 'Duration', accessor: (v: Viewing) => `${v.durationMinutes || 45} mins` },
    { header: 'Status', accessor: (v: Viewing) => v.status },
    { header: 'Feedback Rating (1-5★)', accessor: (v: Viewing) => v.feedback?.rating ? `${v.feedback.rating}★` : '—' },
    { header: 'Feedback Comments', accessor: (v: Viewing) => v.feedback?.comments || '—' },
    { header: 'Interested in Offer', accessor: (v: Viewing) => v.feedback?.interestedInOffer ? 'Yes' : 'No' }
  ];

  const handleExportCSV = () => {
    if (!canAccess('allowPdfExport')) {
      setUpgradeModalInfo({
        title: 'Calendar Schedule Export Locked',
        description: 'Exporting appointment schedules to CSV spreadsheet requires a Growth or Enterprise plan.',
        requiredPlan: 'Growth'
      });
      setUpgradeModalOpen(true);
      return;
    }
    exportToCSV('viewings_schedule', viewingExportColumns, viewings);
    toast.success('Viewing schedule spreadsheet downloaded!');
  };

  const handlePrintPDF = () => {
    if (!canAccess('allowPdfExport')) {
      setUpgradeModalInfo({
        title: 'Printable Viewing Report Locked',
        description: 'Opening the printable viewing report (print-to-PDF via your browser print dialog) requires a Growth or Enterprise plan.',
        requiredPlan: 'Growth'
      });
      setUpgradeModalOpen(true);
      return;
    }
    exportToPDFReport('Viewing Appointments Schedule', 'ViewFlow Real Estate', viewingExportColumns, viewings);
  };

  const dayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const listViewings = selectedDay
    ? viewings.filter((v) => dayKey(new Date(v.scheduledDate)) === selectedDay)
    : viewings;
  const monthCells = (() => {
    const first = new Date(monthCursor.getFullYear(), monthCursor.getMonth(), 1);
    const start = new Date(first);
    start.setDate(first.getDate() - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  })();
  const moveMonth = (delta: number) =>
    setMonthCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex bg-slate-100 dark:bg-slate-800/60 p-1 rounded-xl border border-slate-200 dark:border-slate-700 self-start" role="group" aria-label="Calendar view mode">
          {([
            { id: 'list' as const, label: 'List', icon: List },
            { id: 'month' as const, label: 'Month', icon: LayoutGrid },
          ]).map((item) => {
            const Icon = item.icon;
            const active = viewMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setViewMode(item.id)}
                className={`min-h-10 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
                  active ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Export CSV */}
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
            title="Download Schedule CSV"
          >
            {!canAccess('allowPdfExport') ? (
              <Lock className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>Export CSV</span>
          </button>

          {/* Print-to-PDF (printable report) */}
          <button
            type="button"
            onClick={handlePrintPDF}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
            title="Open printable viewing agenda (print-to-PDF)"
          >
            {!canAccess('allowPdfExport') ? (
              <Lock className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Printer className="w-3.5 h-3.5 text-blue-400" />
            )}
            <span>Print-to-PDF</span>
          </button>

          <button
            onClick={() => {
              setConflictError(null);
              setShowBookModal(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Schedule Viewing
          </button>
        </div>
      </div>

      {/* Viewing List Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Scheduled Appointments */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-bold text-lg text-slate-950 dark:text-white flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-blue-500 dark:text-blue-400" />
              {viewMode === 'month'
                ? monthCursor.toLocaleDateString([], { month: 'long', year: 'numeric' })
                : selectedDay
                  ? `Viewings on ${new Date(`${selectedDay}T12:00:00`).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}`
                  : 'Scheduled Viewings'}
            </h3>
            {viewMode === 'month' ? (
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => moveMonth(-1)} aria-label="Previous month" className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => { const d = new Date(); setMonthCursor(new Date(d.getFullYear(), d.getMonth(), 1)); }} className="min-h-10 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 cursor-pointer">
                  Today
                </button>
                <button type="button" onClick={() => moveMonth(1)} aria-label="Next month" className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {listViewings.length} appointment{listViewings.length === 1 ? '' : 's'} · times in {Intl.DateTimeFormat().resolvedOptions().timeZone}
              </span>
            )}
          </div>

          {viewMode === 'list' && selectedDay && (
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="min-h-9 px-3 rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-500/40 hover:bg-blue-50 dark:hover:bg-blue-500/10 cursor-pointer self-start"
            >
              ← Show all viewings
            </button>
          )}

          {viewMode === 'month' ? (
            <div>
              <div className="grid grid-cols-7 gap-1 mb-1" aria-hidden="true">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <div key={d} className="text-center text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 py-1">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {monthCells.map((day) => {
                  const key = dayKey(day);
                  const dayViewings = viewings
                    .filter((v) => dayKey(new Date(v.scheduledDate)) === key)
                    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());
                  const inMonth = day.getMonth() === monthCursor.getMonth();
                  const isToday = key === dayKey(new Date());
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => { setSelectedDay(key); setViewMode('list'); }}
                      aria-label={`${day.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}: ${dayViewings.length} viewing${dayViewings.length === 1 ? '' : 's'}`}
                      className={`min-h-20 sm:min-h-24 rounded-xl border p-1.5 text-left align-top transition-colors cursor-pointer ${
                        isToday
                          ? 'border-blue-500 ring-1 ring-blue-500/50 bg-blue-50/70 dark:bg-blue-500/10'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 bg-white dark:bg-slate-900/40'
                      } ${inMonth ? '' : 'opacity-45'}`}
                    >
                      <span className={`text-xs font-bold ${isToday ? 'text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-200'}`}>
                        {day.getDate()}
                      </span>
                      <span className="mt-1 space-y-1 block">
                        {dayViewings.slice(0, 2).map((v) => (
                          <span
                            key={v._id}
                            title={`${new Date(v.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · ${v.property?.title || 'Property tour'} · ${v.status}`}
                            className={`block truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-center sm:text-left ${
                              v.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : v.status === 'Cancelled' || v.status === 'No-Show'
                                  ? 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300'
                                  : new Date(v.scheduledDate) < new Date()
                                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                                    : 'bg-blue-100 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300'
                            }`}
                          >
                            <span className="sm:hidden" aria-hidden="true">●</span>
                            <span className="hidden sm:inline">{new Date(v.scheduledDate).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} {v.property?.title || 'Tour'}</span>
                          </span>
                        ))}
                        {dayViewings.length > 2 && (
                          <span className="block text-[10px] font-semibold text-slate-500 dark:text-slate-400 px-1">
                            +{dayViewings.length - 2} more
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3">
                Tap a day to see its viewings in the list. Times in {Intl.DateTimeFormat().resolvedOptions().timeZone}.
              </p>
            </div>
          ) : (
          <div className="space-y-3.5">
            {listViewings.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                {selectedDay ? 'No viewings on this day.' : 'No viewings currently scheduled. Click “Schedule Viewing” to book one!'}
              </div>
            ) : (
              [...listViewings]
                .sort((a, b) => {
                  const aPast = a.status === 'Scheduled' && new Date(a.scheduledDate) < new Date();
                  const bPast = b.status === 'Scheduled' && new Date(b.scheduledDate) < new Date();
                  const aDone = a.status !== 'Scheduled';
                  const bDone = b.status !== 'Scheduled';
                  const rank = (past: boolean, done: boolean) => (done ? 2 : past ? 1 : 0);
                  const r = rank(aPast, aDone) - rank(bPast, bDone);
                  if (r !== 0) return r;
                  const diff = new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime();
                  return rank(aPast, aDone) === 0 ? diff : -diff;
                })
                .map((v, idx, arr) => {
                const date = new Date(v.scheduledDate);
                const isPast = v.status === 'Scheduled' && date < new Date();
                const groupOf = (x: Viewing) =>
                  x.status !== 'Scheduled'
                    ? 'Completed & cancelled'
                    : new Date(x.scheduledDate) < new Date()
                      ? 'Past — needs an outcome'
                      : 'Upcoming';
                const group = groupOf(v);
                const showGroup = idx === 0 || groupOf(arr[idx - 1]) !== group;
                const displayStatus = isPast ? 'Overdue' : v.status;
                const addr = v.property?.address;
                const formattedLocation = typeof addr === 'string'
                  ? addr
                  : addr
                    ? [addr.street, addr.city, addr.state, addr.zipCode].filter(Boolean).join(', ')
                    : 'Address provided upon request';

                return (
                  <React.Fragment key={v._id}>
                  {showGroup && (
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pt-2 first:pt-0">
                      {group}
                    </h4>
                  )}
                  <div
                    className={`p-4 rounded-xl bg-white dark:bg-slate-900/60 border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${isPast ? 'border-amber-300 dark:border-amber-500/40' : 'border-slate-200 dark:border-slate-800 hover:border-blue-500/30'}`}
                  >
                    <div className="flex items-start gap-3.5">
                      {/* Date Badge */}
                      <div className="p-2 px-2.5 rounded-xl bg-blue-600/10 border border-blue-500/20 text-center shrink-0 min-w-[62px]">
                        <div className="text-[10px] font-bold uppercase text-blue-500 tracking-wider">
                          {date.toLocaleDateString([], { month: 'short' })}
                        </div>
                        <div className="text-lg font-black text-black dark:text-white leading-none my-0.5">
                          {date.getDate()}
                        </div>
                        <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          {date.getFullYear()}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2 flex-wrap">
                          {v.property?.title || 'Property Tour'}
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${isPast
                              ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/40'
                              : v.status === 'Completed'
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30'
                                : v.status === 'Cancelled' || v.status === 'No-Show'
                                  ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30'
                                  : 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/30'
                            }`}>
                            {displayStatus}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="flex items-center gap-1 text-slate-300">
                            <User className="w-3.5 h-3.5 text-slate-500" />
                            {v.lead?.name || 'Prospect'}
                          </span>
                          {v.lead?.phone && (
                            <span className="text-slate-400">
                              {v.lead.phone}
                            </span>
                          )}
                          {v.lead?.email && (
                            <span className="flex items-center gap-1 text-indigo-400">
                              <Mail className="w-3 h-3 text-indigo-400/80" />
                              {v.lead.email}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-500" />
                            {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })} ({v.durationMinutes} min)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quick status, Email & WhatsApp actions */}
                    <div className="flex items-center gap-2 self-end md:self-center flex-wrap">
                      {v.lead?.email && (
                        <a
                          href={`mailto:${v.lead.email}?subject=${encodeURIComponent(
                            `Viewing Appointment: ${v.property?.title || 'Property Tour'} - ViewFlow`
                          )}&body=${encodeURIComponent(
                            `Hi ${v.lead.name || 'there'},

This is regarding your scheduled viewing for "${v.property?.title || 'the property'}" on ${date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.

Location: ${formattedLocation}

Please let me know if you need any directions, need to reschedule, or have questions prior to our visit!

Best regards,
Your Real Estate Agent`
                          )}`}
                          className="min-h-10 px-3 rounded-lg bg-indigo-100 hover:bg-indigo-600 text-indigo-800 dark:bg-indigo-600/15 dark:text-indigo-300 hover:text-white dark:hover:text-white border border-indigo-300 dark:border-indigo-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                          title={`Send pre-filled email to ${v.lead.email}`}
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Email</span>
                        </a>
                      )}

                      {v.lead?.phone && (
                        <a
                          href={`https://wa.me/${v.lead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                            `Hi ${v.lead.name}! This is regarding your viewing appointment for "${v.property?.title || 'the property'}" scheduled for ${date.toLocaleDateString([], { month: 'short', day: 'numeric' })} at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.

Location: ${formattedLocation}

Please let me know if you need any directions or have questions prior to our visit!`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-10 px-3 rounded-lg bg-emerald-100 hover:bg-emerald-600 text-emerald-800 dark:bg-emerald-600/15 dark:text-emerald-300 hover:text-white dark:hover:text-white border border-emerald-300 dark:border-emerald-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                          title="Message customer directly on WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}

                      {v.feedback?.rating && (
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span>{v.feedback.rating}/5</span>
                          {v.feedback.interestedInOffer && (
                            <span className="ml-1 text-[10px] text-emerald-400 font-bold uppercase">
                              • Offer Intended
                            </span>
                          )}
                        </div>
                      )}

                      {v.status === 'Scheduled' && (
                        <>
                          <button
                            onClick={() => handleOpenFeedback(v)}
                            className="min-h-10 px-3 rounded-lg bg-emerald-100 hover:bg-emerald-600 text-emerald-800 dark:bg-emerald-600/20 dark:text-emerald-300 hover:text-white dark:hover:text-white border border-emerald-300 dark:border-emerald-500/30 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Mark Done
                          </button>
                          <button
                            onClick={() => handleStatusChange(v._id, isPast ? 'No-Show' : 'Cancelled')}
                            className="min-h-10 px-3 rounded-lg bg-rose-100 hover:bg-rose-600 text-rose-800 dark:bg-rose-600/20 dark:text-rose-300 hover:text-white dark:hover:text-white border border-rose-300 dark:border-rose-500/30 text-xs font-semibold transition-all cursor-pointer"
                          >
                            {isPast ? 'No-show' : 'Cancel'}
                          </button>
                        </>
                      )}
                      {v.status === 'Completed' && !v.feedback?.rating && (
                        <button
                          onClick={() => handleOpenFeedback(v)}
                          className="min-h-10 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5 text-amber-400" />
                          Add Feedback
                        </button>
                      )}
                    </div>
                  </div>
                  </React.Fragment>
                );
              })
            )}
          </div>
          )}
        </div>

        {/* Right: booking protection summary */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-lg text-slate-950 dark:text-white mb-2">How booking protection works</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              ViewFlow checks new bookings against existing appointments for the same property before confirming.
            </p>

            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 flex gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">Double-Booking Guard</div>
                  <div className="text-slate-400 mt-0.5">
                    A new booking that overlaps an existing scheduled/confirmed viewing for the same property is rejected, and another slot must be chosen.
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 flex gap-3">
                <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">Auto Lead Promotion</div>
                  <div className="text-slate-400 mt-0.5">
                    Booking a viewing moves a lead from New Enquiries or Contacted to Viewing Scheduled in the pipeline.
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 flex gap-3">
                <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                <div className="text-xs">
                  <div className="font-semibold text-slate-900 dark:text-white">WhatsApp / Email Reminders</div>
                  <div className="text-slate-400 mt-0.5">
                    The scheduler checks every 5 minutes against your reminder lead time in Settings → Notifications. Live delivery needs your email/WhatsApp provider credentials on the server; without them, reminders are only logged as simulated.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-gradient-to-r dark:from-blue-900/30 dark:to-indigo-900/30 border border-blue-200 dark:border-blue-500/20 text-xs text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-blue-700 dark:text-blue-300">Pro Tip:</span> Always log viewing feedback after the client tour to keep deal momentum high.
          </div>
        </div>
      </div>

      {/* Book Viewing Modal */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 dark:bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div ref={modalRef} role="dialog" aria-modal="true" aria-label="Book property viewing" tabIndex={-1} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 outline-none">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-lg text-slate-900 dark:text-slate-950 dark:text-white">Book Property Viewing</h3>
              <button type="button" aria-label="Close dialog" onClick={() => setShowBookModal(false)} className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {conflictError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 flex items-start gap-2.5 text-xs text-rose-600 dark:text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-500 dark:text-rose-400 mt-0.5" />
                <span>{conflictError}</span>
              </div>
            )}

            <form onSubmit={handleBookViewing} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Select Property</label>
                <select
                  required
                  value={selectedPropertyId}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value="">-- Choose Property --</option>
                  {properties.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title} (${p.price.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Select Client (Lead)</label>
                <select
                  required
                  value={selectedLeadId}
                  onChange={(e) => setSelectedLeadId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value="">-- Choose Lead --</option>
                  {leads.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.name} ({l.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Time</label>
                  <input
                    type="time"
                    required
                    value={timeStr}
                    onChange={(e) => setTimeStr(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Duration</label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                >
                  <option value={30}>30 Minutes</option>
                  <option value={45}>45 Minutes (Standard)</option>
                  <option value={60}>60 Minutes</option>
                  <option value={90}>90 Minutes (Deep Tour)</option>
                </select>
              </div>

              {/* Real-time Occupied Slots Indicator */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 p-3 space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Existing Bookings on {dateStr || 'Selected Date'}:</span>
                  {checkingAvailability && (
                    <span className="text-blue-600 dark:text-blue-400 text-[10px] animate-pulse">Checking slots...</span>
                  )}
                </div>
                {occupiedSlots.length === 0 ? (
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> All day open for this property
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {occupiedSlots.map((slot, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 font-medium"
                      >
                        Booked: {slot.timeString} ({slot.durationMinutes}m)
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="px-4 py-2 text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition-all active:scale-[0.98]"
                >
                  Confirm Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post-Viewing Feedback Collection Modal */}
      {feedbackViewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 dark:bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div ref={modalRef} role="dialog" aria-modal="true" aria-label="Viewing feedback" tabIndex={-1} className="bg-white dark:bg-slate-900 w-full max-w-md p-6 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-2xl relative outline-none">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 dark:text-amber-400">
                  <Star className="w-5 h-5 fill-amber-400" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-slate-950 dark:text-white">Viewing Feedback</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Log tour impressions & client offer intention</p>
                </div>
              </div>
              <button
                onClick={() => setFeedbackViewing(null)}
                type="button"
                aria-label="Close dialog"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitFeedback} className="mt-4 space-y-4">
              {/* Viewing Brief Summary */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                <div className="text-slate-600 dark:text-slate-300 font-semibold truncate">
                  Property: <span className="text-slate-900 dark:text-white">{feedbackViewing.property?.title}</span>
                </div>
                <div className="text-slate-500 dark:text-slate-400">
                  Client: <span className="text-blue-600 dark:text-blue-400 font-medium">{feedbackViewing.lead?.name}</span> ({feedbackViewing.lead?.email})
                </div>
              </div>

              {/* 1-5 Star Rating */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Client Interest Rating (1 to 5)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedbackRating(star)}
                      className={`p-2 rounded-xl border transition-all cursor-pointer ${
                        feedbackRating >= star
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-500 dark:text-amber-400 scale-105'
                          : 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
                      }`}
                    >
                      <Star className={`w-5 h-5 ${feedbackRating >= star ? 'fill-amber-400' : ''}`} />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-2">
                    {feedbackRating === 5 ? '🤩 Loved it!' :
                     feedbackRating === 4 ? '😊 Very Interested' :
                     feedbackRating === 3 ? '😐 Neutral / Thinking' :
                     feedbackRating === 2 ? '😕 Hesitant' : '❌ Not Interested'}
                  </span>
                </div>
              </div>

              {/* Comments / Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tour Notes & Impressions
                </label>
                <textarea
                  rows={3}
                  value={feedbackComments}
                  onChange={(e) => setFeedbackComments(e.target.value)}
                  placeholder="e.g. Liked the open kitchen layout, concerned about parking space..."
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                />
              </div>

              {/* Offer Intention Toggle */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">Client intends to make an offer?</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={feedbackOfferInterest}
                    onChange={(e) => setFeedbackOfferInterest(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-0 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer"
                  />
                </label>

                {feedbackOfferInterest && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800/60">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-blue-600 dark:text-blue-400 font-medium">
                      <input
                        type="checkbox"
                        checked={feedbackAutoAdvance}
                        onChange={(e) => setFeedbackAutoAdvance(e.target.checked)}
                        className="w-3.5 h-3.5 rounded text-blue-600 focus:ring-0 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer"
                      />
                      <span>Auto-advance lead to <strong>"Offer"</strong> stage in Pipeline</span>
                    </label>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setFeedbackViewing(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 active:scale-[0.98]"
                >
                  {submittingFeedback ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  Save & Complete Viewing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upgrade / Feature Paywall Modal */}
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

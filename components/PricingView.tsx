'use client';

import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Zap,
  Check,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Receipt,
  FileCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { usePlanAccess } from '@/hooks/usePlanAccess';

export const PricingView: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [updatingSubscription, setUpdatingSubscription] = useState<boolean>(false);
  const [openingPortal, setOpeningPortal] = useState<boolean>(false);

  const { isTrial, trialDaysLeft, isTrialExpired } = usePlanAccess();
  const currentPlan = (user?.subscriptionPlan || 'Growth') as 'Starter' | 'Growth' | 'Enterprise';
  const currentCycle = user?.subscriptionBillingCycle || 'monthly';
  const planRank = { Starter: 0, Growth: 1, Enterprise: 2 } as const;
  const planPrice = (plan: 'Starter' | 'Growth' | 'Enterprise') =>
    billingCycle === 'monthly'
      ? { Starter: 29, Growth: 79, Enterprise: 199 }[plan]
      : { Starter: 23, Growth: 63, Enterprise: 159 }[plan];

  // One clear state per card: badge says where you are, button says what happens next.
  const ctaFor = (plan: 'Starter' | 'Growth' | 'Enterprise') => {
    if (isTrial) {
      return {
        label: `Start ${plan} — $${planPrice(plan)}/mo`,
        disabled: updatingSubscription,
        badge: plan === currentPlan ? 'Trial plan' : null,
      };
    }
    if (plan === currentPlan && billingCycle === currentCycle) {
      return { label: `Current plan · ${currentCycle === 'monthly' ? 'Monthly' : 'Annual'}`, disabled: true, badge: 'Current plan' };
    }
    if (plan === currentPlan) {
      return {
        label: billingCycle === 'yearly' ? 'Switch to annual billing' : 'Switch to monthly billing',
        disabled: updatingSubscription,
        badge: 'Current plan',
      };
    }
    return {
      label: planRank[plan] > planRank[currentPlan] ? `Upgrade to ${plan}` : `Downgrade to ${plan}`,
      disabled: updatingSubscription,
      badge: null,
    };
  };

  useEffect(() => {
    if (user?.subscriptionBillingCycle) {
      setBillingCycle(user.subscriptionBillingCycle as any);
    }
  }, [user]);

  // Handle URL query parameters after Stripe checkout return
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const isSuccess = params.get('success') === 'true';
      const sessionId = params.get('session_id');

      if (isSuccess && sessionId) {
        // Clean URL immediately
        window.history.replaceState({}, document.title, window.location.pathname);

        // Immediately verify session with Stripe backend
        api.verifyCheckoutSession(sessionId).then((res) => {
          if (res && res.success && res.plan) {
            if (res.billingCycle) setBillingCycle(res.billingCycle);
            if (updateUser) {
              updateUser({
                subscriptionPlan: res.plan,
                subscriptionBillingCycle: res.billingCycle || 'monthly',
                subscriptionStatus: 'active',
                stripeCustomerId: res.user?.stripeCustomerId
              });
            }
            toast.success(`🎉 Payment verified! Your ${res.plan} Plan is now active!`);
          } else {
            toast.error('Payment could not be verified yet. Please refresh and check your plan again.');
          }
        }).catch((err) => {
          console.error('Error verifying checkout session:', err);
          toast.error(err.message || 'Payment verification failed. Please refresh and try again.');
        });
      } else if (params.get('canceled') === 'true') {
        toast.info('Checkout canceled. Your subscription plan was not changed.');
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  const handleUpdatePlan = async (plan: 'Starter' | 'Growth' | 'Enterprise') => {
    setUpdatingSubscription(true);
    try {
      // 1. First try creating Stripe Checkout Session
      const res = await api.createCheckoutSession({ plan, billingCycle });
      if (res && res.success && res.url) {
        toast.info('Redirecting to Stripe checkout...');
        window.location.href = res.url;
        return;
      }

      // No direct activation fallback: a plan changes only after a verified
      // Stripe payment. Surface the server error honestly.
      toast.error(res?.error || 'Failed to initialize Stripe checkout');
    } catch (err: any) {
      if (err?.code === 'EXISTING_SUBSCRIPTION' || err?.status === 409) {
        // Already subscribed: a second checkout would double-bill, so the
        // server refuses it. Route to the billing portal to change/cancel.
        toast.info('You already have an active subscription. Opening the Stripe billing portal — change or cancel your plan there instead of starting a second checkout.');
        try {
          const portal = await api.createPortalSession();
          if (portal && portal.success && portal.url) {
            window.location.href = portal.url;
            return;
          }
          toast.error('Could not open the billing portal automatically. Use "Manage billing, invoices & cards" at the top of this page.');
        } catch {
          toast.error('Could not open the billing portal automatically. Use "Manage billing, invoices & cards" at the top of this page.');
        }
        return;
      }
      toast.error(err.message || 'Error processing checkout');
    } finally {
      setUpdatingSubscription(false);
    }
  };

  const handleOpenBillingPortal = async () => {
    setOpeningPortal(true);
    try {
      const res = await api.createPortalSession();
      if (res && res.success && res.url) {
        window.location.href = res.url;
      } else {
        toast.error(res?.error || 'Unable to open billing portal');
      }
    } catch (err: any) {
      toast.error(err.message || 'Error opening billing portal');
    } finally {
      setOpeningPortal(false);
    }
  };

  const handleToggleCycle = (cycle: 'monthly' | 'yearly') => {
    setBillingCycle(cycle);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-4">

        {/* Billing Cycle Switch */}
        <div className="flex items-center bg-slate-900/80 p-1 rounded-2xl border border-slate-800 self-start sm:self-auto shadow-inner">
          <button
            type="button"
            onClick={() => handleToggleCycle('monthly')}
            className={`min-h-10 px-4 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
              billingCycle === 'monthly'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-950 dark:hover:text-slate-200'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => handleToggleCycle('yearly')}
            className={`min-h-10 px-4 rounded-xl text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              billingCycle === 'yearly'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-950 dark:hover:text-slate-200'
            }`}
          >
            <span>Annual Billing</span>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              SAVE 20%
            </span>
          </button>
        </div>
      </div>

      {/* Active Subscription Summary Banner */}
      <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isTrial
          ? 'bg-gradient-to-r from-amber-50 via-orange-50 to-white dark:from-amber-500/10 dark:via-orange-500/10 dark:to-slate-900/60 border-amber-500/30'
          : 'bg-gradient-to-r from-blue-50 via-indigo-50 to-white dark:from-blue-600/10 dark:via-indigo-600/10 dark:to-slate-900/60 border-blue-500/30'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${
            isTrial ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-blue-600/20 text-blue-400 border-blue-500/30'
          }`}>
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-950 dark:text-white">
                {isTrial ? `30-Day Free Trial (${currentPlan} Tier)` : `Current Active Tier: ${currentPlan}`}
              </span>
              {isTrial ? (
                isTrialExpired ? (
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                    Trial Expired
                  </span>
                ) : null
              ) : (
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Active
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isTrial
                ? 'You are on a free trial — no card required, and nothing is charged unless you subscribe. Start any tier below before the trial ends.'
                : `Billed ${billingCycle} through Stripe • Renews automatically until cancelled`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {user?.stripeCustomerId ? (
            <button
              type="button"
              onClick={handleOpenBillingPortal}
              disabled={openingPortal}
              className="min-h-10 px-3.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <Receipt className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>{openingPortal ? 'Opening billing portal…' : 'Manage billing, invoices & cards'}</span>
            </button>
          ) : (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 max-w-55 text-right">
              Invoices, cards and cancellation appear here after your first payment.
            </span>
          )}
          <div className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Payments by Stripe</span>
          </div>
        </div>
      </div>

      {/* Pricing Tiers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* 1. Starter Tier */}
        <div className={`p-6 rounded-2xl border transition-all relative flex flex-col justify-between ${
          currentPlan === 'Starter'
            ? 'bg-blue-600/10 border-blue-500 shadow-xl shadow-blue-500/10'
            : 'glass-panel hover:border-slate-700'
        }`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Starter</span>
              {ctaFor('Starter').badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500 text-white">{ctaFor('Starter').badge}</span>
              )}
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-slate-950 dark:text-white">
                  ${billingCycle === 'monthly' ? '29' : '23'}
                </span>
                <span className="text-xs text-slate-400 font-medium"> / month</span>
              </div>
              {billingCycle === 'yearly' && (
                <div className="text-[11px] text-emerald-400 font-medium mt-1">Billed $276 annually</div>
              )}
            </div>
            <p className="text-xs text-slate-400">Essential tools for independent brokers and solo agents.</p>
            
            <div className="pt-3 border-t border-slate-800">
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Up to 15 Properties</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Viewing Calendar with Double-Booking Checks</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Public Self-Booking Client Portal</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Email Confirmations (your SMTP setup)</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Property Photo Uploads (your Cloudinary account)</li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            disabled={ctaFor('Starter').disabled}
            onClick={() => handleUpdatePlan('Starter')}
            className={`w-full mt-6 min-h-11 rounded-xl text-xs font-semibold transition-all ${
              ctaFor('Starter').disabled && !updatingSubscription
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-default border border-slate-300 dark:border-slate-700'
                : 'bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 hover:border-blue-500 cursor-pointer'
            }`}
          >
            {updatingSubscription ? 'Opening checkout…' : ctaFor('Starter').label}
          </button>
        </div>

        {/* 2. Growth Tier (Most Popular) */}
        <div className={`p-6 rounded-2xl border-2 transition-all relative flex flex-col justify-between ${
          currentPlan === 'Growth'
            ? 'bg-gradient-to-b from-blue-50 via-indigo-50 to-white dark:from-blue-600/20 dark:via-indigo-600/10 dark:to-slate-900/80 border-blue-500 shadow-2xl shadow-blue-500/20 md:-translate-y-1'
            : 'border-blue-300 bg-white shadow-xl shadow-blue-950/5 hover:border-blue-500 dark:border-blue-500/60 dark:bg-slate-900/60'
        }`}>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-bold shadow-md shadow-blue-500/40 uppercase tracking-wider">
            Most Popular
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> Growth Agency
              </span>
              {ctaFor('Growth').badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">{ctaFor('Growth').badge}</span>
              )}
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-slate-950 dark:text-white">
                  ${billingCycle === 'monthly' ? '79' : '63'}
                </span>
                <span className="text-xs text-slate-400 font-medium"> / month</span>
              </div>
              {billingCycle === 'yearly' && (
                <div className="text-[11px] text-emerald-400 font-medium mt-1">Billed $756 annually (Save $192)</div>
              )}
            </div>
            <p className="text-xs text-slate-400">Complete pipeline power for high-performing real estate agencies.</p>

            <div className="pt-3 border-t border-slate-800">
              <ul className="space-y-2.5 text-xs text-slate-200">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> <strong>Unlimited</strong> Property Listings</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Drag & Drop Kanban Pipeline</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> WhatsApp alerts (Meta Cloud API, your account) & email reminders</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Custom WhatsApp Reminder Template</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Property & Calendar CSV Exports</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Printable Reports (print-to-PDF)</li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            disabled={ctaFor('Growth').disabled}
            onClick={() => handleUpdatePlan('Growth')}
            className={`w-full mt-6 min-h-11 rounded-xl text-xs font-semibold transition-all ${
              ctaFor('Growth').disabled && !updatingSubscription
                ? 'bg-blue-100 dark:bg-blue-600/30 text-blue-800 dark:text-blue-200 cursor-default border border-blue-300 dark:border-blue-500/40'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/25 active:scale-[0.98] cursor-pointer'
            }`}
          >
            {updatingSubscription ? 'Opening checkout…' : ctaFor('Growth').label}
          </button>
        </div>

        {/* 3. Enterprise Tier */}
        <div className={`p-6 rounded-2xl border transition-all relative flex flex-col justify-between ${
          currentPlan === 'Enterprise'
            ? 'bg-purple-600/10 border-purple-500 shadow-xl shadow-purple-500/10'
            : 'glass-panel hover:border-slate-700'
        }`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Enterprise</span>
              {ctaFor('Enterprise').badge && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500 text-white">{ctaFor('Enterprise').badge}</span>
              )}
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-slate-950 dark:text-white">
                  ${billingCycle === 'monthly' ? '199' : '159'}
                </span>
                <span className="text-xs text-slate-400 font-medium"> / month</span>
              </div>
              {billingCycle === 'yearly' && (
                <div className="text-[11px] text-emerald-400 font-medium mt-1">Billed $1,908 annually (Save $480)</div>
              )}
            </div>
            <p className="text-xs text-slate-400">Large brokerages and luxury agencies with bigger portfolios.</p>

            <div className="pt-3 border-t border-slate-800">
              <ul className="space-y-2.5 text-xs text-slate-300">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 shrink-0" /> Unlimited Property Listings</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 shrink-0" /> WhatsApp alerts (Meta Cloud API, your account) & email reminders</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 shrink-0" /> Property & Calendar CSV Exports</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 shrink-0" /> Printable Reports (print-to-PDF)</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-purple-400 shrink-0" /> Custom WhatsApp Reminder Template</li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            disabled={ctaFor('Enterprise').disabled}
            onClick={() => handleUpdatePlan('Enterprise')}
            className={`w-full mt-6 min-h-11 rounded-xl text-xs font-semibold transition-all ${
              ctaFor('Enterprise').disabled && !updatingSubscription
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-default border border-slate-300 dark:border-slate-700'
                : 'bg-white dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 hover:border-purple-500 cursor-pointer'
            }`}
          >
            {updatingSubscription ? 'Opening checkout…' : ctaFor('Enterprise').label}
          </button>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
          <HelpCircle className="w-4 h-4 text-blue-400" />
          <h3 className="font-bold text-sm text-slate-950 dark:text-white">Subscription & Billing FAQs</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-400 leading-relaxed">
          <div>
            <div className="font-semibold text-slate-200 mb-1">Can I change plans at any time?</div>
            If you are on the trial, choose a tier above to start that plan through Stripe checkout. If you already have an active subscription, a second checkout is blocked so you cannot be billed twice — change or cancel your plan in the Stripe billing portal (top of this page) instead. ViewFlow itself does not prorate plan changes.
          </div>
          <div>
            <div className="font-semibold text-slate-200 mb-1">What payment methods are supported?</div>
            Checkout is hosted by Stripe. The payment methods shown there (cards, and wallets such as Google Pay or Apple Pay where enabled) depend on the Stripe account configuration and your device. Invoices are available in the billing portal after subscribing, subject to the portal configuration.
          </div>
        </div>
      </div>
    </div>
  );
};

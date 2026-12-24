'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  BookOpen,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  ClipboardCheck,
  Code2,
  Compass,
  CreditCard,
  Database,
  FileCheck2,
  Handshake,
  KanbanSquare,
  KeyRound,
  Layers3,
  LockKeyhole,
  Menu,
  MessagesSquare,
  MousePointerClick,
  Play,
  ServerCog,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
  Users2,
  X,
} from 'lucide-react';
import { AuthModal } from '@/components/AuthModal';

interface LandingViewProps {
  onLoginSuccess: () => void;
}

const tourItems = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    eyebrow: 'Agency overview',
    title: 'See today’s viewings, tasks and pipeline health at a glance',
    description:
      'Start the day with upcoming appointments, action reminders, active listings, lead totals and conversion visibility in one calm workspace.',
    image: '/landing/02-dashboard.jpg',
    alt: 'ViewFlow agency dashboard with upcoming viewings and action reminders',
    points: ['Upcoming viewings', 'Action reminders', 'Pipeline and conversion totals'],
  },
  {
    id: 'properties',
    label: 'Properties',
    eyebrow: 'Listing management',
    title: 'Manage every sale and rental listing from one portfolio',
    description:
      'Search and filter properties, maintain listing details and copy a public booking link for each home without rebuilding the page every time.',
    image: '/landing/03-properties.jpg',
    alt: 'ViewFlow property listings with photos, prices and booking links',
    points: ['Sale and rental listings', 'Search and status filters', 'Shareable booking links'],
  },
  {
    id: 'pipeline',
    label: 'Lead pipeline',
    eyebrow: 'Visual CRM',
    title: 'Move every enquiry toward an offer without losing context',
    description:
      'A stage-based board keeps new enquiries, contacted buyers, scheduled viewings, offers and closed deals visible to the whole agency.',
    image: '/landing/04-pipeline.jpg',
    alt: 'ViewFlow lead pipeline board organised by sales stage',
    points: ['Five clear stages', 'Lead and property context', 'Visible pipeline value'],
  },
  {
    id: 'booking',
    label: 'Public booking',
    eyebrow: 'Client self-service',
    title: 'Let buyers reserve a private viewing from a property link',
    description:
      'Clients choose an available date and time, leave their contact details and receive a clear reservation flow while the API guards against double-bookings.',
    image: '/landing/06-public-booking.jpg',
    alt: 'ViewFlow public property viewing booking page with available time slots',
    points: ['Available time slots', 'Double-booking check on submit', 'Buyer contact capture'],
  },
  {
    id: 'billing',
    label: 'Billing',
    eyebrow: 'Stripe subscriptions',
    title: 'Sell agency plans with billing already connected',
    description:
      'Starter, Growth and Enterprise tiers support monthly or yearly billing through Stripe Checkout, with plan-aware feature access in the product.',
    image: '/landing/05-pricing.jpg',
    alt: 'ViewFlow subscription plans and Stripe billing screen',
    points: ['Three agency tiers', 'Monthly or yearly billing', 'Stripe Checkout and portal'],
  },
] as const;

const plans = [
  {
    name: 'Starter',
    monthly: 29,
    yearly: 23,
    description: 'Essential tools for independent brokers and solo agents.',
    features: ['Up to 15 properties', 'Viewing calendar with double-booking checks', 'Public booking portal', 'Email confirmations via your SMTP setup', 'Lead pipeline'],
    featured: false,
  },
  {
    name: 'Growth',
    monthly: 79,
    yearly: 63,
    description: 'Complete pipeline power for active, expanding agencies.',
    features: ['Unlimited property listings', 'WhatsApp alerts via Meta Cloud API (your account)', 'Custom WhatsApp reminder template', 'Property & calendar CSV exports', 'Printable reports (print-to-PDF)'],
    featured: true,
  },
  {
    name: 'Enterprise',
    monthly: 199,
    yearly: 159,
    description: 'For larger brokerages with bigger portfolios.',
    features: ['Everything in Growth', 'Unlimited property listings', 'WhatsApp alerts via Meta Cloud API (your account)', 'Property & calendar CSV exports', 'Printable reports (print-to-PDF)'],
    featured: false,
  },
];

function BrowserFrame({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white shadow-[0_32px_90px_-28px_rgba(15,23,42,0.38)] ring-1 ring-slate-950/5">
      <div className="flex h-11 items-center gap-3 border-b border-slate-200 bg-slate-50 px-4" aria-hidden="true">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
        <span className="mx-auto hidden h-6 w-full max-w-xs items-center justify-center rounded-full bg-white px-3 text-[11px] font-medium text-slate-400 ring-1 ring-slate-200 sm:flex">
          ViewFlow workspace
        </span>
        <span className="w-10" />
      </div>
      <Image
        src={src}
        alt={alt}
        width={1600}
        height={900}
        priority={priority}
        sizes="(max-width: 1024px) 100vw, 58vw"
        className="aspect-[16/9] w-full object-cover object-top"
      />
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: {
  eyebrow: string;
  title: string;
  description: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-3xl`}>
      <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-blue-600">{eyebrow}</p>
      <h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">{title}</h2>
      <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg">{description}</p>
    </div>
  );
}

export const LandingView: React.FC<LandingViewProps> = ({ onLoginSuccess }) => {
  const [showModal, setShowModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [activeTour, setActiveTour] = useState<(typeof tourItems)[number]['id']>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const selectedTour = tourItems.find((item) => item.id === activeTour) ?? tourItems[0];

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setShowModal(true);
    setMobileMenuOpen(false);
  };

  const navItems = [
    ['Features', '#features'],
    ['Workflow', '#workflow'],
    ['Screenshots', '#screenshots'],
    ['Pricing', '#pricing'],
    ['Technology', '#technology'],
  ] as const;

  return (
    <div className="landing-page min-h-screen overflow-x-clip bg-[#f7f9fc] font-sans text-slate-950 selection:bg-blue-600 selection:text-white">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2" aria-label="ViewFlow home">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-blue-600/25">
              <Compass className="h-6 w-6 text-white" aria-hidden="true" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-xl font-black tracking-tight">View<span className="text-blue-600">Flow</span></span>
              <span className="hidden truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 min-[430px]:block">Real Estate CRM</span>
            </span>
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Landing page">
            {navItems.map(([label, href]) => (
              <a key={href} href={href} className="rounded-full px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                {label}
              </a>
            ))}
            <Link href="/docs" className="rounded-full px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
              Docs
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => openAuth('login')} className="hidden rounded-full px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:block">
              Sign in
            </button>
            <button type="button" onClick={() => openAuth('login')} className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:px-5">
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              Live Demo
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-full p-2.5 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden" aria-label="Mobile landing page">
            <div className="grid gap-1">
              {navItems.map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                  {label}
                </a>
              ))}
              <Link href="/docs" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">Docs</Link>
              <button type="button" onClick={() => openAuth('login')} className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-100">Sign in</button>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        <section className="relative overflow-hidden pt-[72px]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_8%,rgba(59,130,246,0.20),transparent_34%),radial-gradient(circle_at_8%_18%,rgba(99,102,241,0.14),transparent_30%),linear-gradient(180deg,#ffffff_0%,#f7f9fc_100%)]" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[0.88fr_1.12fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-24">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-blue-700">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Real estate CRM & viewing booking
              </div>
              <h1 className="mt-6 text-[2.65rem] font-black leading-[0.98] tracking-[-0.045em] text-slate-950 sm:text-6xl lg:text-[4.65rem]">
                Turn property viewings into <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">closed deals.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                ViewFlow brings listings, public viewing reservations, a visual lead pipeline, reminders, follow-up tasks and Stripe subscription billing into one polished agency workspace.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button type="button" onClick={() => openAuth('login')} className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-base font-bold text-white shadow-xl shadow-blue-600/25 transition hover:-translate-y-0.5 hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
                  <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  View Live Demo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a href="#screenshots" className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-base font-bold text-slate-800 shadow-sm transition hover:border-blue-300 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
                  Explore screenshots
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-slate-700">
                {['Public booking links', 'Double-booking guard', 'Stripe billing built in'].map((item) => (
                  <li key={item} className="flex items-center gap-2 whitespace-nowrap">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-3xl lg:max-w-none">
              <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-blue-500/20 via-indigo-500/10 to-transparent blur-2xl" aria-hidden="true" />
              <div className="relative">
                <BrowserFrame src="/landing/02-dashboard.jpg" alt="ViewFlow dashboard showing upcoming property viewings, reminders and agency metrics" priority />
              </div>
              <div className="absolute -bottom-6 left-3 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 pr-5 shadow-xl shadow-slate-900/10 backdrop-blur sm:-left-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CalendarCheck2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-slate-950">Viewing booked</span>
                  <span className="block text-xs font-medium text-slate-500">Buyer chooses an available slot</span>
                </span>
              </div>
              <div className="absolute -top-5 right-3 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 pr-5 shadow-xl shadow-slate-900/10 backdrop-blur sm:flex lg:-right-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <KanbanSquare className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-extrabold text-slate-950">Lead moved to Offer</span>
                  <span className="block text-xs font-medium text-slate-500">Pipeline stays visible</span>
                </span>
              </div>
            </div>
          </div>

          <div className="relative border-y border-slate-200 bg-white/80">
            <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-slate-200 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
              {[
                [Building2, 'Property listings', 'Sale and rental portfolio'],
                [CalendarDays, 'Viewing calendar', 'Conflict-aware scheduling'],
                [Users2, 'Lead pipeline', 'Enquiry to closed deal'],
                [CreditCard, 'Stripe billing', 'Plans, checkout and portal'],
              ].map(([Icon, title, text]) => {
                const FeatureIcon = Icon as typeof Building2;
                return (
                  <div key={title as string} className="flex gap-3 px-3 py-5 first:pl-0 sm:px-5">
                    <FeatureIcon className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-extrabold text-slate-950">{title as string}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-slate-500">{text as string}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="scroll-mt-24 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="One connected workflow"
              title="From first enquiry to closed deal, every step stays in context"
              description="A buyer can discover a listing and reserve a viewing while your team sees the lead, appointment, reminders and next action in the same system."
            />
            <ol className="relative mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              <div className="absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-blue-300 to-transparent xl:block" aria-hidden="true" />
              {[
                [MousePointerClick, '01', 'Enquiry arrives', 'Share a property booking link and capture buyer interest without another spreadsheet.'],
                [CalendarCheck2, '02', 'Viewing is booked', 'The client selects an available slot; the API rejects conflicting reservations.'],
                [KanbanSquare, '03', 'Lead moves forward', 'Track contact, viewing, feedback and offer stages on a visual pipeline board.'],
                [Handshake, '04', 'Deal is closed', 'Follow-ups, reminders and activity history keep the final steps from going quiet.'],
              ].map(([Icon, step, title, text]) => {
                const StepIcon = Icon as typeof MousePointerClick;
                return (
                  <li key={step as string} className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5">
                    <div className="flex items-center justify-between">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
                        <StepIcon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-black tracking-[0.2em] text-slate-300">{step as string}</span>
                    </div>
                    <h3 className="mt-6 text-xl font-extrabold tracking-tight text-slate-950">{title as string}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{text as string}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 bg-slate-950 py-20 text-white sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-end gap-8 lg:grid-cols-[1fr_0.72fr]">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-blue-300">Key features</p>
                <h2 className="mt-4 max-w-3xl text-3xl font-black tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">Everything an agency needs to run viewings professionally</h2>
              </div>
              <p className="text-base leading-7 text-slate-300">
                Not a static template: listings, bookings, leads, calendar, tasks, notifications, settings and subscriptions are connected through the companion API.
              </p>
            </div>

            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              <article className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] lg:col-span-2">
                <div className="grid h-full md:grid-cols-[0.82fr_1.18fr]">
                  <div className="p-7 sm:p-9">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300"><Building2 className="h-6 w-6" /></span>
                    <h3 className="mt-6 text-2xl font-extrabold">A portfolio buyers can act on</h3>
                    <p className="mt-3 leading-7 text-slate-300">Manage sale and rental properties, search the portfolio and give every listing its own public viewing-booking link.</p>
                    <ul className="mt-6 space-y-3 text-sm font-semibold text-slate-200">
                      {['Photo-led property cards', 'Status, type and price context', 'CSV export and printable (print-to-PDF) reports'].map((item) => (
                        <li key={item} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="min-h-72 overflow-hidden md:min-h-full">
                    <Image src="/landing/03-properties.jpg" alt="ViewFlow property portfolio" width={1600} height={900} sizes="(max-width: 1024px) 100vw, 42vw" className="h-full w-full object-cover object-left-top" />
                  </div>
                </div>
              </article>

              <article className="rounded-3xl border border-white/10 bg-gradient-to-br from-blue-600 to-indigo-700 p-7 sm:p-9">
                <BellRing className="h-10 w-10 text-blue-100" aria-hidden="true" />
                <h3 className="mt-6 text-2xl font-extrabold">Reminders before people forget</h3>
                <p className="mt-3 leading-7 text-blue-100">Configure email and WhatsApp reminder templates and toggles from agency settings — live delivery uses your own Gmail SMTP and Meta WhatsApp Cloud API credentials on the server — with activity notifications inside the workspace.</p>
                <div className="mt-8 rounded-2xl bg-white/12 p-4 text-sm font-semibold text-white ring-1 ring-white/20">
                  Viewing tomorrow at 10:00 AM — buyer and agent stay aligned.
                </div>
              </article>

              {[
                [KanbanSquare, 'Visual lead pipeline', 'See enquiry, contacted, viewing, offer and closed stages with the property and value attached to each prospect.'],
                [ClipboardCheck, 'Tasks and follow-ups', 'Assign priorities and due dates, connect work to leads or properties, and keep the next action visible.'],
                [BarChart3, 'Agency dashboard', 'Track active properties, pipeline leads, scheduled viewings and conversion from the analytics overview.'],
              ].map(([Icon, title, text]) => {
                const FeatureIcon = Icon as typeof KanbanSquare;
                return (
                  <article key={title as string} className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 transition hover:bg-white/[0.09] sm:p-8">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-300"><FeatureIcon className="h-6 w-6" /></span>
                    <h3 className="mt-6 text-xl font-extrabold">{title as string}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-300">{text as string}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="screenshots" className="scroll-mt-24 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Product tour"
              title="Real screens from the working software"
              description="Explore the dashboard, listings, pipeline, public booking flow and billing experience your agency will use every day."
            />

            <div className="mt-12 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="ViewFlow product screenshots">
              {tourItems.map((item) => {
                const selected = item.id === activeTour;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTour(item.id)}
                    className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${selected ? 'bg-slate-950 text-white shadow-lg shadow-slate-950/20' : 'border border-slate-300 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700'}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 grid items-center gap-8 rounded-[2rem] border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-6 lg:grid-cols-[0.72fr_1.28fr] lg:p-8" role="tabpanel" aria-label={`${selectedTour.label} screenshot`}>
              <div className="px-2 py-4 sm:px-4">
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600">{selectedTour.eyebrow}</p>
                <h3 className="mt-4 text-3xl font-black tracking-tight text-slate-950">{selectedTour.title}</h3>
                <p className="mt-4 leading-7 text-slate-600">{selectedTour.description}</p>
                <ul className="mt-6 space-y-3">
                  {selectedTour.points.map((point) => (
                    <li key={point} className="flex items-center gap-3 text-sm font-bold text-slate-800">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><Check className="h-3.5 w-3.5" /></span>
                      {point}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => openAuth('login')} className="mt-8 inline-flex items-center gap-2 font-extrabold text-blue-700 transition hover:text-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                  Try this in the live demo <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <BrowserFrame src={selectedTour.image} alt={selectedTour.alt} />
            </div>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Built for every side of the viewing"
              title="Clear value for agencies, agents and buyers"
              description="ViewFlow keeps the public experience simple while giving the agency the operational detail needed to follow every opportunity through."
            />
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {[
                [Building2, 'Agency owners', 'See listings, pipeline value, scheduled viewings, billing and team follow-up from one operational view.', ['Portfolio visibility', 'Subscription plans', 'Exports and reporting']],
                [UserRoundCheck, 'Agents', 'Start with today’s appointments and reminders, then update leads and tasks without switching tools.', ['Daily action list', 'Lead history', 'Calendar and follow-ups']],
                [MessagesSquare, 'Buyers and renters', 'Open a property link, choose a suitable viewing time and submit contact details in a focused booking flow.', ['No account needed to book', 'Clear available slots', 'Property details up front']],
              ].map(([Icon, title, text, points]) => {
                const RoleIcon = Icon as typeof Building2;
                return (
                  <article key={title as string} className="rounded-3xl border border-slate-200 bg-[#fbfcfe] p-7 shadow-sm sm:p-8">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700"><RoleIcon className="h-6 w-6" /></span>
                    <h3 className="mt-6 text-xl font-extrabold text-slate-950">{title as string}</h3>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{text as string}</p>
                    <ul className="mt-6 space-y-2.5 border-t border-slate-200 pt-5 text-sm font-semibold text-slate-700">
                      {(points as string[]).map((point) => <li key={point} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{point}</li>)}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="technology" className="scroll-mt-24 py-20 sm:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
            <div>
              <SectionHeading
                align="left"
                eyebrow="Technology & ownership"
                title="A modern full-stack product you can deploy and extend"
                description="The frontend and companion API are separate, documented projects, so a buyer can brand, host and continue developing the platform without untangling a single-file demo."
              />
              <div className="mt-8 flex flex-wrap gap-2.5" aria-label="Technology stack">
                {['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Express 5', 'MongoDB', 'Stripe', 'Cloudinary'].map((tech) => (
                  <span key={tech} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm">{tech}</span>
                ))}
              </div>
              <Link href="/docs" className="mt-8 inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 font-bold text-slate-800 shadow-sm transition hover:border-blue-300 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
                <BookOpen className="h-4 w-4" /> Read the documentation
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [Code2, 'Frontend source', 'Next.js App Router interface with landing, dashboard, booking and documentation views.'],
                [ServerCog, 'Companion API', 'Express and MongoDB backend for auth, properties, leads, viewings, tasks, settings and payments.'],
                [LockKeyhole, 'Session security', 'Credentialed API requests with an HttpOnly session cookie and agency-scoped workspace data.'],
                [CircleDollarSign, 'Stripe integration', 'Checkout and billing-portal flows for monthly or yearly agency subscriptions.'],
                [Database, 'Operational data', 'Properties, prospects, appointments, tasks, notifications and reminder settings in one model.'],
                [FileCheck2, 'Setup guidance', 'Environment, deployment and API documentation for Vercel plus hosted API, or a VPS-style route.'],
              ].map(([Icon, title, text]) => {
                const TechIcon = Icon as typeof Code2;
                return (
                  <article key={title as string} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <TechIcon className="h-7 w-7 text-blue-600" aria-hidden="true" />
                    <h3 className="mt-5 font-extrabold text-slate-950">{title as string}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{text as string}</p>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-6 rounded-[2rem] bg-slate-950 p-7 text-white sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-blue-300">What is included</p>
                <h3 className="mt-3 text-3xl font-black tracking-tight">Launch the agency workflow, not just a landing page</h3>
              </div>
              <ul className="grid gap-3 text-sm font-semibold text-slate-200 sm:grid-cols-2">
                {[
                  'Premium landing and auth flow',
                  'Agency dashboard and notifications',
                  'Properties and public booking pages',
                  'Lead pipeline and viewing calendar',
                  'Tasks, settings and reminder templates',
                  'Stripe plans and billing screens',
                  'In-app documentation',
                  'Dark and light themes',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 rounded-2xl bg-white/[0.06] px-4 py-3 ring-1 ring-white/10">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />{item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="pricing" className="scroll-mt-24 border-y border-slate-200 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              eyebrow="Agency pricing"
              title="Plans that grow from solo agent to brokerage"
              description="Start with a 30-day trial, then choose monthly or yearly billing. Subscription checkout and plan management are handled through Stripe."
            />
            <div className="mt-9 flex justify-center">
              <div className="inline-flex rounded-full border border-slate-300 bg-slate-100 p-1" aria-label="Billing period">
                {(['monthly', 'yearly'] as const).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    aria-pressed={billingCycle === cycle}
                    onClick={() => setBillingCycle(cycle)}
                    className={`rounded-full px-5 py-2.5 text-sm font-extrabold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${billingCycle === cycle ? 'bg-slate-950 text-white shadow' : 'text-slate-600 hover:text-slate-950'}`}
                  >
                    {cycle}{cycle === 'yearly' ? ' · save 20%' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-3">
              {plans.map((plan) => (
                <article key={plan.name} className={`relative flex flex-col rounded-[1.75rem] p-7 sm:p-8 ${plan.featured ? 'bg-slate-950 text-white shadow-2xl shadow-blue-950/20 ring-4 ring-blue-600/15 lg:-translate-y-3' : 'border border-slate-200 bg-[#fbfcfe] shadow-sm'}`}>
                  {plan.featured && <span className="absolute -top-3.5 left-7 rounded-full bg-blue-600 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white shadow-lg shadow-blue-600/30">Most popular</span>}
                  <h3 className="text-xl font-extrabold">{plan.name}</h3>
                  <p className={`mt-2 min-h-12 text-sm leading-6 ${plan.featured ? 'text-slate-300' : 'text-slate-600'}`}>{plan.description}</p>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="text-5xl font-black tracking-tight">${billingCycle === 'monthly' ? plan.monthly : plan.yearly}</span>
                    <span className={`pb-1.5 text-sm font-semibold ${plan.featured ? 'text-slate-400' : 'text-slate-500'}`}>/ month</span>
                  </div>
                  <p className={`mt-2 text-xs font-semibold ${plan.featured ? 'text-blue-300' : 'text-slate-500'}`}>
                    {billingCycle === 'yearly' ? 'Billed yearly' : 'Billed monthly'} · 30-day trial
                  </p>
                  <ul className={`mt-7 flex-1 space-y-3 border-t pt-6 text-sm font-semibold ${plan.featured ? 'border-white/10 text-slate-200' : 'border-slate-200 text-slate-700'}`}>
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />{feature}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => openAuth('register')}
                    className={`mt-8 w-full rounded-full px-6 py-3.5 font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${plan.featured ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 hover:bg-blue-500' : 'border border-slate-300 bg-white text-slate-900 hover:border-blue-400 hover:text-blue-700'}`}
                  >
                    Start free trial
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-6 py-14 text-center text-white shadow-2xl shadow-blue-900/20 sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl" aria-hidden="true" />
              <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl" aria-hidden="true" />
              <div className="relative mx-auto max-w-3xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] ring-1 ring-white/25">
                  <KeyRound className="h-3.5 w-3.5" /> Live product walkthrough
                </span>
                <h2 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl">See ViewFlow running before you decide</h2>
                <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-blue-100">
                  Open the software, explore the agency workspace and follow the same journey from listing to viewing, pipeline and billing.
                </p>
                <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
                  <button type="button" onClick={() => openAuth('login')} className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-4 font-extrabold text-blue-700 shadow-xl transition hover:-translate-y-0.5 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-700">
                    <Play className="h-5 w-5 fill-current" /> Open Live Demo
                  </button>
                  <button type="button" onClick={() => openAuth('register')} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-8 py-4 font-extrabold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                    Create agency account <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-5 flex items-center justify-center gap-2 text-sm font-medium text-blue-100">
                  <ShieldCheck className="h-4 w-4" /> 30-day trial · No card required to start
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600">
              <Compass className="h-5 w-5 text-white" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-black tracking-tight">View<span className="text-blue-600">Flow</span></span>
              <span className="block text-xs font-medium text-slate-500">Real Estate CRM & Viewing Booking</span>
            </span>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-600" aria-label="Footer">
            <a href="#features" className="hover:text-blue-700">Features</a>
            <a href="#workflow" className="hover:text-blue-700">Workflow</a>
            <a href="#screenshots" className="hover:text-blue-700">Screenshots</a>
            <a href="#pricing" className="hover:text-blue-700">Pricing</a>
            <Link href="/docs" className="hover:text-blue-700">Docs</Link>
          </nav>
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} ViewFlow. Built for modern agencies.</p>
        </div>
        <div className="border-t border-slate-100 py-4 text-center text-xs font-medium text-slate-400">
          <Layers3 className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
          Next.js · Express · MongoDB · Stripe
        </div>
      </footer>

      <AuthModal
        key={authMode}
        isOpen={showModal}
        initialMode={authMode}
        onClose={() => setShowModal(false)}
        onSuccess={() => {
          setShowModal(false);
          onLoginSuccess();
        }}
      />
    </div>
  );
};

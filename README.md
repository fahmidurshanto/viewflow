# ViewFlow — Real Estate CRM (Frontend)

ViewFlow is a real estate CRM and viewing-calendar web app for agencies and
agents. It brings properties, leads, viewing appointments, follow-up tasks and
subscription billing into one dashboard, with a public booking page that lets
clients book a property viewing themselves.

This repository is the **frontend**. It talks to the companion API server in
[viewflow-server](https://github.com/fahmidurshanto/viewflow-server), which
must be running for login, data and billing to work.

## Features

- **Landing page + auth** — marketing landing view with register / login
  (session handled by the API via an HttpOnly cookie).
- **Overview dashboard** — headline metrics from the analytics API
  (properties, leads, viewings, conversion) with quick navigation.
- **Properties** — list, search and filter properties (sale/rent, type,
  status), create/edit/delete listings, upload property images, and share a
  public booking link per property.
- **Lead pipeline** — visual board of leads by stage
  (Enquiry → Contacted → Viewing → Offer → Closed), lead details, notes and
  activity history.
- **Viewing calendar** — schedule viewings, see availability, update viewing
  status and record feedback. The API rejects double-bookings for the same
  slot.
- **Tasks & follow-ups** — create and track tasks with priority, due date and
  links to a lead or property.
- **Notifications** — activity feed with unread state (bookings, stage
  changes, reminders).
- **Plans & billing** — Starter / Growth / Enterprise plans with monthly or
  yearly billing through Stripe Checkout, plus the Stripe billing portal.
  Plan limits (e.g. property count, WhatsApp, PDF export) gate features in
  the UI.
- **Settings & integrations** — agency profile, email/WhatsApp reminder
  templates and toggles, and test-send buttons.
- **Exports** — CSV export and printable PDF-style reports.
- **In-app docs** — interactive documentation view, also reachable at
  `/docs`.
- **Dark / light theme** throughout, with toast notifications.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16.4 (App Router, Turbopack) |
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Icons / toasts | lucide-react, sonner |
| Dates | date-fns |
| Utilities | clsx, tailwind-merge |
| Lint | ESLint 9 (eslint-config-next) |

## Pages and views

The dashboard is a single-page shell at `/`: signed-out visitors see the
landing view, signed-in users get the app with sidebar tabs.

| Route / tab | What it shows |
| --- | --- |
| `/` — Landing | Marketing page with login/register |
| `/` — Dashboard | Overview metrics |
| `/` — Properties | Property listings and management |
| `/` — Lead Pipeline | Leads board by stage |
| `/` — Viewing Calendar | Scheduled viewings |
| `/` — Tasks & Follow-ups | Task list |
| `/` — Plans & Billing | Subscription plans and Stripe billing |
| `/` — Settings & Integrations | Agency and reminder settings |
| `/` — Docs | In-app documentation |
| `/book/[propertyId]` | Public viewing-booking page for one property |
| `/docs` | Documentation page |

## Getting started

Prerequisites: Node.js and npm, plus the
[viewflow-server](https://github.com/fahmidurshanto/viewflow-server) API
running (default `http://localhost:5000`).

```bash
git clone https://github.com/fahmidurshanto/viewflow.git
cd viewflow
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

Create a `.env.local` file if the API is not on the default address:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No | Base URL of the ViewFlow API, including `/api`. Defaults to `http://localhost:5000/api`. |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server (port 3000) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

There is no automated test suite in this repository yet.

## Project structure

```text
app/          Routes: / (landing + dashboard shell), /book/[propertyId], /docs
components/   Views (Dashboard, Properties, Pipeline, Calendar, Tasks,
              Pricing, Settings, Docs, Landing) and shared UI
context/      AuthContext, ThemeContext
hooks/        usePlanAccess (plan feature gating)
lib/          api.ts (API client), plans.ts (plan tiers), exportUtils.ts
types/        Shared TypeScript types (Property, Lead, Viewing, Task, ...)
public/       Static assets
```

## How it connects to the API

All data goes through `lib/api.ts`, a small `fetch` wrapper that sends
credentials (`credentials: 'include'`) so the API's HttpOnly session cookie
is used. Endpoints used include `/auth`, `/properties`, `/leads`,
`/viewings` (including `/viewings/public-book` for the public booking page),
`/tasks`, `/analytics`, `/settings`, `/activities`, `/upload` and
`/payment` (Stripe checkout/portal). See the
[server README](https://github.com/fahmidurshanto/viewflow-server) for the
full API reference.

## Plans

| Plan | Monthly | Yearly (per month) | Highlights |
| --- | --- | --- | --- |
| Starter | $29 | $23 | Up to 15 properties, lead pipeline |
| Growth | $79 | $63 | Unlimited properties, WhatsApp reminders, PDF export, custom templates |
| Enterprise | $199 | $159 | Everything in Growth, plus whitelabel |

## Deployment notes

- Build with `npm run build` and serve with `npm run start`, or deploy to any
  Next.js host.
- Set `NEXT_PUBLIC_API_URL` to the deployed API URL **before** building —
  it is inlined into the client bundle.
- The API's `FRONTEND_URL` must match this app's origin, because the API
  uses credentialed CORS and cookies.

## Companion repository

- Backend API: [viewflow-server](https://github.com/fahmidurshanto/viewflow-server)
  (Express 5 + MongoDB)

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
  templates and toggles, and test-send buttons. Live delivery is optional
  and uses your own provider credentials on the server (Gmail SMTP for
  email, Meta WhatsApp Cloud API for WhatsApp); without them, messages
  are simulated and only logged.
- **Exports** — CSV export and printable PDF-style reports.
- **In-app docs** — interactive documentation view, also reachable at
  `/docs`.
- **Dark / light theme** throughout, with toast notifications.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack) |
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Icons / toasts | lucide-react, sonner |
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

Prerequisites: Node.js 20+ (see `.nvmrc`) and npm, plus the
[viewflow-server](https://github.com/fahmidurshanto/viewflow-server) API
running (default `http://localhost:5000`).

```bash
git clone https://github.com/fahmidurshanto/viewflow.git
cd viewflow
npm ci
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
lib/          api.ts (API client), plans.ts (plan tiers), exportUtils.ts,
              templateTokens.ts (reminder template placeholders)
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
| Growth | $79 | $63 | Unlimited properties, WhatsApp reminders (Meta Cloud API, when configured), PDF export, custom templates |
| Enterprise | $199 | $159 | Everything in Growth, highest limits |

## Deployment

Two supported routes. In both, set `NEXT_PUBLIC_API_URL` to the deployed
API URL (including `/api`) **before** building — it is inlined into the
client bundle — and set the API's `FRONTEND_URL` to this app's origin,
because the API uses credentialed CORS and cookies.

### Route A — Vercel (frontend) + cPanel/Passenger hosting (API)

This is the setup the live demo runs on.

1. Deploy the API first (see the server README, Route A) and note its URL,
   e.g. `https://api.example.com`.
2. In Vercel: Add New → Project → import this repository. Framework
   preset: Next.js (auto-detected), root directory `./`.
3. Add the environment variable
   `NEXT_PUBLIC_API_URL=https://api.example.com/api` for Production (and
   Preview if you use preview deployments), then Deploy.
4. Set `FRONTEND_URL=https://<your-vercel-domain>` in the API's `.env`
   and restart the API (on Passenger hosting:
   `mkdir -p tmp && touch tmp/restart.txt` in the API folder).

### Route B — VPS / Docker / local

```bash
git clone https://github.com/fahmidurshanto/viewflow.git
cd viewflow
npm ci
NEXT_PUBLIC_API_URL=https://api.example.com/api npm run build
npm run start        # serves on port 3000
```

Put it behind your reverse proxy (nginx/Caddy) with HTTPS, or run the same
commands in a Node 20+ container. For local development, `npm run dev`
with the API on `http://localhost:5000` needs no environment variable.

## Companion repository

- Backend API: [viewflow-server](https://github.com/fahmidurshanto/viewflow-server)
  (Express 5 + MongoDB)

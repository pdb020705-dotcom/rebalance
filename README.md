# Rebalance

**Turn an overwhelming workload into one manageable next step.**

[Try the public demo](https://rebalance-x7pl.onrender.com/) · Built for **Ryze Hacks 2026**

Rebalance is an AI-powered productivity and wellbeing app for students who know what they need to finish but struggle to get started. Describe an assignment, choose how much time and energy you have, and Rebalance suggests a place to begin.

## Why we built it

A to-do list can tell you that a research paper is due on Friday and still leave you staring at a blank page. When several assignments compete for attention, deciding where to start can become another reason to procrastinate.

We built Rebalance around a smaller question — **what can I do with the time and energy I have right now?** For example, a student with ten minutes before class might start by writing down one question their paper needs to answer. If that still feels too big, they can ask for a smaller step.

## What you can do today

- **Break down an assignment.** Enter a description and an optional deadline. Gemini generates an ordered list of steps with estimated durations.
- **Simplify a difficult step.** Ask Gemini to split the current step into smaller actions while keeping the rest of the assignment intact.
- **Check in with your capacity.** Set your available minutes and energy level. Rebalance favors steps that fit both.
- **Reassess deadlines.** Add or edit a deadline and review workload warnings as time passes or you complete work.
- **Choose an assignment manually.** Select a task to focus on its next unfinished step, even when another task ranks higher.
- **Track a session.** Completing steps uses their estimated minutes from your session budget. You can continue beyond the budget or start a new session.
- **Undo the last completion.** Reopen the step and remove its estimated time from the session total.
- **Pick up where you left off.** The browser saves assignments, completion status, deadlines, capacity settings, the selected assignment and theme.
- **Choose from six themes.** Modern Dark, Organic Calm, Soft Midnight, Warm Linen, Rose Sand and Terracotta.

## How Rebalance decides what comes next

Gemini proposes steps and durations. Two TypeScript functions in the browser use those estimates to answer different questions.

### Which step should I try?

The [recommendation algorithm](src/algorithms/recommendNextStep.ts) considers the first unfinished step of each assignment, or just the selected assignment when you choose one manually. It ranks candidates in this order.

1. **Capacity fit.** A step fits if its estimate is within both the remaining session time and the energy limit. Low energy allows 5 minutes, medium 25 and high 60.
2. **Urgency.** For each assignment, subtract its estimated unfinished work from the time until its deadline. Less spare time raises urgency in bands. Overdue work has the highest urgency and undated work the lowest.
3. **Duration.** When fit and urgency match, the shorter step wins.

If no step fits, Rebalance can still suggest one and flag that it exceeds the current budget.

### Can the workload fit before each deadline?

The [workload check](src/algorithms/getWorkloadAlerts.ts) sorts unfinished assignments by deadline and flags overdue work separately. For upcoming deadlines, it adds up all unfinished work due by each deadline. A negative time margin means **at risk**. A margin from zero through 120 minutes triggers a **soon** warning.

For example, suppose one assignment needs 40 minutes and is due in an hour. A second needs 60 minutes and is due in 90 minutes. Each looks possible on its own, but together they need 100 minutes. Rebalance flags the second deadline as at risk.

## Architecture

```text
Browser
  React + TypeScript ── localStorage
  Recommendations and workload checks
          │
          │ Same-origin HTTP
          ▼
Node.js + Express on Render
  ├── /                 Compiled Vite frontend (dist/)
  ├── /api/health       Service health
  └── /api/tasks/*      Request validation and limits
                              │
                              ▼
                        Google Gemini
                        Zod output validation on the server
```

The frontend uses Tailwind CSS and Lucide React. The server runs TypeScript through `tsx` and calls Gemini through `@google/genai`. Vite builds the frontend, TypeScript checks both projects, and Oxlint handles linting.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Check that Express is responding |
| `POST /api/tasks/decompose` | Generate an assignment and its steps from a description |
| `POST /api/tasks/rebalance` | Simplify a step using its title, estimated minutes and assignment description |

Task generation and simplification send the relevant text to Gemini through Express. The API key stays on the server. The two routes share limits of 15 requests per client IP and 60 total per rolling minute, with up to five concurrent requests per process. HTTP 429 responses include a `Retry-After` header.

## Run locally

### Prerequisites

- Node.js 22.12 or newer and npm
- A Google Gemini API key with access to the configured model
- A local copy of this repository

From the repository root, install the locked dependencies.

```sh
npm ci
```

Create a file named `.env` in the repository root. Replace the placeholder with your own key. Leave the optional model override commented out to use the default in [server/gemini.ts](server/gemini.ts).

```dotenv
GEMINI_API_KEY=<your-gemini-api-key>
# GEMINI_MODEL=<optional-gemini-model-id>
```

Keep `.env` out of Git. Never put the key in a `VITE_` variable.

### Development

Run the API and frontend in separate terminals from the repository root.

```sh
# Terminal 1 — Express with automatic restarts
npm run dev:server
```

```sh
# Terminal 2 — Vite with hot reload
npm run dev
```

Open the local URL printed by Vite, usually [localhost:5173](http://localhost:5173). Vite proxies relative `/api` requests to `http://127.0.0.1:3001`. Leave `PORT` unset during development to match that proxy.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run Oxlint |
| `npx tsc -b` | Check the TypeScript projects |
| `npm run build` | Check types and build the frontend into `dist/` |
| `npm run preview` | Preview the Vite build only. Use Express for the full application. |

## Production and deployment

### Run the production build locally

Run `npm run build`, then start Express with `NODE_ENV` set to `production`.

```sh
# macOS or Linux
NODE_ENV=production npm start
```

```powershell
# Windows PowerShell
$env:NODE_ENV = "production"
npm start
```

With the default port, open [the app](http://localhost:3001/) and [the health endpoint](http://localhost:3001/api/health). The expected health response is `{"status":"ok"}`. This checks Express only. Generating a task also exercises the Gemini integration.

### Deploy to Render

Create one **Node.js Web Service** connected to the repository. Use the repository root and configure the following settings.

| Setting | Value |
| --- | --- |
| Build command | `npm ci --include=dev && npm run build` |
| Start command | `npm start` |
| Health check path | `/api/health` |
| `NODE_ENV` | `production` |
| `GEMINI_API_KEY` | `<your-gemini-api-key>` as a secret |
| `GEMINI_MODEL` | `<optional-gemini-model-id>` or leave unset |

Render supplies `PORT` and `RENDER` automatically. Express binds to `0.0.0.0` in production and serves both `dist/` and the API. On Render it trusts one proxy hop for client IP limits. After deployment, check the service URL and `/api/health`.

## Current limitations

- **Browser-local storage.** Clearing site data can erase saved assignments. There is no cross-device sync, and the current session budget usage resets on reload.
- **No authentication.** Anyone using the same browser profile can access its saved work. Avoid entering sensitive information.
- **Approximate timing.** Session progress uses estimates rather than elapsed time. Deadline checks assume the time before a deadline is available for work and cannot account for classes, sleep or other commitments.
- **AI availability and quality.** Generated steps may need review. Generation and simplification depend on network access, model availability and API quotas.
- **Free hosting cold starts.** The public demo may take longer to respond after a period of inactivity.

## Roadmap

These ideas are planned for future exploration and are not available in the current release.

- Let students edit generated steps and adjust duration estimates.
- Offer optional elapsed-time tracking to compare estimates with actual work.
- Account for breaks and unavailable hours in deadline checks.
- Explore opt-in accounts and cross-device sync while retaining a local-only option.

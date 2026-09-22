# SOP Management System

React client for creating, reviewing, and reading departmental Standard Operating Procedures.

## Overview

This app is the browser UI for the SOP Management System. Users sign in with a display name and password. What they can see depends on role: administrators manage users and SOP drafts; GM / Boss 1 / Boss 2 approve or reject pending SOPs; employees only open active SOPs for their department.

The API lives in a separate repository: [sop-backend](https://github.com/mohammadsaqib2064/sop-backend).

## Problem

Paper or shared-drive SOP libraries do not enforce who may draft a procedure, who must sign it off, or which version employees are allowed to follow. This UI exists so those rules are visible in the product instead of sitting in an email thread.

## Solution

The client talks to the Express API over REST. After login, a JWT is stored in `localStorage` and attached to later requests. Routes and navigation are filtered by role. Creating or editing an SOP, user approval, and the three-reviewer sign-off all go through the backend; this repo does not persist SOP data itself.

## Features

- Login by name and password
- Admin dashboard: department count and SOP totals (active / pending / rejected)
- Department cards that link into the SOP list
- SOP list with search; employees only see active SOPs for their department
- SOP detail with numbered steps and current status
- Admin create / edit SOP (content edits send the SOP back to pending review)
- GM, Boss 1, and Boss 2 approve or reject a pending SOP (one vote per role)
- Admin user list: approve pending accounts, delete users, create accounts
- Session restore from `localStorage`; 401 responses (other than login failure) clear the session and return to `/login`

There is no self-serve public signup screen. New accounts are created by an admin (same `/api/auth/register` endpoint). New users stay unapproved until an admin approves them.

## Demo accounts

None. This repo has no on-page demo login and no default admin password. An administrator must create and approve the first user (or insert one in MongoDB).

## Tech stack

- React 18
- Vite 5
- React Router 6
- Axios
- Tailwind CSS 3
- Lucide React

## Architecture / flow

1. `main.jsx` mounts the router and auth provider.
2. Unauthenticated users hit `/login`. Authenticated traffic goes through `ProtectedRoute` and `MainLayout` (sidebar, header, footer).
3. `src/api/config.js` sets the Axios `baseURL` from `VITE_API_URL` (default `http://localhost:5000/api`). `src/api/axios.js` sends `Authorization: Bearer <token>`.
4. Role helpers in `src/utils/permissions.js` drive nav items and which SOP statuses the UI will show. The API still enforces visibility.

```
Login → JWT in localStorage
      → Admin / GM / Boss: /dashboard, /departments, /sops, (admin) /users
      → Employee: /sops and /sops/:id only
```

## Project structure

```
src/
  api/           Axios instance, `config.js` (`VITE_API_URL`), REST helpers
  components/    Shared UI (sidebar, header, toasts, badges)
  context/       Auth and toast providers
  layouts/       Authenticated shell
  pages/         Route screens
  utils/         Role checks
index.html
vite.config.js
tailwind.config.js
vercel.json      SPA rewrite to index.html
```

## Environment variables

Copy `.env.example` to `.env`. Do not commit real values.

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_API_URL` | Backend API prefix including `/api` | `http://localhost:5000/api` |

Vite exposes only `VITE_*` variables to the browser.

## Local development

Requires Node.js and a running backend (see the backend README).

```bash
cp .env.example .env
npm install
npm run dev
```

Vite serves the app on port 5173 (`vite.config.js`).

| Script | Command |
| --- | --- |
| Dev server | `npm run dev` |
| Production build | `npm run build` |
| Preview build | `npm run preview` |

There is no lint or test script in `package.json`.

## Build

```bash
npm run build
```

Output is written to `dist/`.

## Deployment

`vercel.json` rewrites all paths to `index.html`, which matches a Vercel static deploy of the Vite build. Set `VITE_API_URL` in the host’s environment to the public API base (including `/api`). No live production URL is recorded in this repository.

## Backend

- Repository: https://github.com/mohammadsaqib2064/sop-backend
- Local API default: `http://localhost:5000/api`

# CLAUDE.md — unwita-frontend-template

This file provides guidance to Claude Code when working with code in this repository.

## Project Overview

A production-ready React + TypeScript frontend template by **Unwita Insights**.
Built with Vite, shadcn/ui, and Supabase Auth. Optional add-ons for CASL permissions,
feature flags, Recharts, and OpenAPI code generation are available via `/add-*` skills.

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server
npm run build        # Production build (tsc + vite build)
npm run typecheck    # Type check without emit
npm run lint         # ESLint
npm run test         # Run tests (vitest)
npm run test:watch   # Watch mode
npm run test:coverage # Coverage report
```

## Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript
- **Build**: Vite 5
- **Router**: React Router v6
- **UI**: Radix UI + shadcn/ui + Tailwind CSS
- **Icons**: Lucide React
- **Auth**: Supabase Auth
- **Validation**: Zod + custom utils in src/lib/validation.ts
- **Notifications**: React Hot Toast (custom CustomToaster)
- **Testing**: Vitest + React Testing Library + jsdom

### Project Structure

```
src/
├── components/
│   ├── auth/       # ProtectedRoute, RedirectIfAuthenticated
│   ├── layout/     # Navbar, Breadcrumb, Footer, MainShell
│   └── ui/         # shadcn/ui base primitives
├── config/
│   └── env.ts      # Zod-validated env vars
├── constants/
│   └── timing.ts   # Toast durations, pagination, API constants
├── hooks/          # useDebounce, useDragScroll, useTableSort
├── lib/
│   ├── utils.ts    # cn() helper
│   ├── validation.ts
│   └── toastUtils.ts
├── pages/          # Route pages (Dashboard, Login, Profile, NotFound)
├── services/
│   ├── auth/       # Supabase authClient, tokenManager, session, useAuth
│   └── api/        # apiConfig, http, types, apiClientFactory
├── types/          # Global TypeScript types
├── App.tsx
├── AppRouter.tsx
└── index.tsx
tests/
└── unit/
    └── components/ # Component tests
```

## Key Customization Points

### 1. App Name & Branding
- `src/components/layout/Navbar.tsx` — `APP_NAME`, `APP_TAGLINE`
- `src/components/layout/Footer.tsx` — `APP_NAME`, `COMPANY_NAME`
- `src/pages/Login.tsx` — `APP_NAME`, `APP_TAGLINE`
- `index.html` — `<title>`

### 2. Navigation Items
Add items to `NAV_ITEMS` in `src/components/layout/Navbar.tsx`.

### 3. Routes
Add routes in `src/AppRouter.tsx`.

### 4. API Integration
Register API clients in `src/services/api/apiClientFactory.ts`.

## Optional Add-ons

Install these on demand using Claude Code skills:

| Skill | What it adds |
|---|---|
| `/add-casl` | CASL role-based permissions (`@casl/ability` + `@casl/react`) |
| `/add-feature-flags` | Feature flag support via `flagged` |
| `/add-recharts` | Chart components via `recharts` |
| `/add-openapi` | OpenAPI client code generation (`openapi-generator-cli`) |
| `/setup` | Full project setup: pull template, branding, env, deps, optional Cloudflare Pages deploy |
| `/deploy` | Build and deploy (or redeploy) to Cloudflare Pages |

Template files and manual install instructions live in `_addons/`.
Full setup flow documentation is in [`SETUP_GUIDE.md`](SETUP_GUIDE.md).

## Project Setup Automation

When a user says "set up this project", "configure this template", or runs `/setup`,
follow this sequence:

1. **Detect** whether the template is already present (check for `package.json`).
   - If missing, **pull the template**: ask for the template repo URL, clone it,
     move files into the current directory, remove template `.git`, re-init git.
     Do NOT ask for GitHub remote here — that's handled in step 8 if needed.
   - If present, skip to step 2.
2. **Ask** for: app name, tagline, company name, Supabase URL (optional),
   Supabase anon key (optional), API base URL (default `http://localhost:8000`).
   Do NOT ask about Cloudflare here — that comes after the build.
3. Run `npm install`.
4. Read `.env.example`, substitute the user's values, write the result to `.env`.
   If no Supabase creds provided, set `VITE_BYPASS_AUTH=true`.
5. Edit `src/config/app.ts` — set `name`, `tagline`, `company` in `APP_CONFIG`.
6. Edit `index.html` — update `<title>` and `<meta name="description">`.
7. Run `npm run typecheck && npm run build` — stop if either fails.
8. After build passes, **ask**: "Would you like to deploy to Cloudflare Pages?"
   If yes, a GitHub repo is **required** — check for a remote, and if missing,
   create one via `gh repo create` or accept an existing URL.
   Then present two auto-deploy options and let the user choose:
   - **Option A — Cloudflare Dashboard**: Initial deploy via wrangler, then guide
     user to connect GitHub repo in Cloudflare dashboard for auto-deploy.
   - **Option B — GitHub Actions**: User creates a Cloudflare API token, Claude adds
     it as a GitHub secret via `gh`, creates `.github/workflows/deploy.yml`, and
     every push to `main` auto-deploys.
   - Claude recommends an option based on user context (simplicity vs CI control).
   - Both options do an initial `wrangler pages deploy dist` for a live URL.
9. If git was initialized in step 1, create initial commit and optionally push.
10. Print a summary with all configured values, live URL, auto-deploy status,
    and next-step suggestions.

For one-off redeployment after code changes, run `/deploy`.

## Code Standards

### Toast Notifications
- Always show toasts for API call results (success & failure)
- Use `showToast` from `@/lib/toastUtils` — never `toast()` directly
- Never display raw objects or `[object Object]` to users
- Error messages must be human-readable

### UI/UX Design Philosophy
- Premium, spotless UI with customer-first approach
- Consistent use of shadcn/ui primitives
- Responsive (mobile-first, max-w-[1440px] desktop container)
- All form inputs must have labels and validation feedback

### TypeScript
- Strict mode enabled — no `any` without justification
- Use path alias `@/` for all internal imports

### Security
- Input sanitization via `sanitizeTextInput` before API calls
- No secrets in code — use `.env` (see `.env.example`)
- Auth via Supabase JWT — roles read from `app_metadata` only
- Never store roles in `localStorage`/`sessionStorage`

## important-instruction-reminders
Do what has been asked; nothing more, nothing less.
NEVER create files unless absolutely necessary.
ALWAYS prefer editing existing files over creating new ones.
NEVER proactively create documentation files (*.md) unless explicitly requested.

- **Toast Notifications**: Always show user-friendly toast notifications for API calls.
  Display success on success, clear error messages on failure.
  Never show `<object>` or `[object Object]` to users.
- **UI/UX**: Expert in UI/UX design — always create high-quality, premium, spotless UI.

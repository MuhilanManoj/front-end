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
| `/setup` | Full project setup: branding, env, deps, optional Cloudflare Pages deploy |
| `/deploy` | Build and deploy (or redeploy) to Cloudflare Pages |

Template files and manual install instructions live in `_addons/`.

## Project Setup Automation

When a user says "set up this project", "configure this template", or runs `/setup`,
follow this sequence:

1. **Ask** for: app name, tagline, company name, Supabase URL (optional),
   Supabase anon key (optional), API base URL (default `http://localhost:8000`),
   and whether to deploy to Cloudflare Pages.
2. Run `npm install`.
3. Read `.env.example`, substitute the user's values, write the result to `.env`.
   If no Supabase creds provided, set `VITE_BYPASS_AUTH=true`.
4. Edit `src/config/app.ts` — set `name`, `tagline`, `company` in `APP_CONFIG`.
5. Edit `index.html` — update `<title>` and `<meta name="description">`.
6. Run `npm run typecheck && npm run build` — stop if either fails.
7. If Cloudflare deploy requested:
   - Ensure `wrangler` is installed (`npm install --save-dev wrangler`).
   - Ensure user is logged in (`npx wrangler whoami`, else `npx wrangler login`).
   - Create project: `npx wrangler pages project create <name> --production-branch main`.
   - Deploy: `npx wrangler pages deploy dist --project-name <name>`.
8. Print a summary with all configured values, live URL, and next-step suggestions.

For redeployment after code changes, run `/deploy` or say "deploy to Cloudflare".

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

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
| `/setup` | Project setup: branding, env, deps, build, optional Cloudflare Pages deploy |
| `/deploy` | Build and deploy (or redeploy) to Cloudflare Pages |

Template files and manual install instructions live in `_addons/`.
Full setup flow documentation is in [`SETUP_GUIDE.md`](SETUP_GUIDE.md).

## Project Setup Automation — MANDATORY SKILL INVOCATION

**CRITICAL RULE: You MUST invoke the `/setup` skill (via the Skill tool) for ANY of
the following user requests. NEVER perform setup steps manually by following instructions
in this file. The `/setup` skill contains the full, authoritative setup procedure.**

**Trigger phrases** — if the user's message matches ANY of these patterns, invoke `/setup`:
- "set up this project" / "setup this project" / "setup"
- "configure this template" / "configure this project"
- "clone this template and set up" / "clone and set up"
- Any message containing the template repo URL AND words like "set up", "setup",
  "configure", "initialize", "init", "start", "get started", "bootstrap"
- "use this template" / "start from this template"
- `/setup`

**What to do when triggered:**
1. If the user provides a clone URL and the repo isn't cloned yet, clone it first:
   ```bash
   git clone <url> .
   ```
2. Then IMMEDIATELY invoke the `/setup` skill using the Skill tool. Do NOT manually
   read or follow the steps — the skill handles everything.

**What NOT to do:**
- Do NOT read the SKILL.md and execute steps yourself — use the Skill tool
- Do NOT skip the skill because you "already know the steps" from this file
- Do NOT partially set up the project and then invoke the skill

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

# CLAUDE.md — unwita-frontend-template

This file provides guidance to Claude Code when working with code in this repository.

## Project Overview

A production-ready React + TypeScript frontend template by **Unwita Insights**.
Built with Vite, shadcn/ui, Supabase Auth, CASL permissions, and OpenAPI code generation.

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
npm run generate-api # Generate API client from OpenAPI spec (see .env.example)
```

## Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript
- **Build**: Vite 5
- **Router**: React Router v6
- **UI**: Radix UI + shadcn/ui + Tailwind CSS
- **Icons**: Lucide React
- **Auth**: Supabase Auth
- **Permissions**: CASL (@casl/ability + @casl/react)
- **Feature Flags**: flagged
- **API**: Axios + OpenAPI code generation (typescript-axios)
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
│   ├── casl/       # CASL abilities, AbilityContext, policy.json
│   ├── env.ts      # Zod-validated env vars
│   └── featureFlags.ts
├── constants/
│   └── timing.ts   # Toast durations, pagination, API constants
├── generated/
│   └── api/        # OpenAPI-generated client (run npm run generate-api)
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
Gate items with `featureFlag` and `requiredAction`/`requiredSubject`.

### 3. Routes
Add routes in `src/AppRouter.tsx`.
Use the `<FeatureRoute>` wrapper for feature-flagged routes.

### 4. Feature Flags
Register flags in `src/config/featureFlags.ts`.

### 5. Permissions (CASL)
- Add actions to `Actions` type in `src/config/casl/abilities.ts`
- Add subjects to `Subjects` type
- Add roles to `UserRole` type
- Map resource keys in `resourceToSubject`
- Add rules to `src/config/casl/policy.json`

### 6. API Integration
1. Set `VITE_API_SPEC_URL` in `.env`
2. Run `npm run generate-api`
3. Register clients in `src/services/api/apiClientFactory.ts`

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

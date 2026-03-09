# My App

Your tagline here

**Stack:** React 18 · TypeScript · Vite 5 · React Router v6 · shadcn/ui · Supabase Auth · Zod

---

## Dev Commands

| Command | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run typecheck` | Type check without emit |
| `npm run lint` | ESLint |
| `npm run test` | Run tests (Vitest) |
| `npm run test:watch` | Watch mode |
| `npm run test:coverage` | Coverage report |

---

## Environment Variables

Copy `.env.example` → `.env` and fill in your values.

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | ✅ | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | ✅ | Your Supabase anon key |
| `VITE_API_BASE_URL` | ✅ | Your backend API base URL |
| `VITE_USE_MOCK_API` | — | `true` to use mock API instead of real backend |
| `VITE_MOCK_API_URL` | — | Mock API base URL (used when `VITE_USE_MOCK_API=true`) |
| `VITE_BYPASS_AUTH` | — | `true` to skip Supabase auth in dev only |

---

## Optional Add-ons

Install on demand using Claude Code skills:

| Skill | What it adds |
|---|---|
| `/add-casl` | CASL role-based permissions (`@casl/ability` + `@casl/react`) |
| `/add-feature-flags` | Feature flag support via `flagged` |
| `/add-recharts` | Chart components via `recharts` |
| `/add-openapi` | OpenAPI client code generation (`openapi-generator-cli`) |
| `/deploy` | Build and deploy (or redeploy) to Cloudflare Pages |

# Unwita Frontend Template

Production-ready React + TypeScript starter. Ships with Supabase Auth, shadcn/ui,
Tailwind CSS, and Axios. Optional add-ons (CASL, feature flags, Recharts, OpenAPI)
install in one command.

**Stack:** React 18 · TypeScript · Vite 5 · React Router v6 · shadcn/ui · Supabase Auth · Zod

---

## Quick Start

**Automated (recommended):** Create a new folder, open [Claude Code](https://claude.com/claude-code), and tell Claude:

> "Clone this template and set up my project: https://github.com/unwita-insights/unwita-frontend-template.git"

Claude will clone the template, ask for your app name, Supabase credentials, and
API URL — then install deps, configure env, brand the app, and verify the build.
After the build passes, Claude asks if you want to deploy to Cloudflare Pages and
sets up auto-deploy on every push (via Cloudflare Dashboard or GitHub Actions).

See [`SETUP_GUIDE.md`](SETUP_GUIDE.md) for the full step-by-step flow, what's automated
vs what you provide, and troubleshooting.

**Manual setup** (if not using `/setup`):

1. Clone the template and install dependencies
2. Copy `.env.example` → `.env` and fill in your credentials
3. Edit `src/config/app.ts` — set your app name, tagline, company
4. Update `index.html` — set `<title>` and `<meta name="description">`
5. Add your nav items and routes
6. `npm run dev`

---

## 1. Clone & Install

```bash
git clone <repo-url> my-app
cd my-app
npm install
```

---

## 2. Environment Setup

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `VITE_SUPABASE_URL` | ✅ | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | ✅ | Your Supabase anon key |
| `VITE_API_BASE_URL` | ✅ | Your backend API base URL |
| `VITE_USE_MOCK_API` | — | `true` to use mock API instead of real backend |
| `VITE_MOCK_API_URL` | — | Mock API base URL (used when `VITE_USE_MOCK_API=true`) |
| `VITE_BYPASS_AUTH` | — | `true` to skip Supabase auth in dev only |

> Get your Supabase credentials from **Project Settings → API** in the Supabase dashboard.

---

## 3. Brand Your App

**Single source of truth** — edit one file, all pages update:

```ts
// src/config/app.ts
export const APP_CONFIG = {
  name:    'My App',          // ← your app name
  tagline: 'Do great things',
  company: 'Acme Inc.',
} as const;
```

Also update `index.html`:
```html
<title>My App</title>
<meta name="description" content="My app description" />
```

---

## 4. Navigation & Routes

**Add nav items** in `src/components/layout/Navbar.tsx`:

```ts
const NAV_ITEMS: NavItem[] = [
  { name: 'Dashboard', path: '/dashboard' },
  { name: 'Orders',    path: '/orders' },
  // Dropdown example:
  // { name: 'Reports', path: '/reports', dropdown: [
  //   { name: 'Monthly', path: '/reports/monthly' },
  // ]},
];
```

**Add routes** in `src/AppRouter.tsx` inside the `<Route path="/" element={<MainShell />}>` block:

```tsx
<Route path="/orders" element={<Orders />} />
```

---

## 5. API Integration

Register your API clients in `src/services/api/apiClientFactory.ts`.
Set `VITE_API_BASE_URL` in `.env` — it is automatically picked up by `apiConfig`.

For OpenAPI code generation, see [`_addons/openapi-gen/RECIPE.md`](_addons/openapi-gen/RECIPE.md)
or run `/add-openapi` in Claude Code.

---

## 6. Run & Verify

```bash
npm run dev          # Start dev server
npm run typecheck    # Type check
npm run build        # Production build
npm run test         # Run tests
```

---

## Setup & Deployment

| Claude Code | Manual | What it does |
|---|---|---|
| `/setup` | [`_addons/setup/RECIPE.md`](_addons/setup/RECIPE.md) | Full project setup — pull template, branding, env, deps, build, Cloudflare auto-deploy |
| `/deploy` | [`_addons/deploy/RECIPE.md`](_addons/deploy/RECIPE.md) | Manual one-off deploy (or redeploy) to Cloudflare Pages |

---

## Optional Add-ons

Not installed by default — add them only when you need them.

To install, run the skill in Claude Code **or** follow the linked manual recipe.

---

### CASL — Role-Based Permissions

**When to use:** Your app has multiple user types (admin, editor, viewer) who should
see different pages, buttons, or data.

**How it works with Supabase:** After login, Supabase embeds the user's role in the
JWT under `app_metadata.role`. CASL reads that role from the token (never from
`localStorage`) and builds a permission set on the client. Components and nav items
then check `can('read', 'Orders')` before rendering — no extra API calls needed.

```
Supabase JWT → app_metadata.role → CASL ability → gates UI components & nav items
```

> Use this when: different users should see/do different things in the same app.

| Claude Code | Manual |
|---|---|
| `/add-casl` | [`_addons/casl/RECIPE.md`](_addons/casl/RECIPE.md) |

---

### Feature Flags

**When to use:** You want to ship code to production but show a feature only to
specific environments or users — without separate deployments.

**How it works:** Flags are a plain `Record<string, boolean>` defined in
`src/config/featureFlags.ts`. Set a flag to `true` (always on), `false` (always off),
or `isDev` (dev only). Wrap routes and nav items with the flag name — they disappear
in environments where the flag is off.

```
featureFlags.ts → FlagsProvider → FeatureRoute / nav item filter
```

> Use this when: you're building a feature that isn't ready for all users yet, or
> you need to A/B between old and new UI without a code branch.

| Claude Code | Manual |
|---|---|
| `/add-feature-flags` | [`_addons/feature-flags/RECIPE.md`](_addons/feature-flags/RECIPE.md) |

---

### Recharts — Charts & Graphs

**When to use:** Your dashboard needs bar charts, line graphs, pie charts, or any
data visualisation.

**How it works:** Installs `recharts` and drops a ready-to-use `ChartExample`
component into `src/components/ui/`. Swap the sample data array and you have a
working chart. All Recharts primitives (`BarChart`, `LineChart`, `AreaChart`,
`PieChart`, etc.) are available once the package is installed.

> Use this when: you need to visualise metrics, trends, or distributions.

| Claude Code | Manual |
|---|---|
| `/add-recharts` | [`_addons/recharts/RECIPE.md`](_addons/recharts/RECIPE.md) |

---

### OpenAPI Code Generation

**When to use:** Your backend exposes an OpenAPI (Swagger) spec and you want
fully-typed API client classes generated automatically — no hand-written fetch wrappers.

**How it works:** Points `openapi-generator-cli` at your spec URL, generates
TypeScript + Axios classes into `src/generated/api/`, and you register them in
`apiClientFactory.ts`. Every time the backend spec changes, re-run the generator to
keep the client in sync.

```
VITE_API_SPEC_URL → openapi-generator → src/generated/api/ → apiClientFactory.ts
```

> Use this when: your team maintains an OpenAPI spec and you want to eliminate
> manual type definitions for every endpoint.

| Claude Code | Manual |
|---|---|
| `/add-openapi` | [`_addons/openapi-gen/RECIPE.md`](_addons/openapi-gen/RECIPE.md) |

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

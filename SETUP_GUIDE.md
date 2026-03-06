# Setup Guide — Unwita Frontend Template

Complete guide to setting up a new project from this template. Shows the full flow,
what is automated, and what you need to provide.

---

## Prerequisites

Before starting, make sure you have:

- **Node.js** (v18+) and **npm** installed
- **Git** installed
- **Claude Code** installed (for automated setup) — or follow the manual steps below
- **GitHub CLI** (`gh`) — optional, needed if you want automated GitHub repo creation
- **Cloudflare account** — optional, only if deploying to Cloudflare Pages

---


## How to Start

### If using Claude Code (recommended):

```bash
# 1. Create a new folder and open Claude Code
mkdir my-app && cd my-app
claude

# 2. Tell Claude:
#    "Clone this template and set up my project:
#     https://github.com/unwita-insights/unwita-frontend-template.git"
```

Claude will clone the template, remove the template's git history, reinitialize git,
and then run the `/setup` flow — all from that one message.

### If setting up manually (no AI):

Follow the steps in [`_addons/setup/RECIPE.md`](_addons/setup/RECIPE.md).

---

## The Full Setup Flow (what `/setup` does)

### Step 1 — Configure your project

---

### Step 2 — Configure your project

| What happens | Automated | You provide |
|---|---|---|
| Branding set in `src/config/app.ts` | Yes | App name, tagline, company name |
| `index.html` title and meta updated | Yes | — (uses app name + tagline) |
| `.env` created from `.env.example` | Yes | Supabase URL, anon key (optional), API base URL |
| Auth bypass enabled if no Supabase creds | Yes | — |
| Dependencies installed (`npm install`) | Yes | — |

**What you need ready:**

| Input | Required? | Where to find it |
|---|---|---|
| App name | Yes | Your choice |
| Tagline | Yes | Your choice |
| Company name | Yes | Your choice |
| Supabase project URL | No | Supabase Dashboard → Project Settings → API |
| Supabase anon key | No | Same page as above |
| API base URL | No | Your backend URL (default: `http://localhost:8000`) |

> If you skip Supabase credentials, auth runs in bypass mode (`VITE_BYPASS_AUTH=true`).
> This is fine for development — auth will not work until credentials are configured.

---

### Step 3 — Build verification

| What happens | Automated | You provide |
|---|---|---|
| TypeScript type check (`npm run typecheck`) | Yes | — |
| Production build (`npm run build`) | Yes | — |

Both must pass. If either fails, setup stops and shows the error.

---

### Step 4 — Deploy to Cloudflare Pages (optional)

After the build passes, you'll be asked if you want to deploy.

**If yes — GitHub repo is required.** Two options:

| What happens | Automated | You provide |
|---|---|---|
| Check for existing GitHub remote | Yes | — |
| Create new GitHub repo (if needed) | Yes (via `gh repo create`) | Confirm repo name |
| Or connect existing repo | Yes (via `git remote add`) | Your repo URL |

Then choose a deployment method:

#### Option A — Cloudflare Dashboard (Git Integration)

Best for: simplicity, free PR preview deployments

| What happens | Automated | You do manually |
|---|---|---|
| Install wrangler | Yes | — |
| Authenticate with Cloudflare | — | Run `npx wrangler login` (browser OAuth) |
| Create Cloudflare Pages project | Yes | — |
| Initial deploy | Yes | — |
| Connect GitHub for auto-deploy | — | One-time setup in Cloudflare dashboard (~2 min) |

**Dashboard steps after setup:**
1. Go to https://dash.cloudflare.com → Pages → your project → Settings → Builds & deployments
2. Connect your GitHub repository
3. Set production branch: `main`
4. Set build command: `npm run build`
5. Set output directory: `dist`
6. Save — every push to `main` auto-deploys

#### Option B — GitHub Actions (CI/CD Pipeline)

Best for: full CI control, can add test/lint steps before deploy

| What happens | Automated | You do manually |
|---|---|---|
| Install wrangler | Yes | — |
| Authenticate with Cloudflare | — | Run `npx wrangler login` (browser OAuth) |
| Create Cloudflare Pages project | Yes | — |
| Initial deploy | Yes | — |
| Create Cloudflare API token | — | Create in Cloudflare dashboard (~1 min) |
| Add GitHub secrets | Yes (via `gh secret set`) | Paste the API token |
| Create workflow file | Yes (`.github/workflows/deploy.yml`) | — |

**API token steps:**
1. Go to https://dash.cloudflare.com/profile/api-tokens
2. Click "Create Token" → "Custom token"
3. Token name: `<your-project>-deploy`
4. Permissions: Account → Cloudflare Pages → Edit
5. Create and copy the token
6. Paste it when asked

---

### Step 5 — Cleanup and commit

| What happens | Automated | You provide |
|---|---|---|
| `README.md` replaced with project-specific version | Yes | — |
| `CLAUDE.md` updated (setup sections removed) | Yes | — |
| Initial commit created | Yes | — |
| Push to GitHub (if remote exists) | Yes | — |

---

## Summary: What's manual vs automated

### Things you must do yourself (cannot be automated)

1. **Provide project info** — app name, tagline, company, Supabase creds
2. **Run `npx wrangler login`** — browser-based OAuth (only if deploying)
3. **Run `gh auth login`** — if GitHub CLI not authenticated (only if creating repo)
4. **Create Cloudflare API token** — dashboard only (only for Option B)
5. **Connect GitHub in Cloudflare dashboard** — one-time (only for Option A)

### Everything else is automated

- Template pulling and git setup
- Dependency installation
- Environment file creation
- Branding configuration
- Build verification
- GitHub repo creation
- Cloudflare project creation and initial deploy
- GitHub secrets setup
- GitHub Actions workflow creation
- README and CLAUDE.md cleanup
- Initial commit and push

---

## After Setup

```bash
npm run dev              # Start developing
```

### Available add-ons (install anytime)

| Command | What it adds |
|---|---|
| `/add-casl` | Role-based permissions (CASL) |
| `/add-feature-flags` | Feature flags (flagged) |
| `/add-recharts` | Charts and graphs (Recharts) |
| `/add-openapi` | API client code generation (OpenAPI) |
| `/deploy` | Manual redeploy to Cloudflare Pages |

Manual install instructions for each add-on are in `_addons/<name>/RECIPE.md`.

---

## Troubleshooting

| Problem | Solution |
|---|---|
| `npm run typecheck` fails | Check for TypeScript errors in the output. Fix before proceeding. |
| `npx wrangler login` doesn't open browser | Run it in a regular terminal (not inside an AI assistant). |
| `gh repo create` fails | Run `gh auth login` first. |
| Cloudflare deploy fails with "project not found" | The project will be created automatically. If it still fails, create it manually: `npx wrangler pages project create <name> --production-branch main` |
| Auth not working | Check that `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set in `.env`. If skipped during setup, `VITE_BYPASS_AUTH=true` is set — auth is disabled. |

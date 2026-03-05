# Project Setup

Full setup instructions for this template. Works with any AI assistant or manually.

For Claude Code users: run `/setup` instead — it automates all of this.

---

## 1. Pull the template (if starting from an empty repo)

Skip this step if you already have the template files.

```bash
git clone https://github.com/unwita-insights/unwita-frontend-template.git _template_tmp
shopt -s dotglob
mv _template_tmp/* _template_tmp/.* . 2>/dev/null
rmdir _template_tmp
rm -rf .git
git init
```

## 2. Install dependencies

```bash
npm install
```

## 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE_URL` | Yes | Your backend API base URL (default: `http://localhost:8000`) |
| `VITE_SUPABASE_URL` | No | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | No | Your Supabase anon key |
| `VITE_BYPASS_AUTH` | — | Set to `true` if Supabase creds are not provided (dev only) |
| `VITE_USE_MOCK_API` | — | Set to `true` to use mock API |
| `VITE_MOCK_API_URL` | — | Mock API base URL |

If you don't have Supabase credentials, set `VITE_BYPASS_AUTH=true`. Auth will not
work until Supabase credentials are configured.

## 4. Update branding

Edit `src/config/app.ts`:

```ts
export const APP_CONFIG = {
  name:    'Your App Name',
  tagline: 'Your tagline',
  company: 'Your Company',
} as const;
```

Edit `index.html`:

```html
<title>Your App Name</title>
<meta name="description" content="Your tagline" />
```

## 5. Verify the build

```bash
npm run typecheck
npm run build
```

Both must pass with zero errors before proceeding.

## 6. Push to GitHub

If you don't have a GitHub repo yet, create one:

```bash
gh repo create my-app --private --source=. --remote=origin
```

Or connect to an existing repo:

```bash
git remote add origin https://github.com/your-org/your-repo.git
```

Then commit and push:

```bash
git add -A
git commit -m "chore: initial project setup from unwita-frontend-template"
git push -u origin main
```

## 7. Deploy to Cloudflare Pages (optional)

Two options for auto-deploy on every push:

### Option A — Cloudflare Dashboard (Git Integration)

First, do an initial deploy:

```bash
npm install --save-dev wrangler
npx wrangler login
npx wrangler pages project create my-app --production-branch main
npx wrangler pages deploy dist --project-name my-app
```

Then enable auto-deploy:

1. Go to https://dash.cloudflare.com → Pages → your project → Settings → Builds & deployments
2. Connect your GitHub repository
3. Set production branch to: `main`
4. Set build command to: `npm run build`
5. Set output directory to: `dist`
6. Save — every push to `main` will auto-deploy

### Option B — GitHub Actions (CI/CD Pipeline)

1. Install wrangler and get your account ID:

   ```bash
   npm install --save-dev wrangler
   npx wrangler login
   npx wrangler whoami
   ```

2. Create the Cloudflare Pages project and do initial deploy:

   ```bash
   npx wrangler pages project create my-app --production-branch main
   npx wrangler pages deploy dist --project-name my-app
   ```

3. Create a Cloudflare API token:

   - Go to https://dash.cloudflare.com/profile/api-tokens
   - Click "Create Token" → "Custom token"
   - Token name: `my-app-deploy`
   - Permissions: Account → Cloudflare Pages → Edit
   - Create and copy the token

4. Add secrets to your GitHub repo:

   ```bash
   gh secret set CLOUDFLARE_API_TOKEN --body "your-token"
   gh secret set CLOUDFLARE_ACCOUNT_ID --body "your-account-id"
   ```

   Or manually: GitHub repo → Settings → Secrets and variables → Actions → New secret

5. Create `.github/workflows/deploy.yml`:

   ```yaml
   name: Deploy to Cloudflare Pages

   on:
     push:
       branches: [main]

   jobs:
     deploy:
       runs-on: ubuntu-latest
       permissions:
         contents: read
         deployments: write
       steps:
         - uses: actions/checkout@v4

         - uses: actions/setup-node@v4
           with:
             node-version: 20
             cache: npm

         - run: npm ci
         - run: npm run typecheck
         - run: npm run build

         - uses: cloudflare/wrangler-action@v3
           with:
             apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
             accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
             command: pages deploy dist --project-name my-app
   ```

6. Commit and push — GitHub Actions will auto-deploy on every push to `main`.

---

## Summary

After setup, run `npm run dev` to start developing. See the README for optional
add-ons (CASL, feature flags, Recharts, OpenAPI code generation).

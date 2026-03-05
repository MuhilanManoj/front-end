---
description: Set up a new project from this template — configure branding, env vars, install deps, and optionally deploy to Cloudflare Pages
disable-model-invocation: false
---

Set up a new project from this frontend template. Follow these steps exactly:

1. **Gather user inputs**

   Ask the user for all of these values in a single prompt. Show the defaults so they
   can press Enter to accept them:

   | Input | Default | Required |
   |---|---|---|
   | App name | `My App` | Yes |
   | App tagline | `Your tagline here` | Yes |
   | Company name | `Your Company` | Yes |
   | Supabase project URL | _(skip if blank)_ | No |
   | Supabase anon key | _(skip if blank)_ | No |
   | API base URL | `http://localhost:8000` | No |
   | Deploy to Cloudflare Pages? | No | No |
   | Cloudflare project name | kebab-case of app name | Only if deploying |

   Notes:
   - Supabase creds are optional. If omitted, auth runs in bypass mode
     (`VITE_BYPASS_AUTH=true`). Tell the user: "Auth will not work until Supabase
     credentials are configured."
   - Do NOT ask for `VITE_USE_MOCK_API`, `VITE_MOCK_API_URL`, or `VITE_BYPASS_AUTH` —
     these are dev toggles the user can change later.

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Create `.env` from `.env.example`**

   - Read the contents of `.env.example`.
   - Substitute the user's values:
     - `VITE_SUPABASE_URL` → user's Supabase URL, or keep placeholder if not provided
     - `VITE_SUPABASE_ANON_KEY` → user's anon key, or keep placeholder if not provided
     - `VITE_API_BASE_URL` → user's API URL
   - If the user did NOT provide Supabase credentials, set `VITE_BYPASS_AUTH=true`.
   - Write the result to `.env` (this file is in `.gitignore`, it will not be committed).
   - Do NOT use shell `cp` or `sed` — use the Read and Write tools directly.

4. **Update branding in `src/config/app.ts`**

   Edit the `APP_CONFIG` object to use the user's app name, tagline, and company:

   ```ts
   export const APP_CONFIG = {
     name:    '<user app name>',
     tagline: '<user tagline>',
     company: '<user company>',
   } as const;
   ```

5. **Update HTML metadata in `index.html`**

   Two edits:
   - Line 40: Replace `<title>My App</title>` with `<title><user app name></title>`
   - Line 41: Replace `<meta name="description" content="Your app description here" />`
     with `<meta name="description" content="<user tagline>" />`

6. **Verify the build**

   ```bash
   npm run typecheck
   npm run build
   ```

   Both commands must pass with zero errors. If either fails, show the error to the
   user and stop. Do NOT proceed to deployment with a broken build.

7. **Deploy to Cloudflare Pages** _(only if the user opted in at Step 1)_

   a. **Install wrangler** if not already present:
      ```bash
      npm install --save-dev wrangler
      ```

   b. **Check authentication:**
      ```bash
      npx wrangler whoami
      ```
      If not authenticated, tell the user to run `npx wrangler login` in their
      terminal (this opens a browser OAuth flow — Claude cannot do this automatically).
      Wait for the user to confirm they are logged in, then re-check with `npx wrangler whoami`.

   c. **Create the Cloudflare Pages project:**
      ```bash
      npx wrangler pages project create <project-name> --production-branch main
      ```
      If this errors because the project already exists, that is fine — proceed to deploy.

   d. **Deploy:**
      ```bash
      npx wrangler pages deploy dist --project-name <project-name>
      ```

   e. Capture the deployment URL from the wrangler output.

8. **Print summary**

   Display a formatted summary:

   ```
   Setup complete!

     App name:     <name>
     Tagline:      <tagline>
     Company:      <company>
     Supabase:     <url> (configured) — or "Not configured (bypass mode)"
     API URL:      <url>
     Build:        Passed
     Deployed:     <live URL> — or "Not deployed"

   Next steps:
     npm run dev          Start the dev server
     /add-casl            Add role-based permissions
     /add-feature-flags   Add feature flags
     /add-recharts        Add charts
     /add-openapi         Generate API client from OpenAPI spec
     /deploy              Re-deploy to Cloudflare Pages
   ```

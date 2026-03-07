---
description: "Configure this template project — branding, env vars, install deps, and optionally deploy to Cloudflare Pages. MUST be invoked for any setup/configure/clone+setup/bootstrap request."
disable-model-invocation: false
user-invocable: true
---

Configure this template project.

**Step 0 — Ensure the template is cloned**

Check if `package.json` exists in the current directory.

- **If it exists** → the template is already cloned. Proceed to Step 1.
- **If it does NOT exist** → clone the template first:
  ```bash
  git clone https://github.com/unwita-insights/unwita-frontend-template.git .
  ```
  Then proceed to Step 1.

Follow these steps exactly:

1. **Gather user inputs**

   Use the `AskUserQuestion` tool for ALL inputs. Never use plain text prompts.
   Collect in two rounds (max 4 questions per AskUserQuestion call).

   **Round 1 — Use AskUserQuestion with these 4 questions:**

   Question 1 — header: "App name", question: "What should your app be called?"
   - Option 1: label: "My App", description: "Keep the default name. You can change it later in src/config/app.ts."
   - Option 2: label: "My Dashboard", description: "Common name for dashboard-style apps."
   (User can also pick "Other" to type a custom name)

   Question 2 — header: "Tagline", question: "What is your app's tagline?"
   - Option 1: label: "Your tagline here", description: "Placeholder — change it later."
   - Option 2: label: "A modern web application", description: "Generic professional tagline."
   (User can also pick "Other" to type a custom tagline)

   Question 3 — header: "Company", question: "What is your company name?"
   - Option 1: label: "Your Company", description: "Placeholder — shown in the footer."
   - Option 2: label: "Leave blank", description: "No company name in the footer."
   (User can also pick "Other" to type a custom company name)

   Question 4 — header: "Supabase", question: "Do you have Supabase credentials ready?"
   - Option 1: label: "No, skip for now", description: "Auth runs in bypass mode (VITE_BYPASS_AUTH=true). You can add credentials later."
   - Option 2: label: "Yes, I have them", description: "You'll provide your Supabase project URL and anon key next."

   **Round 2 — Use AskUserQuestion with 1 question:**

   Question 1 — header: "API URL", question: "Which API base URL should be used?"
   - Option 1: label: "http://localhost:8000 (Recommended)", description: "Default local backend URL. Change later in .env if needed."
   - Option 2: label: "Custom URL", description: "You'll type your own backend API URL."

   **After Round 2:**
   - If user chose "Yes" for Supabase → use AskUserQuestion or plain text to collect
     Supabase project URL and anon key.
   - If user chose "Custom URL" for API → ask for the URL.

   Notes:
   - Do NOT ask about Cloudflare deployment here. That comes after the build (Step 7).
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
   - Replace `<title>My App</title>` with `<title><user app name></title>`
   - Replace `<meta name="description" content="Your app description here" />`
     with `<meta name="description" content="<user tagline>" />`

6. **Verify the build**

   ```bash
   npm run typecheck
   ```

   For the production build, `VITE_BYPASS_AUTH` must NOT be `true` — the app throws
   a security error if bypass is enabled in production. Run the build with it disabled:

   ```bash
   VITE_BYPASS_AUTH=false npm run build
   ```

   Both commands must pass with zero errors. If either fails, show the error to the
   user and stop. Do NOT proceed to the next steps.

   Note: This only affects the build output. The local `.env` still has
   `VITE_BYPASS_AUTH=true` for `npm run dev` if the user skipped Supabase.

7. **Deploy to Cloudflare Pages**

   After the build passes, use the `AskUserQuestion` tool:

   Question — header: "Deploy", question: "Build passed! Would you like to deploy to Cloudflare Pages?"
   - Option 1: label: "Yes, deploy now", description: "Deploy to Cloudflare Pages and get a live URL."
   - Option 2: label: "No, skip deployment", description: "You can deploy later anytime using /deploy."

   - If **Yes** → proceed with all sub-steps below.
   - If **No** → skip to Step 8.

   **a. Ask for the Cloudflare project name** via plain text (suggest kebab-case of the
   app name as default).

   **b. Ensure the user's own GitHub repo exists:**

   ```bash
   git remote get-url origin 2>/dev/null
   ```

   - **If the remote is the template repo** (`unwita-insights/unwita-frontend-template`)
     → remove it first: `git remote remove origin`. Then treat as "no remote" below.
   - **If a remote already exists** (and it's NOT the template repo) → proceed.
   - **If no remote** → use `AskUserQuestion`:

     Question — header: "GitHub", question: "A GitHub repo is needed. How would you like to set one up?"
     - Option 1: label: "Create a new repo for me", description: "Uses the GitHub CLI (gh) to create a private repo right now."
     - Option 2: label: "I have a repo URL", description: "You'll paste your existing GitHub repo URL."

     **If "Create a new repo":**
     ```bash
     gh auth status
     ```
     If not authenticated, tell the user to run `gh auth login` first.
     Then create the repo (use the Cloudflare project name, private by default):
     ```bash
     gh repo create <project-name> --private --source=. --remote=origin
     ```

     **If "I have a repo URL":**
     Ask for the URL (plain text), then:
     ```bash
     git remote add origin <user-provided-url>
     ```

   **c. Create `wrangler.toml`** in the project root. This configures the output
   directory and environment variables. Cloudflare reads it when connected via Git.

   Write the file with the user's values. Only include env vars the user actually provided
   (skip placeholders). Do NOT include `VITE_BYPASS_AUTH=true` — the app throws a
   security error if bypass auth is enabled in production.

   **IMPORTANT:** Do NOT add a `[build]` section — Cloudflare Pages does not support it
   in `wrangler.toml` and will reject the config. The build command is set in the dashboard.

   ```toml
   name = "<project-name>"
   pages_build_output_dir = "./dist"
   compatibility_date = "2025-01-01"

   [vars]
   VITE_API_BASE_URL = "<user's API URL>"
   ```

   If the user provided Supabase credentials, add them under `[vars]`:
   ```toml
   VITE_SUPABASE_URL = "<user's Supabase URL>"
   VITE_SUPABASE_ANON_KEY = "<user's anon key>"
   ```

   **IMPORTANT:** Do NOT run `wrangler pages deploy` here. A project created via
   `wrangler pages deploy` (Direct Upload) **cannot** be connected to Git later.
   The project must be created via Git integration in the Cloudflare dashboard.

   **d. Guide the user to create the Cloudflare Pages project via Git integration.**
   Claude CANNOT do this step — it requires browser OAuth. Print the instructions,
   then ask the user to confirm once done.

   **But first** — do Step 8 (clean up template artifacts) BEFORE committing,
   so the commit includes the cleaned-up README and CLAUDE.md. Then come back here
   to commit, push, and guide the user through Cloudflare.

   After Step 8 is done, commit and push:
   ```bash
   git add -A
   git commit -m "chore: initial project setup from unwita-frontend-template"
   git push -u origin main
   ```

   Then print these instructions:
   ```
   Now connect your GitHub repo to Cloudflare Pages (one-time, ~2 minutes):

   1. Go to https://dash.cloudflare.com
   2. Click "+ Add" (top right) → select "Pages"
   3. Click "Connect to Git"
   4. Select your GitHub account (click "Install & Authorize" if first time)
   5. Select your repo: <user's-github-username>/<project-name>
   6. Project name: <project-name>
   7. Production branch: main
   8. Build command: npm run build
   9. Build output directory: dist
   10. Click "Save and Deploy" — your first deploy will start automatically

   Let me know once it's deployed!
   ```

   Then use `AskUserQuestion`:

   Question — header: "Deployed?", question: "Have you connected your repo and deployed in the Cloudflare dashboard?"
   - Option 1: label: "Yes, it's deployed", description: "Auto-deploy is set up. Every push to main will deploy automatically."

   Wait for the user to confirm, then push env vars from `.env` as encrypted secrets
   to Cloudflare Pages so sensitive values are never exposed in `wrangler.toml`:

   ```bash
   node -e "
     const fs = require('fs');
     const skip = new Set(['VITE_BYPASS_AUTH']);
     const env = fs.readFileSync('.env', 'utf8');
     const obj = {};
     env.split('\n').forEach(line => {
       const t = line.trim();
       if (!t || t.startsWith('#')) return;
       const eq = t.indexOf('=');
       if (eq === -1) return;
       const k = t.slice(0, eq).trim();
       const v = t.slice(eq + 1).trim();
       if (skip.has(k) || !v || v.includes('your-')) return;
       obj[k] = v;
     });
     process.stdout.write(JSON.stringify(obj));
   " | npx wrangler pages secret bulk --project-name <project-name>
   ```

   - If wrangler reports an error (e.g. not authenticated), show it to the user
     but continue — secrets can be set later by running `/deploy`.

   Then proceed to Step 9 (skip commit — already done).
   Go directly to Step 10 (print summary).

8. **Clean up template artifacts**

    **Note:** If the user chose to deploy (Step 7), you were told to do Step 8 BEFORE
    committing. That is correct — clean up first, then the commit in Step 7 includes
    these changes.

    Update template-specific files to be project-specific.

    a. **Replace `README.md`** with a project-specific README.
       The new README should include:
       - Project name as the title (e.g. `# My App`) — NOT "Unwita Frontend Template"
       - Brief description using the user's tagline
       - Dev commands table (`npm run dev`, `build`, `typecheck`, `lint`, `test`)
       - Environment variables table (from `.env.example`)
       - Available add-ons section (keep — user may install them later):
         `/add-casl`, `/add-feature-flags`, `/add-recharts`, `/add-openapi`
       - `/deploy` for manual Cloudflare deploys
       - Do NOT include: template Quick Start, `/setup` instructions, clone steps,
         branding how-to, or any "how to use this template" content.
         That content lives in `SETUP_GUIDE.md` in the template repo.

    b. **Update `CLAUDE.md`**:
       - Change the title from "CLAUDE.md — unwita-frontend-template" to
         "CLAUDE.md — <user app name>"
       - Update "Project Overview" paragraph to describe the user's project, not the template
       - Remove the entire "Project Setup Automation" section (from "## Project Setup
         Automation" through "run `/deploy`.") — setup is done
       - Remove the `/setup` row from the "Optional Add-ons" table (keep `/deploy` and all `/add-*`)
       - Keep everything else unchanged: Architecture, Project Structure,
         Key Customization Points, Code Standards, important-instruction-reminders

9. **Initial commit and push**

    **Skip this step if you already committed and pushed in Step 7** (deploy flow).

    Otherwise, stage all files and create the initial commit:
    ```bash
    git add -A
    git commit -m "chore: initial project setup from unwita-frontend-template"
    ```

    Check if a remote exists (`git remote get-url origin 2>/dev/null`).
    - If the remote is the template repo (`unwita-insights/unwita-frontend-template`)
      → remove it: `git remote remove origin`. Do NOT push to the template repo.
    - If a valid remote exists → push:
      ```bash
      git push -u origin main
      ```
    - If no remote → skip push. The user can add one later.

10. **Print summary**

    Display a formatted summary:

    ```
    Setup complete!

      App name:     <name>
      Tagline:      <tagline>
      Company:      <company>
      Supabase:     <url> (configured) — or "Not configured (bypass mode)"
      API URL:      <url>
      Build:        Passed
      Deployed:     <project-name>.pages.dev — or "Not deployed"
      Auto-deploy:  Connected via Cloudflare Git integration — or "Not configured"

    Next steps:
      npm run dev          Start the dev server
      /add-casl            Add role-based permissions
      /add-feature-flags   Add feature flags
      /add-recharts        Add charts
      /add-openapi         Generate API client from OpenAPI spec
      /deploy              Manual deploy to Cloudflare Pages
    ```

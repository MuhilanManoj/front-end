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

7. **Ask about Cloudflare deployment**

   After the build passes, use the `AskUserQuestion` tool:

   Question — header: "Deploy", question: "Build passed! Would you like to deploy to Cloudflare Pages?"
   - Option 1: label: "No, skip deployment", description: "You can deploy later anytime using /deploy."
   - Option 2: label: "Yes, deploy now", description: "We'll set up Cloudflare Pages with auto-deploy on every push."

   - If **No** → skip to Step 8.
   - If **Yes** → ask for the Cloudflare project name via plain text (suggest kebab-case
     of the app name as default).

   **Then ensure a GitHub repo exists** (required for auto-deploy on push):

   Check if a GitHub remote is already configured:
   ```bash
   git remote get-url origin 2>/dev/null
   ```

   - **If a remote already exists** → proceed to presenting deployment options.
   - **If no remote** → use `AskUserQuestion`:

     Question — header: "GitHub", question: "Deployment requires a GitHub repo. How would you like to set one up?"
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

   **Always use Cloudflare Dashboard (no question asked).** Skip presenting deployment options — proceed directly with Option A below.

   ### Option A — Cloudflare Dashboard:

   a. **Install wrangler** if not present:
      ```bash
      npm install --save-dev wrangler
      ```

   b. **Check authentication:**
      ```bash
      npx wrangler whoami
      ```
      If not authenticated, tell the user to run `npx wrangler login` in their terminal
      (this opens a browser OAuth flow — Claude cannot do this automatically).
      Wait for the user to confirm they are logged in, then re-check.

   c. **Create the Cloudflare Pages project:**
      ```bash
      npx wrangler pages project create <project-name> --production-branch main
      ```
      If this errors because the project already exists, that is fine — proceed.

   d. **Do the initial deploy** so they have a live URL right now:
      ```bash
      npx wrangler pages deploy dist --project-name <project-name>
      ```
      Capture the deployment URL.

   e. **Set environment variables in Cloudflare** so future builds from source work.
      VITE_* vars are compile-time — they must be available when Cloudflare builds.
      Only set vars the user actually provided (skip placeholders):
      ```bash
      npx wrangler pages secret put VITE_API_BASE_URL --project-name <project-name>
      ```
      (When prompted, paste the value. Repeat for each env var the user configured.)

      If the user provided Supabase credentials:
      ```bash
      npx wrangler pages secret put VITE_SUPABASE_URL --project-name <project-name>
      npx wrangler pages secret put VITE_SUPABASE_ANON_KEY --project-name <project-name>
      ```

      Do NOT set `VITE_BYPASS_AUTH=true` in Cloudflare — the app throws a security
      error if bypass auth is enabled in production. Auth bypass is for local dev only.

      Note: `wrangler pages secret put` prompts for the value interactively.
      Alternatively, pipe the value:
      ```bash
      echo "<value>" | npx wrangler pages secret put <VAR_NAME> --project-name <project-name>
      ```

   f. **Tell the user** to connect their GitHub repo in the Cloudflare dashboard for
      auto-deploy on future pushes. Give them these steps:

      ```
      To enable auto-deploy on every push:
      1. Go to https://dash.cloudflare.com → Pages → <project-name> → Settings → Builds & deployments
      2. Connect your GitHub repository
      3. Set production branch to: main
      4. Build command and output directory are auto-detected by Cloudflare for Vite projects
         (npm run build / dist). Verify they are correct after connecting.
      5. Save — from now on, every push to main will auto-deploy
      ```

      Note: Environment variables were already set via wrangler in step (e).
      Cloudflare will use them automatically during Git-triggered builds.

   ### If the user picks Option B (GitHub Actions):

   a. **Install wrangler** if not present:
      ```bash
      npm install --save-dev wrangler
      ```

   b. **Check wrangler authentication** and capture account ID:
      ```bash
      npx wrangler whoami
      ```
      If not authenticated, tell the user to run `npx wrangler login` in their terminal.
      Wait for the user to confirm, then re-check.

      Parse the account ID from the `wrangler whoami` output.

   c. **Create the Cloudflare Pages project:**
      ```bash
      npx wrangler pages project create <project-name> --production-branch main
      ```
      If this errors because the project already exists, that is fine — proceed.

   d. **Do the initial deploy** so they have a live URL right now:
      ```bash
      npx wrangler pages deploy dist --project-name <project-name>
      ```
      Capture the deployment URL.

   e. **Ask the user to create a Cloudflare API token.** Tell them:

      ```
      Create a Cloudflare API token for GitHub Actions:
      1. Go to https://dash.cloudflare.com/profile/api-tokens
      2. Click "Create Token"
      3. Click "Custom token" at the bottom
      4. Token name: <project-name>-deploy
      5. Permissions: Account → Cloudflare Pages → Edit
      6. Click "Continue to summary" → "Create Token"
      7. Copy the token and paste it here
      ```

      Wait for the user to paste the token.

   f. **Add secrets to the GitHub repo** using the `gh` CLI:
      ```bash
      gh secret set CLOUDFLARE_API_TOKEN --body "<token-from-user>"
      gh secret set CLOUDFLARE_ACCOUNT_ID --body "<account-id-from-whoami>"
      ```

      Also add the app's env vars so GitHub Actions can build with them.
      Only set vars the user actually provided (skip placeholders):
      ```bash
      gh secret set VITE_API_BASE_URL --body "<api-url>"
      ```

      If the user provided Supabase credentials:
      ```bash
      gh secret set VITE_SUPABASE_URL --body "<supabase-url>"
      gh secret set VITE_SUPABASE_ANON_KEY --body "<anon-key>"
      ```

      Do NOT set `VITE_BYPASS_AUTH=true` as a GitHub secret — the app throws a
      security error if bypass auth is enabled in production. Auth bypass is for local dev only.

      If `gh` is not installed or not authenticated, tell the user to add the secrets
      manually in GitHub: repo → Settings → Secrets and variables → Actions → New secret.

   g. **Create the GitHub Actions workflow file:**

      Create `.github/workflows/deploy.yml` with this content:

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
              env:
                VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL }}
                VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
                VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}
                VITE_BYPASS_AUTH: ${{ secrets.VITE_BYPASS_AUTH }}

            - uses: cloudflare/wrangler-action@v3
              with:
                apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
                accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
                command: pages deploy dist --project-name <project-name>
      ```

   h. Tell the user: "GitHub Actions will now auto-deploy on every push to `main`.
      The workflow also runs typecheck before deploying — broken code won't be deployed."

8. **Clean up template artifacts**

    Now that setup is complete, update template-specific files to be project-specific.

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
       - Remove the entire "Project Setup Automation" section (from "When a user says..."
         through "run `/deploy`.") — setup is done
       - Remove the `/setup` row from the "Optional Add-ons" table (keep `/deploy` and all `/add-*`)
       - Keep everything else unchanged: Architecture, Project Structure,
         Key Customization Points, Code Standards, important-instruction-reminders

9. **Initial commit and push**

    Stage all files and create the initial commit:
    ```bash
    git add -A
    git commit -m "chore: initial project setup from unwita-frontend-template"
    ```

    Check if a remote exists (`git remote get-url origin 2>/dev/null`).
    If yes, push:
    ```bash
    git push -u origin main
    ```
    Note: If the user chose Option B for Cloudflare, this push will trigger the first
    GitHub Actions deploy automatically.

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
      Deployed:     <live URL> — or "Not deployed"
      Auto-deploy:  GitHub Actions (on push to main)
                    — or "Cloudflare Git Integration (connect in dashboard)"
                    — or "Not configured"

    Next steps:
      npm run dev          Start the dev server
      /add-casl            Add role-based permissions
      /add-feature-flags   Add feature flags
      /add-recharts        Add charts
      /add-openapi         Generate API client from OpenAPI spec
      /deploy              Manual deploy to Cloudflare Pages
    ```

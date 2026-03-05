---
description: Set up a new project from this template — pull template files, configure branding, env vars, install deps, and optionally deploy to Cloudflare Pages
disable-model-invocation: false
---

Set up a new project from this frontend template. Follow these steps exactly:

1. **Detect whether the template is already present**

   Check if `package.json` exists in the current working directory.

   - **If `package.json` exists** → the template is already here. Skip to Step 3.
   - **If `package.json` does NOT exist** → the directory is empty (or has only `.git`).
     Proceed to Step 2 to pull the template.

2. **Pull the template into the current repo**

   a. Ask the user for the template repository URL. Suggest the default:
      `https://github.com/unwita-insights/unwita-frontend-template.git`

   b. Clone the template into a temporary directory and move files into the project:
      ```bash
      git clone <template-repo-url> _template_tmp
      ```

   c. Move all template files (including hidden files, excluding `.git`) into the
      current directory:
      ```bash
      shopt -s dotglob
      mv _template_tmp/* _template_tmp/.* . 2>/dev/null
      rmdir _template_tmp
      ```
      Note: The `2>/dev/null` suppresses harmless "cannot move '.' or '..'" errors.

   d. Remove the template's `.git` directory so the project starts with a clean history:
      ```bash
      rm -rf .git/_template_tmp_git 2>/dev/null
      ```
      Wait — the clone's `.git` was inside `_template_tmp/`, which was moved. So remove
      the template's git history that was moved in:
      ```bash
      rm -rf .git
      ```

   e. Re-initialize git:
      ```bash
      git init
      ```
      Do NOT ask for a GitHub remote URL here — that will be handled later in Step 9
      if Cloudflare deployment is requested.

   f. Confirm: "Template files pulled successfully. Setting up your project now..."

3. **Gather user inputs**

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
   Notes:
   - Do NOT ask about Cloudflare deployment here. That comes after the build passes.
   - Supabase creds are optional. If omitted, auth runs in bypass mode
     (`VITE_BYPASS_AUTH=true`). Tell the user: "Auth will not work until Supabase
     credentials are configured."
   - Do NOT ask for `VITE_USE_MOCK_API`, `VITE_MOCK_API_URL`, or `VITE_BYPASS_AUTH` —
     these are dev toggles the user can change later.

4. **Install dependencies**

   ```bash
   npm install
   ```

5. **Create `.env` from `.env.example`**

   - Read the contents of `.env.example`.
   - Substitute the user's values:
     - `VITE_SUPABASE_URL` → user's Supabase URL, or keep placeholder if not provided
     - `VITE_SUPABASE_ANON_KEY` → user's anon key, or keep placeholder if not provided
     - `VITE_API_BASE_URL` → user's API URL
   - If the user did NOT provide Supabase credentials, set `VITE_BYPASS_AUTH=true`.
   - Write the result to `.env` (this file is in `.gitignore`, it will not be committed).
   - Do NOT use shell `cp` or `sed` — use the Read and Write tools directly.

6. **Update branding in `src/config/app.ts`**

   Edit the `APP_CONFIG` object to use the user's app name, tagline, and company:

   ```ts
   export const APP_CONFIG = {
     name:    '<user app name>',
     tagline: '<user tagline>',
     company: '<user company>',
   } as const;
   ```

7. **Update HTML metadata in `index.html`**

   Two edits:
   - Replace `<title>My App</title>` with `<title><user app name></title>`
   - Replace `<meta name="description" content="Your app description here" />`
     with `<meta name="description" content="<user tagline>" />`

8. **Verify the build**

   ```bash
   npm run typecheck
   npm run build
   ```

   Both commands must pass with zero errors. If either fails, show the error to the
   user and stop. Do NOT proceed to the next steps.

9. **Ask about Cloudflare deployment**

   After the build passes, ask the user:

   > "Build passed! Would you like to deploy this to Cloudflare Pages?"

   - If **No** → skip to Step 10.
   - If **Yes** → ask for the Cloudflare project name (suggest kebab-case of the app
     name as default).

   **Then ensure a GitHub repo exists** (required for auto-deploy on push):

   Check if a GitHub remote is already configured:
   ```bash
   git remote get-url origin 2>/dev/null
   ```

   - **If a remote already exists** → proceed to presenting deployment options.
   - **If no remote** → ask the user:

     > "Deployment requires a GitHub repo. Would you like me to create one, or do you have a repo URL?"
     >
     > 1. **Create a new repo for me** — I'll use the GitHub CLI to create it right now
     > 2. **I have an existing repo URL** — paste your repo URL

     **If option 1 (create new repo):**
     ```bash
     gh auth status
     ```
     If not authenticated, tell the user to run `gh auth login` first.
     Then create the repo (use the Cloudflare project name, private by default):
     ```bash
     gh repo create <project-name> --private --source=. --remote=origin
     ```

     **If option 2 (existing repo URL):**
     ```bash
     git remote add origin <user-provided-url>
     ```

   **Present both deployment options** to the user. Explain clearly and let them choose:

   ---

   > **How would you like to set up Cloudflare deployment?**
   >
   > **Option A — Cloudflare Dashboard (Git Integration)**
   > Cloudflare connects directly to your GitHub repo and auto-deploys on every push.
   > Also gives you free preview deployments for pull requests.
   > - What you'll do: A one-time setup in the Cloudflare dashboard (takes ~2 minutes)
   > - Steps: Go to Cloudflare Dashboard → Pages → Create project → Connect to GitHub
   >   → Select your repo → Set build command to `npm run build`, output to `dist` → Save
   > - After that: every push to `main` auto-deploys. Zero maintenance.
   >
   > **Option B — GitHub Actions (CI/CD Pipeline)**
   > A GitHub Actions workflow builds and deploys on every push to `main`.
   > You get full control — can add test/lint steps before deploy.
   > - What you'll do: Create a Cloudflare API token (~1 minute), then Claude sets up everything else
   > - Steps: Go to https://dash.cloudflare.com/profile/api-tokens → Create Token
   >   → Custom Token → Permission: "Cloudflare Pages: Edit" → Create
   >   → Paste the token here. Claude will add it as a GitHub secret and create the workflow.
   >
   > **My recommendation:** _(Claude should pick based on context)_
   > - If the user seems non-technical or wants simplicity → recommend Option A
   > - If the user has mentioned CI/CD, testing, or team workflows → recommend Option B
   > - If the user does NOT have a GitHub remote set up → recommend Option A with a note
   >   that they should connect their repo to GitHub first, and do the initial deploy
   >   manually with wrangler for now

   ---

   ### If the user picks Option A (Cloudflare Dashboard):

   a. **Do the initial deploy manually** so they have a live URL right now:

      Install wrangler if not present:
      ```bash
      npm install --save-dev wrangler
      ```

      Check authentication:
      ```bash
      npx wrangler whoami
      ```
      If not authenticated, tell the user to run `npx wrangler login` in their terminal
      (this opens a browser OAuth flow — Claude cannot do this automatically).
      Wait for the user to confirm they are logged in, then re-check.

      Create the Cloudflare Pages project:
      ```bash
      npx wrangler pages project create <project-name> --production-branch main
      ```
      If this errors because the project already exists, that is fine — proceed.

      Deploy:
      ```bash
      npx wrangler pages deploy dist --project-name <project-name>
      ```

      Capture the deployment URL.

   b. **Tell the user** to connect their GitHub repo in the Cloudflare dashboard for
      auto-deploy on future pushes. Give them these exact steps:

      ```
      To enable auto-deploy on every push:
      1. Go to https://dash.cloudflare.com → Pages → <project-name> → Settings → Builds & deployments
      2. Connect your GitHub repository
      3. Set production branch to: main
      4. Set build command to:     npm run build
      5. Set output directory to:  dist
      6. Save — from now on, every push to main will auto-deploy
      ```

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

            - uses: cloudflare/wrangler-action@v3
              with:
                apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
                accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
                command: pages deploy dist --project-name <project-name>
      ```

   h. Tell the user: "GitHub Actions will now auto-deploy on every push to `main`.
      The workflow also runs typecheck before deploying — broken code won't be deployed."

10. **Clean up template artifacts**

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

11. **Initial commit and push**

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

12. **Print summary**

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

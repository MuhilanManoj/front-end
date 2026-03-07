---
description: Build and deploy (or redeploy) the app to Cloudflare Pages
disable-model-invocation: false
user-invocable: true
---

Build and deploy the app to Cloudflare Pages by pushing to GitHub.
The project is connected via Cloudflare Git integration — every push to `main`
triggers an automatic build and deploy.

Follow these steps exactly:

1. **Build the app locally first**

   Run the production build with `VITE_BYPASS_AUTH` disabled (the app throws a
   security error if bypass auth is enabled in production):

   ```bash
   VITE_BYPASS_AUTH=false npm run build
   ```

   If the build fails, show the error to the user and stop. Do NOT push broken code.

2. **Run typecheck**

   ```bash
   npm run typecheck
   ```

   If typecheck fails, show the error and stop.

3. **Sync secrets to Cloudflare Pages**

   If `.env` exists and `wrangler.toml` exists, push env vars as encrypted secrets
   so Cloudflare always has the latest values.

   Read the project name from the `name = "..."` line in `wrangler.toml`, then run:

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
   " | npx wrangler pages secret bulk --project-name <project-name-from-wrangler.toml>
   ```

   - Skip this step silently if `.env` does not exist.
   - If wrangler reports an error (e.g. project not found or not authenticated),
     show it to the user but do NOT block the deploy — continue to the next step.

4. **Commit and push**

   ```bash
   git add -A
   git commit -m "deploy: update production build"
   git push origin main
   ```

   Cloudflare auto-deploys on every push to `main`. The build command and output
   directory are configured in `wrangler.toml`.

5. **Print the live URL**

   ```
   Deployed successfully!

     Project:  <project-name from wrangler.toml>
     URL:      https://<project-name>.pages.dev

   Cloudflare is building and deploying now. It usually takes 1-2 minutes.
   Check status: https://dash.cloudflare.com → Workers & Pages → <project-name> → Deployments
   ```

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

3. **Commit and push**

   ```bash
   git add -A
   git commit -m "deploy: update production build"
   git push origin main
   ```

   Cloudflare auto-deploys on every push to `main`. The build command and output
   directory are configured in `wrangler.toml`.

4. **Print the live URL**

   ```
   Deployed successfully!

     Project:  <project-name from wrangler.toml>
     URL:      https://<project-name>.pages.dev

   Cloudflare is building and deploying now. It usually takes 1-2 minutes.
   Check status: https://dash.cloudflare.com → Workers & Pages → <project-name> → Deployments
   ```

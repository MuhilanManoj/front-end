---
description: Build and deploy (or redeploy) the app to Cloudflare Pages
disable-model-invocation: false
---

Build and deploy the app to Cloudflare Pages. This is for manual/one-off deploys.
If the user wants auto-deploy on every push, point them to `/setup` which offers
both Cloudflare Dashboard Git Integration and GitHub Actions options.

Follow these steps exactly:

1. **Build the app**

   Run the production build with `VITE_BYPASS_AUTH` disabled (the app throws a
   security error if bypass auth is enabled in production):

   ```bash
   VITE_BYPASS_AUTH=false npm run build
   ```

   If the build fails, show the error to the user and stop. Do NOT attempt deployment
   with a broken build.

2. **Ensure wrangler is installed**

   ```bash
   npx wrangler --version
   ```

   If wrangler is not available, install it:
   ```bash
   npm install --save-dev wrangler
   ```

3. **Check authentication**

   ```bash
   npx wrangler whoami
   ```

   If not authenticated, tell the user to run `npx wrangler login` in their terminal
   (this opens a browser OAuth flow — Claude cannot do this automatically).
   Wait for the user to confirm they are logged in, then re-check.

4. **Check for wrangler.toml**

   If `wrangler.toml` exists in the project root, deploy reads config from it:
   ```bash
   npx wrangler pages deploy
   ```

   If `wrangler.toml` does NOT exist, ask the user for the project name and deploy:
   ```bash
   npx wrangler pages deploy dist --project-name <project-name>
   ```

   If deployment fails with "project not found", create the project first:
   ```bash
   npx wrangler pages project create <project-name> --production-branch main
   ```
   Then retry the deploy command.

5. **Print the live URL**

   Capture the deployment URL from the wrangler output and display it:

   ```
   Deployed successfully!

     Project:  <project-name>
     URL:      <live URL from wrangler output>
   ```

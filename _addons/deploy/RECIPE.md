# Manual Deploy to Cloudflare Pages

One-off deploy (or redeploy) to Cloudflare Pages. For auto-deploy on every push,
see [`_addons/setup/RECIPE.md`](../setup/RECIPE.md) Step 7.

For Claude Code users: run `/deploy` instead.

---

## 1. Build the app

```bash
npm run build
```

Stop if the build fails — do not deploy broken code.

## 2. Ensure wrangler is installed

```bash
npx wrangler --version
```

If not installed:

```bash
npm install --save-dev wrangler
```

## 3. Authenticate

```bash
npx wrangler whoami
```

If not logged in:

```bash
npx wrangler login
```

## 4. Deploy

```bash
npx wrangler pages deploy dist --project-name <your-project-name>
```

If the project doesn't exist yet, create it first:

```bash
npx wrangler pages project create <your-project-name> --production-branch main
```

Then retry the deploy command.

## 5. Done

The deployment URL will be printed in the wrangler output.

---

## Want auto-deploy on every push?

See [`_addons/setup/RECIPE.md`](../setup/RECIPE.md) Step 7 for two options:

- **Option A** — Cloudflare Dashboard Git Integration (connect GitHub in the dashboard)
- **Option B** — GitHub Actions workflow (`.github/workflows/deploy.yml`)

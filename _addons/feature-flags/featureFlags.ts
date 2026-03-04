import { isDev } from '@/config/env';

/**
 * Feature flags configuration.
 *
 * Rules:
 * - `true`    → always visible in all environments
 * - `false`   → always hidden
 * - `isDev`   → visible in development only; hidden in production
 *
 * Add a flag here, then gate your route in AppRouter.tsx:
 *   <FeatureRoute flag="myFeature"><MyPage /></FeatureRoute>
 *
 * And gate your nav item in Navbar.tsx:
 *   { name: 'My Feature', path: '/my-feature', featureFlag: 'myFeature' }
 */
export const featureFlags: Record<string, boolean> = {
  // Example flags — replace with your own:
  // myFeature: isDev,
  // betaReports: false,
  // newDashboard: true,
};

// Suppress unused variable warning when no flags are defined yet
void isDev;

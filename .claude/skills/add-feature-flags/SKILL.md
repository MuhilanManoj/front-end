---
description: Install feature flag support via the flagged package
disable-model-invocation: false
---

Install feature flag support using the `flagged` package. Follow these steps exactly:

1. **Install package**
   ```bash
   npm install flagged
   ```

2. **Copy template file** — read `_addons/feature-flags/featureFlags.ts` and write it
   to `src/config/featureFlags.ts`.

3. **Edit `src/App.tsx`** — add `FlagsProvider` as the outermost wrapper:
   ```tsx
   import { FlagsProvider } from 'flagged';
   import { featureFlags } from './config/featureFlags';

   export function App() {
     return (
       <FlagsProvider features={featureFlags}>
         <AuthProvider>
           <AppRouter />
           <CustomToaster />
         </AuthProvider>
       </FlagsProvider>
     );
   }
   ```

4. **Edit `src/AppRouter.tsx`** — restore the `FeatureRoute` helper:

   a. Add import at the top:
   ```tsx
   import { useFeatures } from 'flagged';
   ```

   b. Add this function before `AppRouter`:
   ```tsx
   function FeatureRoute({ flag, children }: { flag: string; children: React.ReactNode }) {
     const features = useFeatures() as Record<string, boolean>;
     if (!features[flag]) return <Navigate to="/dashboard" replace />;
     return <>{children}</>;
   }
   ```

   c. Add this comment inside the protected routes section:
   ```tsx
   {/* ─── Add your feature-flagged routes here ─────────────────────────
    *  Example:
    *  <Route path="/orders" element={<FeatureRoute flag="orders"><Orders /></FeatureRoute>} />
    * ─────────────────────────────────────────────────────────────────── */}
   ```

   d. Add re-export at the bottom of the file:
   ```tsx
   export { FeatureRoute };
   ```

5. **Edit `src/components/layout/Navbar.tsx`** — restore flag-aware nav filtering:

   a. Add `useMemo` to the React import (if not already present).

   b. Add import:
   ```tsx
   import { useFeatures } from 'flagged';
   ```

   c. Extend `NavSubItem` type with `featureFlag?: string`.

   d. Extend `NavItem` type with `featureFlag?: string`.

   e. Inside `Navbar()`, add after existing hooks:
   ```tsx
   const features = useFeatures() as Record<string, boolean>;
   const isFeatureEnabled = (flag?: string) => !flag || !!features[flag];

   const navItems = useMemo(() => {
     return NAV_ITEMS.filter(item => isFeatureEnabled(item.featureFlag))
       .map(item => {
         if (!item.dropdown) return item;
         const filtered = item.dropdown.filter(sub => isFeatureEnabled(sub.featureFlag));
         return filtered.length === 0 ? null : { ...item, dropdown: filtered };
       })
       .filter(Boolean) as NavItem[];
   }, [features]);
   ```

   f. Replace both occurrences of `NAV_ITEMS.map(` with `navItems.map(` in the JSX.

6. **Run typecheck** to verify:
   ```bash
   npm run typecheck
   ```
   Fix any type errors before proceeding.

7. **Delete the addon source**:
   Delete the `_addons/feature-flags/` directory.

8. **Tell the user** what was installed and remind them to:
   - Register flags in `src/config/featureFlags.ts`
   - Gate routes: `<Route path="/x" element={<FeatureRoute flag="x"><X /></FeatureRoute>} />`
   - Gate nav items: add `featureFlag: 'x'` to a `NAV_ITEMS` entry

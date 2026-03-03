# Add-on: Feature Flags (flagged)

Manual install steps (or run `/add-feature-flags` in Claude Code to do this automatically).

## 1. Install package

```bash
npm install flagged
```

## 2. Copy template file

```bash
cp _addons/feature-flags/featureFlags.ts src/config/featureFlags.ts
```

## 3. Wrap app with `FlagsProvider` in `src/App.tsx`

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

## 4. Restore `FeatureRoute` in `src/AppRouter.tsx`

Add import at the top:
```tsx
import { useFeatures } from 'flagged';
```

Add the helper function before `AppRouter`:
```tsx
function FeatureRoute({ flag, children }: { flag: string; children: React.ReactNode }) {
  const features = useFeatures() as Record<string, boolean>;
  if (!features[flag]) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
```

Add re-export at the bottom:
```tsx
export { FeatureRoute };
```

## 5. Add flag-aware nav filtering to `src/components/layout/Navbar.tsx`

a. Add import at the top:
```tsx
import { useFeatures } from 'flagged';
```

b. Extend `NavSubItem` and `NavItem` types with `featureFlag?: string`.

c. Inside `Navbar()`, add:
```tsx
const features = useFeatures() as Record<string, boolean>;
const isFeatureEnabled = (flag?: string) => !flag || !!features[flag];
```

d. Filter nav items using `isFeatureEnabled` in a `useMemo`.

## 6. Verify

```bash
npm run typecheck
```

## 7. Usage

Register flags in `src/config/featureFlags.ts`, then:
- Gate routes: `<Route path="/orders" element={<FeatureRoute flag="orders"><Orders /></FeatureRoute>} />`
- Gate nav items: add `featureFlag: 'orders'` to a `NAV_ITEMS` entry

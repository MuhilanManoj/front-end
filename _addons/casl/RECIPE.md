# Add-on: CASL Role-Based Permissions

Manual install steps (or run `/add-casl` in Claude Code to do this automatically).

## 1. Install packages

```bash
npm install @casl/ability @casl/react
```

## 2. Copy template files

```bash
cp _addons/casl/abilities.ts      src/config/casl/abilities.ts
cp _addons/casl/AbilityContext.tsx src/config/casl/AbilityContext.tsx
cp _addons/casl/index.ts          src/config/casl/index.ts
cp _addons/casl/policy.json       src/config/casl/policy.json
```

## 3. Wrap app with `AbilityProvider` in `src/App.tsx`

```tsx
import { AbilityProvider } from './config/casl';

export function App() {
  return (
    <AuthProvider>
      <AbilityProvider>
        <AppRouter />
        <CustomToaster />
      </AbilityProvider>
    </AuthProvider>
  );
}
```

## 4. Add CASL-aware nav filtering to `src/components/layout/Navbar.tsx`

a. Add imports at the top:
```tsx
import { useMemo } from 'react';
import { useAbility, type Actions, type Subjects } from '@/config/casl';
```

b. Extend `NavSubItem` and `NavItem` types:
```tsx
type NavSubItem = {
  name: string;
  path: string;
  requiredAction?: Actions;
  requiredSubject?: Subjects;
};

type NavItem = {
  name: string;
  path: string;
  dropdown?: NavSubItem[];
  excludeRoles?: string[];
  requiredAction?: Actions;
  requiredSubject?: Subjects;
};
```

c. Inside `Navbar()`, add the ability hook and filtered memo:
```tsx
const { can, isLoading: permissionsLoading, role } = useAbility();

const navItems = useMemo(() => {
  if (permissionsLoading || !role) return NAV_ITEMS;
  return NAV_ITEMS.map(item => {
    if (item.excludeRoles?.includes(role)) return null;
    if (item.dropdown) {
      const filtered = item.dropdown.filter(sub => {
        if (!sub.requiredAction || !sub.requiredSubject) return true;
        return can(sub.requiredAction, sub.requiredSubject);
      });
      if (filtered.length === 0) return null;
      return { ...item, dropdown: filtered };
    }
    if (!item.requiredAction || !item.requiredSubject) return item;
    if (!can(item.requiredAction, item.requiredSubject)) return null;
    return item;
  }).filter(Boolean) as NavItem[];
}, [can, permissionsLoading, role]);
```

d. Replace `NAV_ITEMS.map(` with `navItems.map(` in both the desktop and mobile nav sections.

## 5. Verify

```bash
npm run typecheck
```

## 6. Extend permissions

- Add subjects to `Subjects` type in `src/config/casl/abilities.ts`
- Add roles to `UserRole` type
- Add resource mappings in `resourceToSubject`
- Add rules to `src/config/casl/policy.json`
- Gate nav items with `requiredAction`/`requiredSubject`/`excludeRoles`

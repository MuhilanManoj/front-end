---
description: Install CASL role-based permissions (@casl/ability + @casl/react) into the app
disable-model-invocation: false
---

Install CASL role-based permissions into this project. Follow these steps exactly:

1. **Install packages**
   ```bash
   npm install @casl/ability @casl/react
   ```

2. **Copy template files** from `_addons/casl/` to `src/config/casl/`:
   - Read `_addons/casl/abilities.ts` and write it to `src/config/casl/abilities.ts`
   - Read `_addons/casl/AbilityContext.tsx` and write it to `src/config/casl/AbilityContext.tsx`
   - Read `_addons/casl/index.ts` and write it to `src/config/casl/index.ts`
   - Read `_addons/casl/policy.json` and write it to `src/config/casl/policy.json`

3. **Edit `src/App.tsx`** — add `AbilityProvider` wrapper inside `AuthProvider`:
   ```tsx
   import { AbilityProvider } from './config/casl';

   // Wrap the tree:
   <AuthProvider>
     <AbilityProvider>
       <AppRouter />
       <CustomToaster />
     </AbilityProvider>
   </AuthProvider>
   ```

4. **Edit `src/components/layout/Navbar.tsx`** — restore CASL-aware nav filtering:

   a. Add `useMemo` to the React import.

   b. Add this import after the existing imports:
   ```tsx
   import { useAbility, type Actions, type Subjects } from '@/config/casl';
   ```

   c. Extend the `NavSubItem` type with optional CASL fields:
   ```tsx
   type NavSubItem = {
     name: string;
     path: string;
     requiredAction?: Actions;
     requiredSubject?: Subjects;
   };
   ```

   d. Extend the `NavItem` type:
   ```tsx
   type NavItem = {
     name: string;
     path: string;
     dropdown?: NavSubItem[];
     excludeRoles?: string[];
     requiredAction?: Actions;
     requiredSubject?: Subjects;
   };
   ```

   e. Inside the `Navbar()` function, add after the existing hooks:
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

   f. Replace both occurrences of `NAV_ITEMS.map(` with `navItems.map(` in the JSX
      (desktop nav section and mobile menu section).

5. **Run typecheck** to verify everything compiles:
   ```bash
   npm run typecheck
   ```
   Fix any type errors before proceeding.

6. **Delete the addon source** now that it's been installed:
   Delete the `_addons/casl/` directory.

7. **Tell the user** what was installed and remind them to:
   - Add their subjects to `Subjects` type in `src/config/casl/abilities.ts`
   - Add roles to `UserRole` type
   - Add resource mappings in `resourceToSubject`
   - Add permissions rules to `src/config/casl/policy.json`
   - Gate nav items with `requiredAction`/`requiredSubject`/`excludeRoles`

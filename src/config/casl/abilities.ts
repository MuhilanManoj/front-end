/**
 * CASL Abilities Configuration
 *
 * HOW TO EXTEND:
 * 1. Add new actions to the `Actions` type
 * 2. Add new subjects (resources) to the `Subjects` type
 * 3. Add new roles to `UserRole`
 * 4. Map new resource keys in `resourceToSubject`
 * 5. Add the resource + actions to policy.json
 *
 * The policy.json is the SINGLE SOURCE OF TRUTH for permissions.
 */

import { AbilityBuilder, createMongoAbility, MongoAbility } from '@casl/ability';
import policy from './policy.json';

// ─── Actions ─────────────────────────────────────────────────────────
export type Actions =
  | 'create'
  | 'read'
  | 'update'
  | 'delete'
  | 'manage'; // Wildcard — includes all actions

// ─── Subjects (Resources) ────────────────────────────────────────────
export type Subjects =
  | 'all'        // Wildcard — includes all subjects
  | 'Dashboard'
  | 'Profile';
  // Add your subjects here: | 'Order' | 'Report' | 'User' etc.

// ─── AppAbility type ─────────────────────────────────────────────────
export type AppAbility = MongoAbility<[Actions, Subjects]>;

// ─── User roles ──────────────────────────────────────────────────────
export type UserRole = 'admin' | 'user' | 'viewer';
// Add your roles here — must match values in policy.json

// ─── Policy mapping ──────────────────────────────────────────────────
// Maps policy.json resource keys → CASL subject names (PascalCase)
const resourceToSubject: Record<string, Subjects> = {
  dashboard: 'Dashboard',
  profile: 'Profile',
  // Add your mappings here: orders: 'Order'
};

interface PolicyAction  { roles: string[]; conditions?: Record<string, unknown>; }
interface PolicyResource { [action: string]: PolicyAction; }
interface Policy         { [resource: string]: PolicyResource; }

// ─── Main ability factory ────────────────────────────────────────────
export function defineAbilitiesFor(role: UserRole): AppAbility {
  const builder = new AbilityBuilder<AppAbility>(createMongoAbility);
  const { can } = builder;

  // Dashboard always readable for authenticated users
  can('read', 'Dashboard');

  const typedPolicy = policy as unknown as Policy;

  Object.entries(typedPolicy).forEach(([resource, actions]) => {
    if (resource.startsWith('$') || resource === 'version' || resource === 'description') return;
    const subject = resourceToSubject[resource];
    if (!subject) return;
    Object.entries(actions).forEach(([action, config]) => {
      if (config.roles?.includes(role)) {
        can(action as Actions, subject);
      }
    });
  });

  return builder.build();
}

export function createDefaultAbility(): AppAbility {
  return createMongoAbility<[Actions, Subjects]>([]);
}

// ─── Helpers ─────────────────────────────────────────────────────────
export const getAllRoles = (): UserRole[] => ['admin', 'user', 'viewer'];

export const getRoleDisplayName = (role: UserRole): string => {
  const names: Record<UserRole, string> = {
    admin: 'Administrator',
    user: 'User',
    viewer: 'Viewer',
  };
  return names[role] ?? role;
};

export const hasWildcardAccess = (role: UserRole): boolean => role === 'admin';

/**
 * CASL Configuration - Main exports
 */

// Export types and ability factory from abilities
export {
  type Actions,
  type Subjects,
  type AppAbility,
  type UserRole,
  defineAbilitiesFor,
  createDefaultAbility,
  getAllRoles,
  getRoleDisplayName,
  hasWildcardAccess
} from './abilities';

// Export context, provider, hooks, and Can component
export {
  AbilityContext,
  AbilityProvider,
  Can,
  useAbility,
  useAbilityInstance
} from './AbilityContext';

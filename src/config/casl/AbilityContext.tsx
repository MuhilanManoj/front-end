/**
 * CASL Ability Context using @casl/react
 *
 * Provides ability context throughout the React component tree.
 * Uses the official @casl/react library for React integration.
 *
 * Role is ALWAYS read from the Supabase JWT session (app_metadata.role).
 * The JWT is cryptographically signed — cannot be tampered with client-side.
 * No role is stored in sessionStorage/localStorage to prevent tampering.
 */

import { createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode } from 'react';
import { createContextualCan } from '@casl/react';
import { defineAbilitiesFor, createDefaultAbility, UserRole, AppAbility, Actions, Subjects } from './abilities';
import { supabase } from '@/services/auth/authClient';

// ============================================================================
// CONTEXT SETUP
// ============================================================================

/**
 * Create the AbilityContext using CASL's createContextualCan
 * This provides the Can component that checks permissions
 */
export const AbilityContext = createContext<AppAbility>(createDefaultAbility());

/**
 * Create the Can component using CASL's createContextualCan
 * This component can be used to conditionally render based on permissions
 *
 * @example
 * <Can I="create" a="Profile">
 *   <Button>Edit Profile</Button>
 * </Can>
 */
export const Can = createContextualCan(AbilityContext.Consumer);

// ============================================================================
// ABILITY PROVIDER
// ============================================================================

interface AbilityProviderProps {
  children: ReactNode;
}

/**
 * AbilityProvider component
 * Wraps the application and provides permission context
 *
 * Role is always derived from the Supabase JWT session (app_metadata.role).
 * Never stored in browser storage — tamper-proof by design.
 */
export function AbilityProvider({ children }: AbilityProviderProps) {
  const [ability, setAbility] = useState<AppAbility>(() => createDefaultAbility());
  const [role, setRole] = useState<UserRole | null>(null);
  const [userStates, setUserStates] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [roleError, setRoleError] = useState<string | null>(null);

  // Helper to apply a role and states to state
  // states from JWT can be: string[] (e.g. ["KERALA"]), "ALL", or undefined
  const applyRole = useCallback((newRole: UserRole | null, states?: unknown) => {
    setRole(newRole);
    setAbility(newRole ? defineAbilitiesFor(newRole) : createDefaultAbility());
    if (typeof states === 'string' && states.toUpperCase() === 'ALL') {
      setUserStates(['ALL']);
    } else if (Array.isArray(states)) {
      setUserStates(states);
    } else if (!newRole) {
      setUserStates([]);
    }
  }, []);

  // Load role from Supabase JWT session on mount
  useEffect(() => {
    const loadRole = async () => {
      try {
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const roleFromJwt = session.user.app_metadata?.role as UserRole | undefined;
            const statesFromJwt = session.user.app_metadata?.states as string[] | undefined;
            if (roleFromJwt) {
              applyRole(roleFromJwt, statesFromJwt || []);
            }
          }
        }
      } catch (error) {
        console.error('Failed to load user role:', error);
        setRoleError('Failed to load user permissions. Please refresh the page.');
      } finally {
        setIsLoading(false);
      }
    };

    loadRole();

    // Listen for Supabase auth state changes (login, logout, token refresh)
    if (!supabase) {
      setIsLoading(false);
      return;
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const newRole = session.user.app_metadata?.role as UserRole | undefined;
        const newStates = session.user.app_metadata?.states as string[] | undefined;
        applyRole(newRole || null, newStates || []);
      } else {
        applyRole(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [applyRole]);

  // Function to update role and states (called after login — reads from the fresh session)
  const updateRole = useCallback((newRole: UserRole, states?: string[]): Promise<void> => {
    return new Promise((resolve) => {
      applyRole(newRole, states);
      setTimeout(resolve, 0);
    });
  }, [applyRole]);

  // Function to clear role (called after logout)
  const clearRole = useCallback(() => {
    applyRole(null);
  }, [applyRole]);

  // Memoize context value
  const contextValue = useMemo(() => ({
    ability,
    role,
    userStates,
    isLoading,
    roleError,
    updateRole,
    clearRole
  }), [ability, role, userStates, isLoading, roleError, updateRole, clearRole]);

  return (
    <AbilityContext.Provider value={ability}>
      <AbilityContextExtended.Provider value={contextValue}>
        {children}
      </AbilityContextExtended.Provider>
    </AbilityContext.Provider>
  );
}

// ============================================================================
// EXTENDED CONTEXT (for additional methods)
// ============================================================================

interface AbilityContextExtendedValue {
  ability: AppAbility;
  role: UserRole | null;
  userStates: string[];
  isLoading: boolean;
  roleError: string | null;
  updateRole: (role: UserRole, states?: string[]) => Promise<void>;
  clearRole: () => void;
}

const AbilityContextExtended = createContext<AbilityContextExtendedValue>({
  ability: createDefaultAbility(),
  role: null,
  userStates: [],
  isLoading: true,
  roleError: null,
  updateRole: () => Promise.resolve(),
  clearRole: () => {}
});

// ============================================================================
// HOOKS
// ============================================================================

/**
 * Hook to access the ability instance and helper methods
 *
 * @example
 * const { ability, role, isLoading } = useAbility();
 * if (ability.can('create', 'Profile')) {
 *   // Show create button
 * }
 */
export function useAbility() {
  const context = useContext(AbilityContextExtended);

  // Create a convenience can function
  const can = (action: Actions, subject: Subjects): boolean => {
    return context.ability.can(action, subject);
  };

  // Create a convenience cannot function
  const cannot = (action: Actions, subject: Subjects): boolean => {
    return context.ability.cannot(action, subject);
  };

  return {
    ...context,
    can,
    cannot
  };
}

/**
 * Hook to get the raw ability instance
 * Use this when you need direct access to CASL's ability
 */
export function useAbilityInstance(): AppAbility {
  return useContext(AbilityContext);
}

// ============================================================================
// EXPORTS
// ============================================================================

export { AbilityContext as default };

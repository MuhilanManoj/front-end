import { supabase } from '@/services/auth/authClient';

const ONE_HOUR_MS = 60 * 60 * 1000;
const TOKEN_EXPIRY_BUFFER_MS = 5 * 60 * 1000;

// ─── Custom Authentication Error Types ────────────────────────────────────────
export class AuthError extends Error {
  constructor(
    message: string,
    public code: 'TOKEN_REFRESH_FAILED' | 'NO_SESSION' | 'SESSION_RETRIEVAL_FAILED' | 'TOKEN_EXPIRED'
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export interface TokenInfo {
  token: string;
  expiresAt: number;
  isValid: boolean;
}

/**
 * Secure token management service that integrates with Supabase authentication
 * Avoids localStorage vulnerabilities by using Supabase's secure session management
 */
export class TokenManager {
  private static instance: TokenManager;
  private tokenRefreshPromise: Promise<string | null> | null = null;

  private constructor() {
    // Singleton pattern - private constructor prevents instantiation
  }

  public static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  /**
   * Gets the current access token from Supabase session
   * Throws an AuthError if no valid session exists (forces proper authentication flow)
   */
  public async getAccessToken(): Promise<string> {
    try {
      // Check if there's an active session
      const { data: { session }, error } = supabase
        ? await supabase.auth.getSession()
        : { data: { session: null }, error: null };

      if (error) {
        throw new AuthError(
          `Session retrieval failed: ${error.message}`,
          'SESSION_RETRIEVAL_FAILED'
        );
      }

      if (!session || !session.access_token) {
        throw new AuthError(
          'No active authentication session found. Please log in again.',
          'NO_SESSION'
        );
      }

      // Check if token is about to expire (within 5 minutes)
      const expiresAt = session.expires_at ? session.expires_at * 1000 : Date.now() + ONE_HOUR_MS;
      const timeUntilExpiry = expiresAt - Date.now();

      if (timeUntilExpiry < TOKEN_EXPIRY_BUFFER_MS) {
        console.warn('Token expires soon, attempting refresh');
        const refreshedToken = await this.refreshToken();
        if (!refreshedToken) {
          throw new AuthError(
            'Token refresh failed. Please log in again.',
            'TOKEN_REFRESH_FAILED'
          );
        }
        return refreshedToken;
      }

      return session.access_token;
    } catch (error) {
      if (error instanceof AuthError) {
        throw error; // Re-throw AuthErrors as-is
      }
      console.error('Token retrieval failed:', error);
      throw new AuthError(
        'Authentication failed. Please log in again.',
        'TOKEN_EXPIRED'
      );
    }
  }

  /**
   * Refreshes the access token using Supabase's refresh mechanism
   */
  private async refreshToken(): Promise<string> {
    // Prevent multiple simultaneous refresh attempts
    if (this.tokenRefreshPromise) {
      return this.tokenRefreshPromise as Promise<string>;
    }

    this.tokenRefreshPromise = this.performTokenRefresh();

    try {
      const token = await this.tokenRefreshPromise;
      if (!token) {
        throw new AuthError(
          'Token refresh failed',
          'TOKEN_REFRESH_FAILED'
        );
      }
      return token;
    } finally {
      this.tokenRefreshPromise = null;
    }
  }

  private async performTokenRefresh(): Promise<string | null> {
    try {
      const { data, error } = supabase
        ? await supabase.auth.refreshSession()
        : { data: { session: null }, error: null };

      if (error) {
        throw new AuthError(
          `Token refresh failed: ${error.message}`,
          'TOKEN_REFRESH_FAILED'
        );
      }

      if (!data.session?.access_token) {
        throw new AuthError(
          'No access token after refresh',
          'TOKEN_REFRESH_FAILED'
        );
      }

      return data.session.access_token;
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Don't redirect here - let the calling code handle the redirect
      // This prevents race conditions with React state updates
      if (error instanceof AuthError) {
        throw error;
      }
      throw new AuthError(
        'Token refresh failed due to an unexpected error',
        'TOKEN_REFRESH_FAILED'
      );
    }
  }

  /**
   * Forces logout and redirects to login page
   */
  public async forceLogout(): Promise<void> {
    try {
      await supabase?.auth.signOut();
      // Supabase manages its own secure storage - no localStorage cleanup needed
      // Redirect to login page
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
      // Fallback redirect
      window.location.href = '/login';
    }
  }

  /**
   * Checks if user is authenticated
   */
  public async isAuthenticated(): Promise<boolean> {
    try {
      const token = await this.getAccessToken();
      const isAuthenticated = !!token;
      return isAuthenticated;
    } catch (error) {
      return false;
    }
  }

  /**
   * Gets current user information
   */
  public async getCurrentUser() {
    try {
      const { data: { user }, error } = supabase
        ? await supabase.auth.getUser()
        : { data: { user: null }, error: null };

      if (error) {
        throw new Error(`User retrieval failed: ${error.message}`);
      }

      return user;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }
}

// Export singleton instance
export const tokenManager = TokenManager.getInstance();

/**
 * Legacy compatibility function for API configuration
 * This replaces the insecure localStorage-based token retrieval
 */
export const getSecureAccessToken = async (): Promise<string> => {
  try {
    return await tokenManager.getAccessToken();
  } catch (error) {
    console.error('Failed to get access token:', error);
    // Return empty string for compatibility but log the error
    return '';
  }
};
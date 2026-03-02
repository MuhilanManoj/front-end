import { supabase } from './authClient';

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
   * Throws an error if no valid session exists (forces proper authentication flow)
   */
  public async getAccessToken(): Promise<string> {
    try {
      // Check if there's an active session
      const { data: { session }, error } = await supabase?.auth.getSession() || { data: { session: null }, error: null };

      if (error) {
        throw new Error(`Session retrieval failed: ${error.message}`);
      }

      if (!session || !session.access_token) {
        throw new Error('No active authentication session found. Please log in again.');
      }

      // Check if token is about to expire (within 5 minutes)
      const expiresAt = session.expires_at ? session.expires_at * 1000 : Date.now() + 3600000; // Convert to milliseconds
      const now = Date.now();
      const timeUntilExpiry = expiresAt - now;

      if (timeUntilExpiry < 5 * 60 * 1000) { // 5 minutes
        console.warn('Token expires soon, attempting refresh');
        const refreshedToken = await this.refreshToken();
        if (!refreshedToken) {
          throw new Error('Token refresh failed. Please log in again.');
        }
        return refreshedToken;
      }

      return session.access_token;
    } catch (error) {
      console.error('Token retrieval failed:', error);
      throw new Error('Authentication failed. Please log in again.');
    }
  }

  /**
   * Refreshes the access token using Supabase's refresh mechanism
   */
  private async refreshToken(): Promise<string> {
    // Prevent multiple simultaneous refresh attempts
    if (this.tokenRefreshPromise) {
      const result = await this.tokenRefreshPromise;
      if (!result) {
        throw new Error('Token refresh failed');
      }
      return result;
    }

    this.tokenRefreshPromise = this.performTokenRefresh();

    try {
      const token = await this.tokenRefreshPromise;
      if (!token) {
        throw new Error('Token refresh failed');
      }
      return token;
    } finally {
      this.tokenRefreshPromise = null;
    }
  }

  private async performTokenRefresh(): Promise<string | null> {
    try {
      const { data, error } = await supabase?.auth.refreshSession() || { data: { session: null }, error: null };

      if (error) {
        throw new Error(`Token refresh failed: ${error.message}`);
      }

      if (!data.session?.access_token) {
        throw new Error('No access token after refresh');
      }

      return data.session.access_token;
    } catch (error) {
      console.error('Token refresh failed:', error);
      // Force logout on refresh failure
      await this.forceLogout();
      return null;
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
      const { data: { user }, error } = await supabase?.auth.getUser() || { data: { user: null }, error: null };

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
import { Configuration } from '@/generated/api/configuration';
import { tokenManager } from '@/services/auth/tokenManager';
import { apiBaseUrl, isUsingMockApi } from '@/config/env';

/**
 * Centralized API configuration with secure token management
 * Replaces insecure localStorage-based token access across all services
 */
export const createApiConfiguration = (): Configuration => {
  // Remove /openapi.json suffix if it exists
  const cleanBasePath = apiBaseUrl.replace(/\/openapi\.json$/, '');

  return new Configuration({
    basePath: cleanBasePath,
    baseOptions: {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, application/pdf, application/zip, */*',
      },
    },
    // Don't set static Authorization header - it will be set dynamically per request
  });
};

/**
 * Create HTTP headers with Authorization token
 *
 * @note When using mock API (VITE_USE_MOCK_API=true), auth headers are skipped
 * to avoid CORS errors with Beeceptor and other mock services
 */
export const createAuthHeaders = async (): Promise<Record<string, string>> => {
  try {
    // Skip auth headers when using mock API to avoid CORS errors
    if (isUsingMockApi) {
      return {
        'Content-Type': 'application/json',
        'Accept': 'application/json, application/pdf, application/zip, */*',
      };
    }

    // Check if user is authenticated with Supabase
    const isAuthenticated = await tokenManager.isAuthenticated();
    if (!isAuthenticated) {
      // If not authenticated, return headers without Authorization
      return {
        'Content-Type': 'application/json',
      };
    }

    // Use the real Supabase access token for API calls
    const accessToken = await tokenManager.getAccessToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
      'Accept': 'application/json, application/pdf, application/zip, */*',
    };
  } catch (error) {
    console.error('Failed to create auth headers:', error);
    // Return headers without Authorization for fallback
    return {
      'Content-Type': 'application/json',
    };
  }
};

/**
 * Create HTTP headers for FormData/multipart requests
 * Does NOT set Content-Type - browser will set it automatically with boundary
 *
 * @note Use this for endpoints that accept multipart/form-data (file uploads, etc.)
 */
export const createFormDataHeaders = async (): Promise<Record<string, string>> => {
  try {
    // Skip auth headers when using mock API to avoid CORS errors
    if (isUsingMockApi) {
      return {
        'Accept': 'application/json, application/pdf, application/zip, */*',
      };
    }

    // Check if user is authenticated with Supabase
    const isAuthenticated = await tokenManager.isAuthenticated();
    if (!isAuthenticated) {
      // If not authenticated, return headers without Authorization
      return {};
    }

    // Use the real Supabase access token for API calls
    const accessToken = await tokenManager.getAccessToken();
    return {
      'Authorization': `Bearer ${accessToken}`,
      'Accept': 'application/json, application/pdf, application/zip, */*',
    };
  } catch (error) {
    console.error('Failed to create FormData headers:', error);
    // Return empty headers for fallback - Content-Type will be set by browser
    return {};
  }
};

/**
 * Handle 401 responses with proper token refresh and redirect
 */
export const handleAuthError = async (error: any): Promise<never> => {
  if (error?.status === 401 || error?.response?.status === 401) {
    await tokenManager.forceLogout();
  }
  throw error;
};

// Export apiBaseUrl for use in services that need direct fetch access
export { apiBaseUrl };
/**
 * API Client Factory
 *
 * This factory provides access to generated API clients.
 *
 * SETUP:
 * 1. Set VITE_API_SPEC_URL in your .env file
 * 2. Run `npm run generate-api` to generate the client
 * 3. Uncomment the imports below and add your API clients
 *
 * USAGE EXAMPLE after generating API:
 *
 *   import { UsersApi } from '@/generated/api/api';
 *   import { Configuration } from '@/generated/api/configuration';
 *   import { apiBaseUrl } from '@/services/api/apiConfig';
 *
 *   const config = new Configuration({ basePath: apiBaseUrl });
 *   export const createApiClient = {
 *     users: () => new UsersApi(config),
 *   };
 */

// ─── Uncomment after running `npm run generate-api` ─────────────────
// import { Configuration } from '@/generated/api/configuration';
// import { apiBaseUrl } from '@/services/api/apiConfig';
//
// const apiConfig = new Configuration({ basePath: apiBaseUrl });
//
// export const createApiClient = {
//   // Add your API clients here
//   // example: users: () => new UsersApi(apiConfig),
// };
// ────────────────────────────────────────────────────────────────────

export {};

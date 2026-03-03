/**
 * Example: API Client Factory after running openapi-generator.
 *
 * After `npm run generate-api` produces files in src/generated/api/,
 * register your API clients here in src/services/api/apiClientFactory.ts.
 *
 * Replace this file's content into apiClientFactory.ts.
 */

import { Configuration } from '@/generated/api/configuration';
import { apiBaseUrl } from '@/services/api/apiConfig';

// Example: import your generated API classes
// import { UsersApi } from '@/generated/api/api';
// import { OrdersApi } from '@/generated/api/api';

const apiConfig = new Configuration({ basePath: apiBaseUrl });

export const createApiClient = {
  // Add your API clients here:
  // users: () => new UsersApi(apiConfig),
  // orders: () => new OrdersApi(apiConfig),
};

// Usage in a component or service:
//   const usersApi = createApiClient.users();
//   const { data } = await usersApi.listUsers();
void apiConfig; // Remove this line once you add clients above

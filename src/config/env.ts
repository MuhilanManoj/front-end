import { z } from 'zod'

const EnvSchema = z.object({
  VITE_API_BASE_URL: z
    .string()
    .url()
    .default('http://localhost:8000'),

  VITE_MOCK_API_URL: z
    .string()
    .url()
    .default('https://your-mock.beeceptor.com'),

  VITE_USE_MOCK_API: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),

  VITE_SUPABASE_URL: z.string().url().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().optional(),
  VITE_API_BEARER_TOKEN: z.string().optional(),
  VITE_BYPASS_AUTH: z
    .string()
    .default('false')
    .transform((v) => v === 'true'),
})

const parsed = EnvSchema.safeParse(import.meta.env)

if (!parsed.success) {
  console.error(
    'Invalid environment configuration',
    parsed.error.flatten().fieldErrors,
  )
  throw new Error('Invalid environment configuration')
}

export const env = parsed.data

export const isDev = import.meta.env.DEV

// ─── Security: Prevent auth bypass in production ─────────────────────────────
// If VITE_BYPASS_AUTH is enabled in production, throw an error at build/runtime
const isBypassRequested = env.VITE_BYPASS_AUTH

if (import.meta.env.PROD && isBypassRequested) {
  throw new Error(
    'SECURITY ERROR: VITE_BYPASS_AUTH cannot be enabled in production. ' +
    'This is a critical security vulnerability. ' +
    'Disable VITE_BYPASS_AUTH in your environment variables.'
  )
}

export const isAuthBypassed = isDev && isBypassRequested
export const isUsingMockApi = env.VITE_USE_MOCK_API

export const apiBaseUrl = env.VITE_USE_MOCK_API
  ? env.VITE_MOCK_API_URL
  : env.VITE_API_BASE_URL
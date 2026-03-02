import { apiBaseUrl, isDev } from '@/config/env'
import { tokenManager } from '@/services/auth/tokenManager'
import type { HttpRequest, HttpResponse } from './types'

type FetchOptions = {
  authToken?: string | null
  useAuth?: boolean // New option to control whether to use auth
}

export async function httpFetch<T>(
  req: HttpRequest,
  opts: FetchOptions = {},
): Promise<HttpResponse<T>> {
  const { authToken, useAuth = true } = opts

  const url = req.url.startsWith('http') ? req.url : `${apiBaseUrl}${req.url}`
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(req.headers ?? {}),
  }

  // Add Authorization header if auth is required
  if (useAuth) {
    if (authToken) {
      // Use provided token (for backward compatibility)
      headers['Authorization'] = `Bearer ${authToken}`
    } else {
      // Use Supabase token by default
      try {
        const accessToken = await tokenManager.getAccessToken()
        headers['Authorization'] = `Bearer ${accessToken}`
      } catch (error) {
        console.error('Failed to get auth token:', error)
        // Continue without auth header - API will return 401 if needed
      }
    }
  }

  const start = isDev ? performance.now() : 0
  const res = await fetch(url, {
    method: req.method,
    headers,
    body: req.body ? JSON.stringify(req.body) : undefined,
  })

  const contentType = res.headers.get('content-type') || ''
  const data = (
    contentType.includes('application/json')
      ? await res.json()
      : await res.text()
  ) as unknown

  if (isDev) {
    const ms = Math.round(performance.now() - start)
    console.debug(
      `[HTTP] ${req.method} ${url} -> ${res.status} (${ms}ms)`,
      data,
    )
  }

  if (!res.ok) {
    const message =
      typeof data === 'string'
        ? data
        : (data as Record<string, unknown>)?.message ||
          `Request failed: ${res.status}`

    // Handle 401 Unauthorized specifically
    if (res.status === 401) {
      await tokenManager.forceLogout()
    }

    throw new Error(message as string)
  }

  return {
    status: res.status,
    ok: res.ok,
    data: data as T,
    headers: res.headers,
  }
}
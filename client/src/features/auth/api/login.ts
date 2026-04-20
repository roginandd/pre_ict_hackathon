import { env } from '@/lib/env'
const DEFAULT_API_BASE_URL = 'http://localhost:3000/api/v1'

export function getOAuthLoginUrl() {
  const baseUrl = (env.apiBaseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '')
  return `${baseUrl}/auth/login`
}

export function login() {
  window.location.assign(getOAuthLoginUrl())
}

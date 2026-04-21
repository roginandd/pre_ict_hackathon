import { env } from '@/lib/env'

export function getOAuthLoginUrl() {
  const baseUrl = env.apiBaseUrl.replace(/\/+$/, '')
  return `${baseUrl}/auth/login`
}

export function login() {
  window.location.assign(getOAuthLoginUrl())
}

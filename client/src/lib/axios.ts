import axios from 'axios'
import { env } from '@/lib/env'
import type { ApiEnvelope } from '@/types/api'

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000000000000,
})

let accessTokenGetter: (() => string | null) | null = null

export function registerAccessTokenGetter(getter: () => string | null) {
  accessTokenGetter = getter
}

export function extractApiData<TData>(payload: TData | ApiEnvelope<TData>) {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as ApiEnvelope<TData>).data as TData
  }

  return payload as TData
}

export function extractApiMessage(payload: unknown) {
  if (payload && typeof payload === 'object' && 'message' in payload) {
    const message = (payload as { message?: unknown }).message
    if (typeof message === 'string') {
      return message
    }
  }

  return null
}

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data
    if (typeof data?.message === 'string') {
      return data.message
    }

    if (typeof data?.error === 'string') {
      return data.error
    }

    return error.message || 'Request failed.'
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Something went wrong.'
}

apiClient.interceptors.request.use((config) => {
  const accessToken = accessTokenGetter?.()

  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`)
  }

  return config
})

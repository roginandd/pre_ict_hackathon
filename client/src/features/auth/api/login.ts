import { apiClient } from '@/lib/axios'
import { env } from '@/lib/env'
import type { ApiResponse } from '@/types/api'
import type { LoginCredentials, LoginResult } from '../types'

const mockUser = {
  email: 'demo@preict.dev',
  id: 'user-demo',
  name: 'Hackathon Demo User',
  token: 'demo-token',
}

export async function login(credentials: LoginCredentials): Promise<LoginResult> {
  if (!env.apiBaseUrl) {
    await new Promise((resolve) => window.setTimeout(resolve, 450))

    return {
      message: 'Signed in using the local mock response.',
      user: {
        ...mockUser,
        email: credentials.email,
      },
    }
  }

  const response = await apiClient.post<ApiResponse<LoginResult>>('/auth/login', credentials)
  return response.data.data
}

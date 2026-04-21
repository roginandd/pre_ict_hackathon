import { login } from '@/features/auth/api/login'
import { apiClient } from '@/lib/axios'
import type { AuthUser } from '@/features/auth/types'
import type { AuthSessionResponse } from '@/types/api'

export const authService = {
  login(): void {
    login()
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiClient.get<AuthSessionResponse<AuthUser> | { data: AuthUser }>('/auth/me')
    return 'data' in response.data ? response.data.data : response.data
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout', {})
  },
}

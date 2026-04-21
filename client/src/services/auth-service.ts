import { login } from '@/features/auth/api/login'
import { apiClient } from '@/lib/axios'

export const authService = {
  login(): void {
    login()
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout', {})
  },
}

import { login } from '@/features/auth/api/login'
import type { LoginCredentials, LoginResult } from '@/features/auth/types'

export const authService = {
  login(credentials: LoginCredentials): Promise<LoginResult> {
    return login(credentials)
  },
}

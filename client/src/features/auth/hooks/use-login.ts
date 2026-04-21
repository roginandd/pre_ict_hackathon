import { useAuth } from '@/features/auth/auth-context'
import { authService } from '@/services/auth-service'

export function useLogin() {
  const { clearError, error, isLoading } = useAuth()

  const startLogin = () => {
    clearError()

    authService.login()
  }

  return {
    error,
    status: isLoading ? 'loading' : 'idle',
    startLogin,
  }
}

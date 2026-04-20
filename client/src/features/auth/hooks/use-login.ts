import { useState } from 'react'
import { authService } from '@/services/auth-service'
import type { AsyncStatus, Nullable } from '@/types/common'

export function useLogin() {
  const [status, setStatus] = useState<AsyncStatus>('idle')
  const [error, setError] = useState<Nullable<string>>(null)

  const startLogin = () => {
    setStatus('loading')
    setError(null)

    try {
      authService.login()
    } catch {
      setStatus('error')
      setError('Google sign-in could not be started. Check your API URL and backend auth server.')
    }
  }

  return {
    error,
    status,
    startLogin,
  }
}

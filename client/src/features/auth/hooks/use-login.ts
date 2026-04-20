import { startTransition, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { APP_ROUTES } from '@/lib/constants'
import { authService } from '@/services/auth-service'
import type { AsyncStatus, FormErrors, Nullable } from '@/types/common'
import { validateLogin } from '../schemas/login-schema'
import type { LoginCredentials } from '../types'

interface SubmitLoginResult {
  fieldErrors: FormErrors<LoginCredentials>
  success: boolean
}

export function useLogin() {
  const navigate = useNavigate()
  const [status, setStatus] = useState<AsyncStatus>('idle')
  const [error, setError] = useState<Nullable<string>>(null)

  const submitLogin = async (values: LoginCredentials): Promise<SubmitLoginResult> => {
    const fieldErrors = validateLogin(values)

    if (Object.keys(fieldErrors).length > 0) {
      setStatus('error')
      setError('Please fix the highlighted fields.')
      return { fieldErrors, success: false }
    }

    setStatus('loading')
    setError(null)

    try {
      await authService.login(values)
      setStatus('success')

      startTransition(() => {
        navigate(APP_ROUTES.dashboard)
      })

      return { fieldErrors: {}, success: true }
    } catch {
      setStatus('error')
      setError('Sign-in failed. Check your API URL or try the local mock response.')
      return { fieldErrors: {}, success: false }
    }
  }

  return {
    error,
    status,
    submitLogin,
  }
}
